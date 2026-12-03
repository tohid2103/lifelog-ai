const { chat } = require('../services/chatService');

exports.sendMessage = async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message || !String(message).trim())
      return res.status(400).json({ message: 'Message is required' });

    const result = await chat(req.user, String(message).trim().slice(0, 1000), history);
    res.json(result);
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(503).json({
      message: 'The AI assistant is busy right now. Please try again shortly.',
      error: err.message,
    });
  }
};