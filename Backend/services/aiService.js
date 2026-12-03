const mammoth = require('mammoth');
const { generate } = require('./gemini');

let sharp = null;
try { sharp = require('sharp'); } catch { /* optional: image resizing is skipped */ }

const PROMPT = `You are a personal memory assistant. Analyze the provided file and return ONLY valid JSON in this exact format:
{
  "description": "ONE short, simple sentence (maximum 15 words) saying what this file is",
  "tags": ["3 to 6 short lowercase keywords in English"],
  "extractedText": "Key text found in the file, maximum 600 characters, or an empty string if none"
}
Rules for the description: use plain everyday words, no jargon, no filler like "This file contains" or "This is an image of". Start directly with the subject. Example: "Python basics cheat sheet with syntax and examples".`;

// Smaller images upload and process much faster
const shrink = async (buffer, mimeType) => {
  if (!sharp || !mimeType.startsWith('image/')) return { buffer, mimeType };
  try {
    const out = await sharp(buffer)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    return { buffer: out, mimeType: 'image/jpeg' };
  } catch {
    return { buffer, mimeType };
  }
};

const parse = (text) => {
  const clean = String(text || '').replace(/^```json\s*|```$/g, '').trim();
  const data = JSON.parse(clean);
  return {
    description: String(data.description || '').slice(0, 160),
    tags: Array.isArray(data.tags)
      ? data.tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean).slice(0, 8)
      : [],
    extractedText: String(data.extractedText || '').slice(0, 20000),
  };
};

const ask = async (parts) => {
  const text = await generate({
    contents: [{ role: 'user', parts }],
    config: { responseMimeType: 'application/json', maxOutputTokens: 1024 },
    timeoutMs: 30000,
  });
  return parse(text);
};

exports.analyzeFile = async (buffer, mimeType) => {
  if (mimeType.startsWith('image/')) {
    const img = await shrink(buffer, mimeType);
    return ask([
      { inlineData: { mimeType: img.mimeType, data: img.buffer.toString('base64') } },
      { text: PROMPT },
    ]);
  }

  if (mimeType === 'application/pdf') {
    return ask([
      { inlineData: { mimeType, data: buffer.toString('base64') } },
      { text: PROMPT },
    ]);
  }

  let text = '';
  if (mimeType === 'text/plain') text = buffer.toString('utf-8');
  else if (mimeType.includes('wordprocessingml')) {
    text = (await mammoth.extractRawText({ buffer })).value;
  }
  if (!text.trim()) return { description: '', tags: [], extractedText: '' };

  const result = await ask([{ text: `${PROMPT}\n\nFILE TEXT:\n${text.slice(0, 15000)}` }]);
  result.extractedText = text.slice(0, 20000);
  return result;
};

exports.analyzeText = async (text) => {
  const result = await ask([{ text: `${PROMPT}\n\nNOTE TEXT:\n${text.slice(0, 15000)}` }]);
  result.extractedText = '';
  return result;
};