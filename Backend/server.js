require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { retryFailedAI } = require('./controllers/fileController');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('LifeLog API chal rahi hai'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/files', require('./routes/fileRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

  // Fail hui AI files ko har 10 minute mein dobara try karo
  setInterval(() => retryFailedAI().catch(() => {}), 10 * 60 * 1000);
});