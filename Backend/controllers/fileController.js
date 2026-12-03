const cloudinary = require('../config/cloudinary');
const File = require('../models/File');
const { analyzeFile, analyzeText } = require('../services/aiService');

const parseTags = (t) =>
  t ? String(t).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) : [];

const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

// Detect category from the file's MIME type
const detectCategory = (file, bodyCategory) => {
  if (file.mimetype.startsWith('image/')) return 'image';
  if (file.mimetype === 'text/plain') return bodyCategory === 'idea' ? 'idea' : 'note';
  return 'document';
};

// ---------- Background AI processing ----------
const processAI = async (id, input) => {
  try {
    await File.findByIdAndUpdate(id, { aiStatus: 'pending', $inc: { aiAttempts: 1 } });
    const doc = await File.findById(id);
    if (!doc) return;

    // No input given (reanalyze / auto-retry): rebuild it from the stored document
    if (!input) {
      if (!doc.url) {
        input = { text: doc.content };
      } else {
        const r = await fetch(doc.url);
        if (!r.ok) throw new Error(`File download failed (${r.status})`);
        input = { buffer: Buffer.from(await r.arrayBuffer()), mimeType: doc.mimeType };
      }
    }

    const ai = input.text !== undefined
      ? await analyzeText(input.text)
      : await analyzeFile(input.buffer, input.mimeType);

    doc.description = ai.description;
    doc.tags = [...new Set([...(doc.tags || []), ...ai.tags])];
    if (ai.extractedText) doc.extractedText = ai.extractedText;
    doc.aiStatus = 'done';
    doc.aiError = '';
    await doc.save();
    console.log(`AI done: ${doc.title}`);
  } catch (err) {
    console.error('AI failed:', err.message);
    await File.findByIdAndUpdate(id, {
      aiStatus: 'failed',
      aiError: String(err.message).slice(0, 300),
    });
  }
};

// Runs every 10 minutes: reprocess files whose AI analysis failed or got stuck
let retrying = false;
exports.retryFailedAI = async () => {
  if (retrying) return;
  retrying = true;
  try {
    const cutoff = new Date(Date.now() - 3 * 60 * 1000);
    const docs = await File.find({
      aiStatus: { $in: ['failed', 'pending'] },
      aiAttempts: { $lt: 5 },
      updatedAt: { $lt: cutoff },
    }).limit(5);
    for (const d of docs) await processAI(d._id);
  } finally {
    retrying = false;
  }
};

// ---------- Routes ----------
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please select a file' });

    const category = detectCategory(req.file, req.body.category);
    const result = await uploadToCloudinary(req.file.buffer, `lifelog/${req.user._id}`);

    const doc = await File.create({
      user: req.user._id,
      title: req.body.title || req.file.originalname,
      category,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      tags: parseTags(req.body.tags),
      aiStatus: 'pending',
    });

    res.status(201).json({ file: doc }); // respond immediately, AI runs in the background
    processAI(doc._id, { buffer: req.file.buffer, mimeType: req.file.mimetype });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};

exports.createNote = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });

    const doc = await File.create({
      user: req.user._id,
      title: title || 'Untitled',
      category: category === 'idea' ? 'idea' : 'note',
      content,
      tags: parseTags(tags),
      aiStatus: 'pending',
    });

    res.status(201).json({ file: doc });
    processAI(doc._id, { text: content });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.reanalyze = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });

    await File.findByIdAndUpdate(file._id, { aiStatus: 'pending', aiAttempts: 0, aiError: '' });
    res.status(202).json({ message: 'AI analysis started. Check the file again shortly.' });
    processAI(file._id);
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID' });
  }
};

exports.getFiles = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const filter = { user: req.user._id };

    if (category) filter.category = category;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: rx },
        { tags: rx },
        { description: rx },
        { content: rx },
        { extractedText: rx },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [files, total] = await Promise.all([
      File.find(filter)
        .select('-extractedText')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      File.countDocuments(filter),
    ]);

    res.json({ files, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });
    res.json({ file });
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID' });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (file.publicId) {
      await cloudinary.uploader.destroy(file.publicId, {
        resource_type: file.resourceType || 'image',
      });
    }
    await file.deleteOne();
    res.json({ message: 'File deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};