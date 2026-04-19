/* ============================================================
   INTEL FUSION — Frontend Script
   Handles: Map, Markers, Hover Popups, Upload, Filters
   ============================================================ */

'use strict';

// =============================================
// CONSTANTS & STATE
// =============================================

const API = {
  points: '/api/points',
  stats: '/api/stats',
  health: '/api/health',
  uploadData: '/upload/data',
  uploadImage: '/upload/image',
};

const MAP_TILES = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap contributors © CARTO',
    maxZoom: 19,
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles © Esri',
    maxZoom: 19,
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors, © OpenTopoMap',
    maxZoom: 17,
  },
  streets: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_matter/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap contributors © CARTO',
    maxZoom: 19,
  },
};

const MARKER_COLORS = {
  OSINT: { color: '#00aaff', glow: 'rgba(0,170,255,0.4)' },
  HUMINT: { color: '#00ff88', glow: 'rgba(0,255,136,0.4)' },
  IMINT: { color: '#ff3355', glow: 'rgba(255,51,85,0.4)' },
};

const state = {
  map: null,
  tileLayer: null,
  points: [],
  markers: new Map(),     // id -> { marker, data }
  filters: { OSINT: true, HUMINT: true, IMINT: true },
  currentStyle: 'dark',
  hoverTimeout: null,
  activePopupId: null,
};

// =============================================
// MAP INITIALIZATION
// =============================================

function initMap() {
  state.map = L.map('map', {
    center: [28.6139, 77.2090],
    zoom: 11,
    zoomControl: true,
    attributionControl: true,
  });

  applyMapStyle('dark');

  // Update HUD on move
  state.map.on('mousemove', (e) => {
    document.getElementById('hud-lat').textContent = e.latlng.lat.toFixed(4);
    document.getElementById('hud-lon').textContent = e.latlng.lng.toFixed(4);
  });

  state.map.on('zoomend', () => {
    document.getElementById('zoom-level').textContent = state.map.getZoom();
  });

  // Close hover popup when clicking map background
  state.map.on('click', hideHoverPopup);
}

function applyMapStyle(style) {
  if (state.tileLayer) state.map.removeLayer(state.tileLayer);
  const cfg = MAP_TILES[style] || MAP_TILES.dark;
  state.tileLayer = L.tileLayer(cfg.url, {
    attribution: cfg.attribution,
    maxZoom: cfg.maxZoom,
    subdomains: 'abcd',
  });
  state.tileLayer.addTo(state.map);
  state.currentStyle = style;
}

// =============================================
// MARKER CREATION
// =============================================

function createMarkerIcon(type) {
  const cfg = MARKER_COLORS[type] || MARKER_COLORS.OSINT;
  const html = `
    <div style="
      width:16px;height:16px;border-radius:50%;
      border:2px solid ${cfg.color};
      background:rgba(${hexToRgb(cfg.color)},0.15);
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 0 8px ${cfg.color},0 0 2px ${cfg.color};
      cursor:pointer;
      transition:transform 100ms ease, box-shadow 100ms ease;
    ">
      <div style="width:5px;height:5px;border-radius:50%;background:${cfg.color};"></div>
    </div>`;
  return L.divIcon({
    html,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
  });
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1],16)},${parseInt(result[2],16)},${parseInt(result[3],16)}`
    : '0,255,136';
}

// =============================================
// RENDER POINTS
// =============================================

function renderPoints(points) {
  // Clear existing
  state.markers.forEach(({ marker }) => state.map.removeLayer(marker));
  state.markers.clear();

  points.forEach(addMarker);
  updateStats(points);
  updateFeed(points);
}

function addMarker(data) {
  if (!data.lat || !data.lon) return;
  if (isNaN(data.lat) || isNaN(data.lon)) return;

  const type = (data.type || 'OSINT').toUpperCase();
  const icon = createMarkerIcon(type);
  const marker = L.marker([data.lat, data.lon], { icon });

  if (state.filters[type] !== false) {
    marker.addTo(state.map);
  }

  // ---- HOVER EVENTS ----
  const markerEl = () => marker.getElement();
marker.on('mouseover', function (e) {
  clearTimeout(state.hoverTimeout);
  showHoverPopup(data, e.originalEvent || e);
});

marker.on('mouseout', function () {
  state.hoverTimeout = setTimeout(hideHoverPopup, 200);
});

marker.on('mousemove', function (e) {
  positionHoverPopup(e.originalEvent || e);
});

  // Click: show detail panel
  marker.on('click', () => showDetailPanel(data));

  state.markers.set(data._id, { marker, data });
}

// =============================================
// HOVER POPUP
// =============================================

const hoverPopup = document.getElementById('hover-popup');
const hoverPopupInner = document.getElementById('hover-popup-inner');

function buildHoverContent(data) {
  const type = (data.type || 'OSINT').toUpperCase();
  const cfg = MARKER_COLORS[type] || MARKER_COLORS.OSINT;
  const typeClass = `type-${type.toLowerCase()}`;
  const ts = data.timestamp ? new Date(data.timestamp).toLocaleString() : 'Unknown';

  let imgHtml = '';
  if (type === 'IMINT') {
    if (data.image_thumbnail) {
      imgHtml = `<img class="hp-img" src="${data.image_thumbnail}" alt="IMINT" onerror="this.style.display='none'" />`;
    } else if (data.image_url) {
      imgHtml = `<img class="hp-img" src="${data.image_url}" alt="IMINT" onerror="this.style.display='none'" />`;
    } else {
      imgHtml = `<div class="hp-img-placeholder">[ NO IMAGE DATA ]</div>`;
    }
  }

  const desc = (data.description || '').slice(0, 120) + (data.description && data.description.length > 120 ? '...' : '');
  const source = data.source || (type === 'HUMINT' ? 'Field Report' : 'Unknown Source');
  const conf = data.confidence || 'MEDIUM';

  return `
    <span class="hp-type ${typeClass}">${type}</span>
    ${imgHtml}
    <div class="hp-title">${escapeHtml(data.title || 'Untitled')}</div>
    <div class="hp-desc">${escapeHtml(desc)}</div>
    <div class="hp-meta">
      <span>⏱ ${ts.split(',')[0]}</span>
      <span>◉ ${conf}</span>
    </div>
  `;
}

function showHoverPopup(data, mouseEvent) {
  hoverPopupInner.innerHTML = buildHoverContent(data);
  hoverPopup.style.display = 'block';
  positionHoverPopup(mouseEvent);
  state.activePopupId = data._id;
  if (!hoverPopup) return;
}

function positionHoverPopup(e) {
  if (!e) return;
  const clientX = e.clientX || (e.originalEvent && e.originalEvent.clientX) || 0;
  const clientY = e.clientY || (e.originalEvent && e.originalEvent.clientY) || 0;

  const popupW = 280;
  const popupH = hoverPopup.offsetHeight || 160;
  const margin = 16;

  let left = clientX + 16;
  let top = clientY - popupH / 2;

  if (left + popupW > window.innerWidth - margin) left = clientX - popupW - 16;
  if (top < margin) top = margin;
  if (top + popupH > window.innerHeight - margin) top = window.innerHeight - popupH - margin;

  hoverPopup.style.left = left + 'px';
  hoverPopup.style.top = top + 'px';
}

function hideHoverPopup() {
  hoverPopup.style.display = 'none';
  state.activePopupId = null;
}

// Keep popup visible when hovering over it
hoverPopup.addEventListener('mouseenter', () => {
  clearTimeout(state.hoverTimeout);
});
hoverPopup.addEventListener('mouseleave', () => {
  hideHoverPopup();
});

// =============================================
// DETAIL PANEL
// =============================================

function showDetailPanel(data) {
  const panel = document.getElementById('detail-panel');
  const body = document.getElementById('detail-body');
  const type = (data.type || 'OSINT').toUpperCase();
  const ts = data.timestamp ? new Date(data.timestamp).toLocaleString() : 'N/A';
  const conf = data.confidence || 'MEDIUM';
  const tags = Array.isArray(data.tags) ? data.tags : [];

  let imgHtml = '';
  if (type === 'IMINT') {
    const src = data.image_thumbnail || data.image_url;
    if (src) imgHtml = `<img class="detail-img" src="${src}" alt="IMINT" onerror="this.parentElement.style.display='none'" />`;
  }

  body.innerHTML = `
    <div class="detail-field">
      <span class="detail-label">TYPE</span>
      <span class="detail-value"><span class="hp-type type-${type.toLowerCase()}">${type}</span></span>
    </div>
    <div class="detail-field">
      <span class="detail-label">TITLE</span>
      <span class="detail-value">${escapeHtml(data.title || 'Untitled')}</span>
    </div>
    <div class="detail-field">
      <span class="detail-label">DESCRIPTION</span>
      <span class="detail-value">${escapeHtml(data.description || 'No description.')}</span>
    </div>
    ${imgHtml ? `<div class="detail-field">${imgHtml}</div>` : ''}
    <div class="detail-field">
      <span class="detail-label">COORDINATES</span>
      <span class="detail-value">${data.lat?.toFixed(4)}, ${data.lon?.toFixed(4)}</span>
    </div>
    <div class="detail-field">
      <span class="detail-label">TIMESTAMP</span>
      <span class="detail-value">${ts}</span>
    </div>
    <div class="detail-field">
      <span class="detail-label">CONFIDENCE</span>
      <span class="detail-value"><span class="confidence-badge conf-${conf}">${conf}</span></span>
    </div>
    <div class="detail-field">
      <span class="detail-label">SOURCE</span>
      <span class="detail-value">${escapeHtml(data.source || 'Unknown')}</span>
    </div>
    ${tags.length ? `
    <div class="detail-field">
      <span class="detail-label">TAGS</span>
      <div class="detail-tags">${tags.map(t => `<span class="detail-tag">${escapeHtml(t)}</span>`).join('')}</div>
    </div>` : ''}
  `;

  panel.style.display = 'block';

  // Fly to marker
  state.map.flyTo([data.lat, data.lon], Math.max(state.map.getZoom(), 14), { duration: 0.8 });
}

document.getElementById('detail-close').addEventListener('click', () => {
  document.getElementById('detail-panel').style.display = 'none';
});

// =============================================
// STATS & FEED
// =============================================

function updateStats(points) {
  const counts = { OSINT: 0, HUMINT: 0, IMINT: 0, total: points.length };
  points.forEach(p => {
    const t = (p.type || 'OSINT').toUpperCase();
    if (counts[t] !== undefined) counts[t]++;
  });

  document.querySelector('#stat-total .stat-val').textContent = counts.total;
  document.querySelector('#stat-osint .stat-val').textContent = counts.OSINT;
  document.querySelector('#stat-humint .stat-val').textContent = counts.HUMINT;
  document.querySelector('#stat-imint .stat-val').textContent = counts.IMINT;

  document.getElementById('count-osint').textContent = counts.OSINT;
  document.getElementById('count-humint').textContent = counts.HUMINT;
  document.getElementById('count-imint').textContent = counts.IMINT;
}

function updateFeed(points) {
  const feed = document.getElementById('intel-feed');
  if (!points.length) {
    feed.innerHTML = '<div class="feed-loading">NO INTELLIGENCE DATA AVAILABLE</div>';
    return;
  }

  const sorted = [...points].sort((a, b) =>
    new Date(b.timestamp || b.createdAt || 0) - new Date(a.timestamp || a.createdAt || 0)
  );

  feed.innerHTML = sorted.slice(0, 30).map(p => {
    const type = (p.type || 'OSINT').toUpperCase();
    const ts = p.timestamp ? new Date(p.timestamp).toLocaleDateString() : '—';
    return `
      <div class="feed-item" data-id="${p._id}">
        <span class="feed-item-type type-${type.toLowerCase()}">${type}</span>
        <span class="feed-item-title">${escapeHtml(p.title || 'Untitled')}</span>
        <span class="feed-item-time">⏱ ${ts} — ${(p.lat||0).toFixed(3)}, ${(p.lon||0).toFixed(3)}</span>
      </div>
    `;
  }).join('');

  // Feed item click → show on map
  feed.querySelectorAll('.feed-item').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      const pt = state.points.find(p => p._id === id);
      if (pt) {
        showDetailPanel(pt);
        const entry = state.markers.get(id);
        if (entry) entry.marker.fire('click');
      }
    });
  });
}

// =============================================
// FILTER LOGIC
// =============================================

['osint', 'humint', 'imint'].forEach(type => {
  document.getElementById(`filter-${type}`).addEventListener('change', function () {
    const t = type.toUpperCase();
    state.filters[t] = this.checked;
    applyFilters();
  });
});

function applyFilters() {
  state.markers.forEach(({ marker, data }) => {
    const type = (data.type || 'OSINT').toUpperCase();
    if (state.filters[type] !== false) {
      if (!state.map.hasLayer(marker)) marker.addTo(state.map);
    } else {
      if (state.map.hasLayer(marker)) state.map.removeLayer(marker);
    }
  });
}

// =============================================
// MAP STYLE SWITCHER
// =============================================

document.querySelectorAll('.map-style-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.map-style-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyMapStyle(btn.dataset.style);
  });
});

// =============================================
// FILE UPLOAD — DATA (CSV/JSON/XLSX)
// =============================================

const dataDropzone = document.getElementById('data-dropzone');
const dataFileInput = document.getElementById('data-file-input');

setupDropzone(dataDropzone, dataFileInput, handleDataUpload);

function handleDataUpload(file) {
  if (!file) return;
  const allowed = ['.csv', '.json', '.xlsx', '.xls'];
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!allowed.includes(ext)) {
    showToast('Invalid file type. Use CSV, JSON, or XLSX.', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  uploadFile(API.uploadData, formData, `Processing ${file.name}...`);
}

// =============================================
// FILE UPLOAD — IMAGE
// =============================================

const imageDropzone = document.getElementById('image-dropzone');
const imageFileInput = document.getElementById('image-file-input');

setupDropzone(imageDropzone, imageFileInput, handleImageUpload);

function handleImageUpload(file) {
  if (!file) return;
  const allowed = ['.jpg', '.jpeg', '.png'];
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!allowed.includes(ext)) {
    showToast('Invalid file type. Use JPG or PNG images.', 'error');
    return;
  }

  const lat = document.getElementById('img-lat').value;
  const lon = document.getElementById('img-lon').value;
  const title = document.getElementById('img-title').value;

  const formData = new FormData();
  formData.append('file', file);
  if (lat) formData.append('lat', lat);
  if (lon) formData.append('lon', lon);
  if (title) formData.append('title', title);

  uploadFile(API.uploadImage, formData, `Uploading imagery: ${file.name}...`);
}

// =============================================
// GENERIC UPLOAD + PROGRESS
// =============================================

async function uploadFile(url, formData, msg) {
  const progressPanel = document.getElementById('progress-panel');
  const progressBar = document.getElementById('progress-bar');
  const progressMsg = document.getElementById('progress-msg');

  progressPanel.style.display = 'block';
  progressMsg.textContent = msg;
  progressBar.style.width = '0%';

  // Animated progress
  let pct = 0;
  const interval = setInterval(() => {
    pct = Math.min(pct + Math.random() * 20, 85);
    progressBar.style.width = pct + '%';
  }, 150);

  try {
    const res = await fetch(url, { method: 'POST', body: formData });
    clearInterval(interval);
    progressBar.style.width = '100%';

    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Upload failed');

    progressMsg.textContent = json.message || 'Upload complete';
    showToast(`✓ ${json.message || 'Upload successful'}`, 'success');

    if (json.warning) showToast(`⚠ ${json.warning}`, 'warning');

    // Refresh map
    setTimeout(async () => {
      progressPanel.style.display = 'none';
      await loadPoints();
    }, 800);

  } catch (err) {
    clearInterval(interval);
    progressBar.style.width = '0%';
    progressMsg.textContent = `ERROR: ${err.message}`;
    progressPanel.style.display = 'none';
    showToast(`✗ ${err.message}`, 'error');
  }
}

// =============================================
// DROPZONE SETUP HELPER
// =============================================

function setupDropzone(zone, input, handler) {
  zone.addEventListener('click', () => input.click());

  input.addEventListener('change', () => {
    if (input.files[0]) handler(input.files[0]);
    input.value = '';
  });

  zone.addEventListener('dragenter', (e) => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.add('drag-over');
  });
  zone.addEventListener('dragover', (e) => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.add('drag-over');
  });
  zone.addEventListener('dragleave', (e) => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.remove('drag-over');
  });
  zone.addEventListener('drop', (e) => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handler(file);
  });
}

// =============================================
// LOAD POINTS FROM API
// =============================================

async function loadPoints() {
  try {
    const res = await fetch(API.points);
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    state.points = json.data;
    renderPoints(state.points);
  } catch (err) {
    showToast(`Failed to load intelligence data: ${err.message}`, 'error');
    console.error('[Load Error]', err);
  }
}

// =============================================
// LIVE CLOCK
// =============================================

function startClock() {
  const el = document.getElementById('live-clock');
  const tick = () => {
    const now = new Date();
    el.textContent = now.toUTCString().split(' ').slice(4, 5)[0] + ' UTC';
  };
  tick();
  setInterval(tick, 1000);
}

// =============================================
// TOAST NOTIFICATIONS
// =============================================

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slide-down 300ms ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// =============================================
// UTILITY
// =============================================

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// =============================================
// INITIALIZATION
// =============================================

document.addEventListener('DOMContentLoaded', async () => {
  startClock();
  initMap();
  await loadPoints();

  // Health check
  try {
    const h = await fetch(API.health);
    const hj = await h.json();
    showToast(`◉ ${hj.status?.toUpperCase()} | DB: ${hj.db} | STORAGE: ${hj.storage}`, 'success');
  } catch {
    showToast('⚠ Could not reach server', 'warning');
  }
});
