// ============================================
// APP.JS — Intelligence Fusion Dashboard
// ============================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const apiRoutes = require('./routes/api');
const uploadRoutes = require('./routes/upload');
const { MockDB, MockS3 } = require('./data/mockData');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- MIDDLEWARE ----
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('dev'));

// ---- STATIC FILES ----
app.use(express.static(path.join(__dirname, 'public')));

// Serve mock S3 files
const mockS3Dir = path.join(__dirname, 'mock-s3');
if (!fs.existsSync(mockS3Dir)) fs.mkdirSync(mockS3Dir, { recursive: true });
app.use('/mock-s3-files', express.static(mockS3Dir));

// ---- ROUTES ----
app.use('/api', apiRoutes);
app.use('/upload', uploadRoutes);

// ---- CATCH ALL — serve frontend ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---- ERROR HANDLER ----
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// ---- STARTUP ----
async function startServer() {
  // Init mock S3
  await MockS3.init();

  // Connect to DB
  if (process.env.USE_MOCK_DB === 'true') {
    await MockDB.connect();
  } else {
    try {
      const mongoose = require('mongoose');
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('[DB] Connected to MongoDB:', process.env.MONGODB_URI);
    } catch (err) {
      console.warn('[DB] MongoDB connection failed, falling back to mock:', err.message);
      await MockDB.connect();
    }
  }

  app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════════╗');
    console.log('║   INTELLIGENCE FUSION DASHBOARD               ║');
    console.log('║   STATUS: OPERATIONAL                         ║');
    console.log(`║   URL: http://localhost:${PORT}                   ║`);
    console.log(`║   MODE: ${process.env.USE_MOCK_DB === 'true' ? 'MOCK-DB + MOCK-S3         ' : 'LIVE-DB + LIVE-S3         '}║`);
    console.log('╚═══════════════════════════════════════════════╝');
    console.log('');
  });
}

startServer().catch(err => {
  console.error('[FATAL] Server failed to start:', err);
  process.exit(1);
});
