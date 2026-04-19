// ============================================
// API ROUTES — Intelligence Fusion Dashboard
// ============================================

const express = require('express');
const router = express.Router();
const { MockDB } = require('../data/mockData');

// GET /api/points — all intelligence points
router.get('/points', async (req, res) => {
  try {
    const points = await MockDB.getAll();
    res.json({ success: true, count: points.length, data: points });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/points/:id — single point
router.get('/points/:id', async (req, res) => {
  try {
    const point = await MockDB.getById(req.params.id);
    if (!point) return res.status(404).json({ success: false, error: 'Point not found' });
    res.json({ success: true, data: point });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/points/:id — remove a point
router.delete('/points/:id', async (req, res) => {
  try {
    const deleted = await MockDB.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, error: 'Point not found' });
    res.json({ success: true, message: 'Point deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/stats — dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = MockDB.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/health — health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'operational',
    timestamp: new Date().toISOString(),
    mode: process.env.USE_MOCK_DB === 'true' ? 'MOCK' : 'LIVE',
    db: process.env.USE_MOCK_DB === 'true' ? 'in-memory' : 'mongodb',
    storage: process.env.USE_MOCK_S3 === 'true' ? 'local-mock' : 'aws-s3',
  });
});

module.exports = router;
