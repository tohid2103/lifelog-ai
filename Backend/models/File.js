const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, trim: true, default: 'Untitled' },
    category: { type: String, enum: ['image', 'document', 'note', 'idea'], required: true },
    content: { type: String, default: '' },
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    resourceType: { type: String, default: '' },
    originalName: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }],
    description: { type: String, default: '' },
    extractedText: { type: String, default: '' },

    // AI processing status
    aiStatus: { type: String, enum: ['pending', 'done', 'failed'], default: 'pending', index: true },
    aiAttempts: { type: Number, default: 0 },
    aiError: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('File', fileSchema);