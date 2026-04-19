// ============================================
// MOCK DATA - Intelligence Fusion Dashboard
// ============================================

const { v4: uuidv4 } = require('uuid');

const mockDatabase = {
  // In-memory store simulating MongoDB collections
  intelligence_points: [],
  uploaded_files: [],
};

// ---- SEED DATA ----

// 5 Sample OSINT Points (Blue markers) — centered around New Delhi area
const sampleOSINT = [
  {
    _id: uuidv4(),
    type: 'OSINT',
    title: 'Social Media Activity Cluster — Connaught Place',
    description: 'Elevated social media posts detected referencing large gathering near central plaza. Cross-referenced with news feeds and satellite imagery. Confidence: HIGH.',
    lat: 28.6315,
    lon: 77.2167,
    timestamp: new Date('2024-01-15T08:30:00Z').toISOString(),
    source: 'Twitter/X API, NewsAPI',
    confidence: 'HIGH',
    tags: ['social-media', 'gathering', 'urban'],
    createdAt: new Date('2024-01-15T08:30:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'OSINT',
    title: 'Open Source Vessel Tracking — Yamuna Ghat',
    description: 'AIS data shows unusual vessel clustering near Yamuna River ghat. Multiple unregistered small watercraft observed. Duration: 4 hours. Pattern deviation from baseline.',
    lat: 28.6562,
    lon: 77.2410,
    timestamp: new Date('2024-01-16T14:15:00Z').toISOString(),
    source: 'MarineTraffic, AIS Network',
    confidence: 'MEDIUM',
    tags: ['maritime', 'vessel', 'anomaly'],
    createdAt: new Date('2024-01-16T14:15:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'OSINT',
    title: 'Procurement Signal — Azadpur Market',
    description: 'Dark web forum posts indicating bulk procurement interest in controlled precursor chemicals. Location triangulated to northern market district. Requires HUMINT corroboration.',
    lat: 28.7041,
    lon: 77.1920,
    timestamp: new Date('2024-01-17T22:45:00Z').toISOString(),
    source: 'DarkWeb Monitor, OSINT Framework',
    confidence: 'LOW',
    tags: ['procurement', 'dark-web', 'chemical'],
    createdAt: new Date('2024-01-17T22:45:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'OSINT',
    title: 'Infrastructure Disruption Signal — Dwarka',
    description: 'Multiple crowdsourced reports of power grid anomalies in western sector. Corroborated by satellite thermal imaging showing irregular heat signatures at substation.',
    lat: 28.5921,
    lon: 77.0460,
    timestamp: new Date('2024-01-18T06:00:00Z').toISOString(),
    source: 'OSINT Grid Monitor, Citizen Reports',
    confidence: 'HIGH',
    tags: ['infrastructure', 'power', 'disruption'],
    createdAt: new Date('2024-01-18T06:00:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'OSINT',
    title: 'Communications Spike — Greater Noida Corridor',
    description: 'Unusual spike in encrypted radio communications detected along eastern corridor. Signal analysis suggests non-standard commercial encryption. Geolocation radius: 2km.',
    lat: 28.4744,
    lon: 77.5040,
    timestamp: new Date('2024-01-19T11:20:00Z').toISOString(),
    source: 'RF Monitor Network, SIGINT Feed',
    confidence: 'MEDIUM',
    tags: ['communications', 'radio', 'encryption'],
    createdAt: new Date('2024-01-19T11:20:00Z').toISOString(),
  },
];

// 5 Sample IMINT Points (Red markers) — images with coordinates
const sampleIMINT = [
  {
    _id: uuidv4(),
    type: 'IMINT',
    title: 'Aerial Survey — India Gate Complex',
    description: 'High-resolution aerial imagery captured at 0600 local. Vehicle count: 47. Unusual construction materials observed near perimeter. Imagery resolution: 30cm/pixel.',
    lat: 28.6129,
    lon: 77.2295,
    timestamp: new Date('2024-01-15T06:00:00Z').toISOString(),
    image_url: '/mock-images/imint_1.jpg',
    image_thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiMxYTJhMWEiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNjAiIGZpbGw9IiMyYTNhMmEiIHJ4PSIyIi8+PHRleHQgeD0iNjAiIHk9IjM4IiBmb250LXNpemU9IjgiIGZpbGw9IiM0NGZmNDQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiPklNSU5ULTAwMTwvdGV4dD48dGV4dCB4PSI2MCIgeT0iNTIiIGZvbnQtc2l6ZT0iNiIgZmlsbD0iIzMzYWEzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSI+QUVSSUFMIFNVWVZFWSA8L3RleHQ+PC9zdmc+',
    sensor: 'UAV-SAR-01',
    resolution: '30cm',
    confidence: 'HIGH',
    tags: ['aerial', 'urban', 'surveillance'],
    createdAt: new Date('2024-01-15T06:00:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'IMINT',
    title: 'Satellite Pass — Tughlakabad Fort Area',
    description: 'Multispectral satellite imagery reveals thermal anomaly consistent with underground activity. Infrared band shows heat signature 8°C above ambient baseline.',
    lat: 28.5049,
    lon: 77.2588,
    timestamp: new Date('2024-01-16T10:30:00Z').toISOString(),
    image_url: '/mock-images/imint_2.jpg',
    image_thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiMxYTFhMGEiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNjAiIGZpbGw9IiMyYTJhMTAiIHJ4PSIyIi8+PHRleHQgeD0iNjAiIHk9IjM4IiBmb250LXNpemU9IjgiIGZpbGw9IiNmZmFhMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiPklNSU5ULTAwMjwvdGV4dD48dGV4dCB4PSI2MCIgeT0iNTIiIGZvbnQtc2l6ZT0iNiIgZmlsbD0iI2NjODgwMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSI+VEVSTUFMIEFOT01BTFk8L3RleHQ+PC9zdmc+',
    sensor: 'SAT-MULTI-04',
    resolution: '1m',
    confidence: 'MEDIUM',
    tags: ['satellite', 'thermal', 'anomaly'],
    createdAt: new Date('2024-01-16T10:30:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'IMINT',
    title: 'Ground-Level Imagery — Nizamuddin',
    description: 'Street-level imagery captured by mobile collection asset. Identified 3 persons of interest matching watchlist parameters. Facial recognition confidence: 78%. Legal review required.',
    lat: 28.5860,
    lon: 77.2453,
    timestamp: new Date('2024-01-17T15:45:00Z').toISOString(),
    image_url: '/mock-images/imint_3.jpg',
    image_thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiMxYTBhMGEiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNjAiIGZpbGw9IiMyYTEwMTAiIHJ4PSIyIi8+PHRleHQgeD0iNjAiIHk9IjM4IiBmb250LXNpemU9IjgiIGZpbGw9IiNmZjQ0NDQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiPklNSU5ULTAwMzwvdGV4dD48dGV4dCB4PSI2MCIgeT0iNTIiIGZvbnQtc2l6ZT0iNiIgZmlsbD0iI2NjMjIyMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSI+R1JPVU5EIENPTExFQ1RJT048L3RleHQ+PC9zdmc+',
    sensor: 'MOBILE-ASSET-07',
    resolution: '4K',
    confidence: 'HIGH',
    tags: ['ground', 'facial-recognition', 'watchlist'],
    createdAt: new Date('2024-01-17T15:45:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'IMINT',
    title: 'Night Vision Imagery — Mehrauli',
    description: 'Gen-3 night vision footage from static observation post. Vehicle convoy of 6 units observed moving south on unlit access road. Plates partially obscured.',
    lat: 28.5245,
    lon: 77.1856,
    timestamp: new Date('2024-01-18T02:15:00Z').toISOString(),
    image_url: '/mock-images/imint_4.jpg',
    image_thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiMwYTEyMGEiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNjAiIGZpbGw9IiMxMDFmMTAiIHJ4PSIyIi8+PHRleHQgeD0iNjAiIHk9IjM4IiBmb250LXNpemU9IjgiIGZpbGw9IiMwMGZmODgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiPklNSU5ULTAwNDwvdGV4dD48dGV4dCB4PSI2MCIgeT0iNTIiIGZvbnQtc2l6ZT0iNiIgZmlsbD0iIzAwY2M2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSI+TklHSFQgVklTSU9OPC90ZXh0Pjwvc3ZnPg==',
    sensor: 'OBS-POST-ALPHA',
    resolution: '1080p-NV',
    confidence: 'MEDIUM',
    tags: ['night-vision', 'vehicle', 'convoy'],
    createdAt: new Date('2024-01-18T02:15:00Z').toISOString(),
  },
  {
    _id: uuidv4(),
    type: 'IMINT',
    title: 'Drone Survey — Rohini Sector',
    description: 'Quadrotor drone survey of sector 11-14. Identified unauthorized structure modifications to 3 buildings. Roof access points added. Activity timeline: 72 hours. Permit records absent.',
    lat: 28.7495,
    lon: 77.0598,
    timestamp: new Date('2024-01-19T09:00:00Z').toISOString(),
    image_url: '/mock-images/imint_5.jpg',
    image_thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiMwYTBhMWEiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNjAiIGZpbGw9IiMxMDEwMmEiIHJ4PSIyIi8+PHRleHQgeD0iNjAiIHk9IjM4IiBmb250LXNpemU9IjgiIGZpbGw9IiMwMGFhZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiPklNSU5ULTAwNTwvdGV4dD48dGV4dCB4PSI2MCIgeT0iNTIiIGZvbnQtc2l6ZT0iNiIgZmlsbD0iIzAwNzdjYyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSI+RFJPTUUHU1VSVkVZPC90ZXh0Pjwvc3ZnPg==',
    sensor: 'DRONE-BETA-02',
    resolution: '20cm',
    confidence: 'HIGH',
    tags: ['drone', 'structure', 'unauthorized'],
    createdAt: new Date('2024-01-19T09:00:00Z').toISOString(),
  },
];

// Seed the in-memory database
mockDatabase.intelligence_points = [...sampleOSINT, ...sampleIMINT];

// ---- MOCK DB OPERATIONS ----
const MockDB = {
  async connect() {
    console.log('[MOCK-DB] Connected to in-memory database (MongoDB mock)');
    return true;
  },

  async getAll() {
    return [...mockDatabase.intelligence_points];
  },

  async getById(id) {
    return mockDatabase.intelligence_points.find(p => p._id === id) || null;
  },

  async insert(doc) {
    const newDoc = { _id: uuidv4(), createdAt: new Date().toISOString(), ...doc };
    mockDatabase.intelligence_points.push(newDoc);
    return newDoc;
  },

  async insertMany(docs) {
    const inserted = docs.map(doc => ({
      _id: uuidv4(),
      createdAt: new Date().toISOString(),
      ...doc,
    }));
    mockDatabase.intelligence_points.push(...inserted);
    return inserted;
  },

  async delete(id) {
    const idx = mockDatabase.intelligence_points.findIndex(p => p._id === id);
    if (idx !== -1) {
      mockDatabase.intelligence_points.splice(idx, 1);
      return true;
    }
    return false;
  },

  getStats() {
    const points = mockDatabase.intelligence_points;
    return {
      total: points.length,
      osint: points.filter(p => p.type === 'OSINT').length,
      humint: points.filter(p => p.type === 'HUMINT').length,
      imint: points.filter(p => p.type === 'IMINT').length,
    };
  },
};

// ---- MOCK S3 OPERATIONS ----
const path = require('path');
const fs = require('fs');

const MOCK_S3_DIR = path.join(__dirname, '..', 'mock-s3');

const MockS3 = {
  async init() {
    if (!fs.existsSync(MOCK_S3_DIR)) {
      fs.mkdirSync(MOCK_S3_DIR, { recursive: true });
    }
    console.log('[MOCK-S3] Local S3 mock initialized at:', MOCK_S3_DIR);
  },

  async upload(fileBuffer, fileName, mimeType) {
    const key = `uploads/${Date.now()}-${fileName}`;
    const filePath = path.join(MOCK_S3_DIR, key.replace('uploads/', ''));
    fs.writeFileSync(filePath, fileBuffer);
    return {
      key,
      url: `/mock-s3-files/${path.basename(filePath)}`,
      bucket: 'mock-bucket',
      size: fileBuffer.length,
    };
  },

  async getUrl(key) {
    return `/mock-s3-files/${path.basename(key)}`;
  },
};

module.exports = { MockDB, MockS3, mockDatabase };
