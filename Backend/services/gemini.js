const { GoogleGenAI } = require('@google/genai');

const MODELS = (process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite')
  .split(',')
  .map((s) => s.trim().replace(/^["']|["']$/g, '').replace(/^models\//, ''))
  .filter(Boolean);

console.log('Gemini models:', MODELS);

let client;
const getClient = () => {
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), ms))]);

const isBusy = (m) => /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|TIMEOUT|fetch failed/i.test(m);
const isMissing = (m) => /404|NOT_FOUND/i.test(m);

// Thinking off = much faster. Auto-disabled if a model rejects the setting.
let thinkingOff = true;

const callModel = async (model, { contents, config, systemInstruction, timeoutMs }) => {
  const cfg = { ...config };
  if (systemInstruction) cfg.systemInstruction = systemInstruction;
  if (thinkingOff) cfg.thinkingConfig = { thinkingBudget: 0 };

  try {
    const res = await withTimeout(
      getClient().models.generateContent({ model, contents, config: cfg }),
      timeoutMs
    );
    return res.text;
  } catch (err) {
    if (thinkingOff && /thinking/i.test(String(err.message))) {
      console.log('Thinking config not supported, disabling it');
      thinkingOff = false;
      return callModel(model, { contents, config, systemInstruction, timeoutMs });
    }
    throw err;
  }
};

// Fast fallback: if a model is busy/slow, move to the next one immediately.
exports.generate = async ({ contents, config = {}, systemInstruction, timeoutMs = 30000 }) => {
  let lastErr;
  for (let pass = 1; pass <= 2; pass++) {
    for (const model of MODELS) {
      try {
        return await callModel(model, { contents, config, systemInstruction, timeoutMs });
      } catch (err) {
        lastErr = err;
        const msg = String(err.message || '');
        if (isMissing(msg)) {
          console.log(`Model ${model} unavailable, trying the next one`);
          continue;
        }
        if (isBusy(msg)) {
          console.log(`${model} busy or slow, trying the next one`);
          continue;
        }
        throw err; // invalid key, bad request, etc.
      }
    }
    if (pass === 1) await sleep(2000);
  }
  throw lastErr || new Error('All models failed');
};