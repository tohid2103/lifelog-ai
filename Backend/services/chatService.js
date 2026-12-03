const File = require('../models/File');
const { generate } = require('./gemini');

// Common words ignored when searching (English + Hindi/Hinglish)
const STOP = new Set([
  'the', 'a', 'an', 'is', 'are', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'me', 'my', 'i',
  'show', 'find', 'give', 'tell', 'what', 'which', 'where', 'did', 'do', 'does', 'have', 'has',
  'image', 'photo', 'picture', 'file', 'note', 'notes', 'pdf', 'document', 'saved', 'save', 'stored',
  'explain', 'answer', 'quiz', 'make', 'create', 'about', 'with', 'from', 'this', 'that',
  'wali', 'wala', 'waali', 'dikha', 'dikhao', 'batao', 'bata', 'de', 'do', 'mujhe', 'meri', 'mera',
  'ye', 'yeh', 'kya', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko', 'mein', 'se', 'aur', 'samjhao',
  'bana', 'banao', 'kaha', 'kahan', 'maine', 'mene', 'thi', 'tha', 'ek', 'koi',
]);

const keywords = (text) =>
  [...new Set(
    String(text).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/)
      .filter((w) => w.length > 1 && !STOP.has(w))
  )].slice(0, 8);

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Find the user's most relevant files for a message
const findRelevant = async (userId, message) => {
  const words = keywords(message);
  const lower = message.toLowerCase();

  const base = { user: userId };
  if (/\b(image|photo|pic|picture|tasveer)\b/.test(lower)) base.category = 'image';
  else if (/\b(pdf|document|doc|docx)\b/.test(lower)) base.category = 'document';

  let files = [];
  if (words.length) {
    const rxs = words.map((w) => new RegExp(escapeRx(w), 'i'));
    const fields = ['title', 'tags', 'description', 'content', 'extractedText'];
    files = await File.find({
      ...base,
      $or: rxs.flatMap((rx) => fields.map((f) => ({ [f]: rx }))),
    }).sort({ createdAt: -1 }).limit(30);

    const score = (f) => {
      const hay = [f.title, (f.tags || []).join(' '), f.description, f.content, f.extractedText]
        .join(' ').toLowerCase();
      return words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
    };
    files = files.sort((a, b) => score(b) - score(a)).slice(0, 3);
  }

  // Nothing matched (e.g. "my latest file"): fall back to the newest files
  if (!files.length) {
    files = await File.find(base).sort({ createdAt: -1 }).limit(2);
  }
  return files;
};

const buildContext = (files) =>
  files.map((f, i) => {
    const date = new Date(f.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    return [
      `[File ${i + 1}] Title: ${f.title} | Type: ${f.category} | Saved: ${date}`,
      `Tags: ${(f.tags || []).join(', ')}`,
      `Description: ${f.description || '-'}`,
      `Content: ${(f.content || f.extractedText || '').slice(0, 3000) || '-'}`,
    ].join('\n');
  }).join('\n\n');

const SYSTEM = `You are LifeLog AI, a personal memory assistant. The user's saved file data is provided below.
Rules:
- LANGUAGE: Mirror the user's language and script exactly. If the user writes in English, reply in English. If the user writes in Hinglish (Hindi words in Roman/English letters), reply in Hinglish using Roman letters only, never Devanagari. If the user writes in Hindi using Devanagari script, reply in Devanagari Hindi. Judge the language from the user's latest message only.
- Answer only from the provided file data. Never invent files or facts.
- If the user is looking for a file: say whether you found it, and mention the file title and the date and time it was saved.
- If the user wants something explained or a question answered: answer clearly and simply using the file content.
- If the user asks for a quiz: create 5 multiple-choice questions from the file content, with options A-D and the correct answer.
- If no relevant file is found or the data is insufficient, say clearly that no matching file was found.
- Keep answers short, clear and professional.`;

exports.chat = async (user, message, history = []) => {
  const files = await findRelevant(user._id, message);

  const past = (Array.isArray(history) ? history : []).slice(-4).map((h) => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(h.text || '').slice(0, 1000) }],
  }));

  const prompt = files.length
    ? `USER'S FILES:\n${buildContext(files)}\n\nUSER'S MESSAGE: ${message}`
    : `No saved files were found for this user.\n\nUSER'S MESSAGE: ${message}`;

  const reply = await generate({
    contents: [...past, { role: 'user', parts: [{ text: prompt }] }],
    systemInstruction: SYSTEM,
    config: { maxOutputTokens: 1500 },
    timeoutMs: 30000,
  });

  return {
    reply,
    files: files.map((f) => ({
      _id: f._id,
      title: f.title,
      category: f.category,
      url: f.url,
      tags: f.tags,
      description: f.description,
      createdAt: f.createdAt,
    })),
  };
};