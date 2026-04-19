// ============================================
// UPLOAD ROUTES — Intelligence Fusion Dashboard
// ============================================

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse/sync');
const XLSX = require('xlsx');
const { MockDB, MockS3 } = require('../data/mockData');
const { v4: uuidv4 } = require('uuid');

// ---- MULTER SETUP ----
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4().slice(0, 8)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'text/csv', 'application/json',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'image/jpeg', 'image/jpg', 'image/png',
  ];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExt = ['.csv', '.json', '.xlsx', '.xls', '.jpg', '.jpeg', '.png'];

  if (allowed.includes(file.mimetype) || allowedExt.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 50) * 1024 * 1024 },
});

// ---- HELPERS ----

function normalizePoint(raw, defaultType = 'HUMINT') {
  const lat = parseFloat(raw.lat || raw.latitude || raw.LAT || raw.Lat);
  const lon = parseFloat(raw.lon || raw.lng || raw.longitude || raw.LON || raw.Lon);

  if (isNaN(lat) || isNaN(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  return {
    type: (raw.type || raw.TYPE || defaultType).toString().toUpperCase(),
    title: raw.title || raw.Title || raw.name || raw.Name || 'Untitled Report',
    description: raw.description || raw.Description || raw.summary || raw.Summary || 'No description provided.',
    lat,
    lon,
    timestamp: raw.timestamp || raw.date || new Date().toISOString(),
    source: raw.source || raw.Source || 'Field Upload',
    confidence: (raw.confidence || raw.Confidence || 'MEDIUM').toString().toUpperCase(),
    tags: raw.tags ? String(raw.tags).split(',').map(t => t.trim()) : ['uploaded'],
    image_url: raw.image_url || raw.imageUrl || null,
  };
}

function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return parse(content, { columns: true, skip_empty_lines: true, trim: true });
}

function parseJSON(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(content);
  return Array.isArray(parsed) ? parsed : parsed.data || parsed.points || [parsed];
}

function parseXLSX(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  return XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
}

// ---- ROUTES ----

// POST /upload/data — CSV, JSON, XLSX
router.post('/data', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  const filePath = req.file.path;
  const ext = path.extname(req.file.originalname).toLowerCase();

  try {
    let rawRows = [];

    if (ext === '.csv') rawRows = parseCSV(filePath);
    else if (ext === '.json') rawRows = parseJSON(filePath);
    else if (ext === '.xlsx' || ext === '.xls') rawRows = parseXLSX(filePath);
    else throw new Error('Unsupported file format');

    const points = rawRows.map(row => normalizePoint(row)).filter(Boolean);

    if (points.length === 0) {
      return res.status(422).json({
        success: false,
        error: 'No valid geographic points found. Ensure your file has lat/lon columns.',
      });
    }

    const inserted = await MockDB.insertMany(points);

    // Mock S3 upload
    if (process.env.USE_MOCK_S3 !== 'false') {
      const buffer = fs.readFileSync(filePath);
      await MockS3.upload(buffer, req.file.originalname, req.file.mimetype);
    }

    res.json({
      success: true,
      message: `Processed ${inserted.length} intelligence points from ${req.file.originalname}`,
      count: inserted.length,
      data: inserted,
    });
  } catch (err) {
    console.error('[Upload Error]', err.message);
    res.status(500).json({ success: false, error: err.message });
  } finally {
    // Clean up temp file
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

// POST /upload/image — JPG/JPEG/PNG with geotag support
router.post('/image', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No image uploaded' });
  }

  const filePath = req.file.path;

  try {
    // Parse optional lat/lon from form body (since browser images often lack EXIF)
    const lat = parseFloat(req.body.lat || req.body.latitude);
    const lon = parseFloat(req.body.lon || req.body.longitude);
    const title = req.body.title || req.file.originalname;
    const description = req.body.description || 'Uploaded image intelligence report';

    if (isNaN(lat) || isNaN(lon)) {
      // If no coords, place at a random offset from New Delhi for demo
      const demoLat = 28.6139 + (Math.random() - 0.5) * 0.4;
      const demoLon = 77.2090 + (Math.random() - 0.5) * 0.4;

      const fileBuffer = fs.readFileSync(filePath);
      const s3Result = await MockS3.upload(fileBuffer, req.file.originalname, req.file.mimetype);

      // Create base64 thumbnail
      const base64 = fileBuffer.toString('base64');
      const mimeType = req.file.mimetype;

      const point = await MockDB.insert({
        type: 'IMINT',
        title,
        description: `${description} [No EXIF geotag — placed at estimated location]`,
        lat: parseFloat(demoLat.toFixed(4)),
        lon: parseFloat(demoLon.toFixed(4)),
        timestamp: new Date().toISOString(),
        image_url: s3Result.url,
        image_thumbnail: `data:${mimeType};base64,${base64.slice(0, 10000)}`, // limit size
        sensor: 'USER-UPLOAD',
        confidence: 'MEDIUM',
        tags: ['uploaded', 'image'],
      });

      return res.json({
        success: true,
        message: 'Image uploaded. No EXIF coordinates found — placed at estimated location.',
        warning: 'No geotag detected. You can provide lat/lon in the upload form.',
        data: point,
      });
    }

    const fileBuffer = fs.readFileSync(filePath);
    const s3Result = await MockS3.upload(fileBuffer, req.file.originalname, req.file.mimetype);
    const base64 = fileBuffer.toString('base64');
    const mimeType = req.file.mimetype;

    const point = await MockDB.insert({
      type: 'IMINT',
      title,
      description,
      lat: parseFloat(lat.toFixed(4)),
      lon: parseFloat(lon.toFixed(4)),
      timestamp: new Date().toISOString(),
      image_url: s3Result.url,
      image_thumbnail: `data:${mimeType};base64,${base64.slice(0, 10000)}`,
      sensor: 'USER-UPLOAD',
      confidence: 'HIGH',
      tags: ['uploaded', 'geotagged', 'image'],
    });

    res.json({
      success: true,
      message: 'Geotagged image uploaded successfully',
      data: point,
    });
  } catch (err) {
    console.error('[Image Upload Error]', err.message);
    res.status(500).json({ success: false, error: err.message });
  } finally {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

module.exports = router;
