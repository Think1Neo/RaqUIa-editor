/* RaqUIa – a small offline design editor built on Fabric.js (MIT).
 * GENERATED FILE – do not edit. Edit the files in src/ and run "npm run build". */
(() => {
'use strict';

// ===== src/000-core.js =====
// Constants, settings defaults, palettes, fonts and the shared editor state.

const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// Extra properties saved with every object.
const PROPS = ['name', 'locked', 'selectable', 'evented', 'kind', 'fillImg', 'knockout', 'knockoutCutter', 'cutterBlend', 'solidFill', 'uid', 'blendBack', 'curve', 'lineEnds', 'dashStyle'];
const STORAGE_KEY = 'raquia-autosave';
const OLD_STORAGE_KEY = 'free-studio-autosave'; // designs saved before the rename
const SETTINGS_KEY = 'raquia-settings';
const DEFAULT_SETTINGS = {
  theme: 'minimal',    // '90s' | '2000s' | 'pixel' | 'minimal' | 'minimal-dark' | 'catalog' | 'catalog-dark'
  appFont: '',         // font of the interface ('' = the theme's own fonts)
  autosave: true,
  nudge: 1,            // arrow keys
  nudgeBig: 10,        // shift + arrow keys
  maxImage: 2500,      // big photos get scaled down on import (0 = never)
  exportFormat: 'png', // last format chosen in the Export window
  exportScale: 1,      // 1x / 2x / 3x
  exportQuality: 92,   // JPG / WebP quality
  snap: true,          // smart guides
  grid: false,
  gridSize: 20,
  collapsed: [],       // panel sections the user folded
  recentColors: [],
  myColors: [],        // colors the user saved with the + swatch
  palette: 'basic',    // ready-made palette shown under the fill color
};

const PALETTES = {
  basic:  { name: 'Basic',  colors: ['#000000', '#ffffff', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'] },
  pastel: { name: 'Pastel', colors: ['#ffd1dc', '#ffe5b4', '#fff5ba', '#c1f0c1', '#bde0fe', '#cdb4db', '#ffc8dd', '#a2d2ff'] },
  retro:  { name: 'Retro',  colors: ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#f1faee', '#a8dadc', '#1d3557'] },
  neon:   { name: 'Neon',   colors: ['#ff00ff', '#00ffff', '#39ff14', '#ffff00', '#ff073a', '#bc13fe', '#0ff0fc', '#ff9900'] },
  earth:  { name: 'Earth',  colors: ['#5c4033', '#8b5a2b', '#c19a6b', '#e1c699', '#6b8e23', '#556b2f', '#a0522d', '#f5f5dc'] },
  mono:   { name: 'Grays',  colors: ['#000000', '#222222', '#444444', '#666666', '#999999', '#cccccc', '#eeeeee', '#ffffff'] },
};
const MAX_MY_COLORS = 24;
const MAX_HISTORY = 60;

// Used when the fonts installed on the computer cannot be listed (see 137-system-fonts.js).
const FONTS = [
  'Arial', 'Arial Black', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Segoe UI', 'Calibri',
  'Candara', 'Georgia', 'Cambria', 'Times New Roman', 'Garamond', 'Palatino Linotype',
  'Book Antiqua', 'Courier New', 'Consolas', 'Lucida Console', 'Impact', 'Comic Sans MS',
  'Segoe Script', 'Segoe Print', 'Gabriola',
];

const TYPE_NAMES = {
  textbox: 'Text', 'i-text': 'Text', text: 'Text', rect: 'Rectangle', circle: 'Circle',
  ellipse: 'Ellipse', triangle: 'Triangle', line: 'Line', polygon: 'Shape',
  path: 'Path', image: 'Image', group: 'Group', activeSelection: 'Selection',
};

let W = 1080, H = 1080, zoom = 1;
let mode = 'select';
let history = [], hIndex = -1, restoring = false, saveTimer = null;
let clipboard = null;
let docName = 'Untitled';
let started = false;

function setDocName(name) {
  docName = (name || 'Untitled').trim() || 'Untitled';
  $('winTitle').textContent = docName;
  document.title = docName + ' - RaqUIa';
}

// ===== src/010-fabric-setup.js =====
// Fabric.js configuration, selection handles per theme and the canvas itself.

fabric.filterBackend = new fabric.Canvas2dFilterBackend(); // works on any GPU / image size
fabric.Object.NUM_FRACTION_DIGITS = 5; // keep exact sizes through undo / save (default rounds to 0.01)

// Selection handles follow the theme.
const HANDLES = {
  '90s': {
    transparentCorners: false, cornerColor: '#000080', cornerStrokeColor: '#ffffff',
    borderColor: '#000000', borderDashArray: [4, 3], cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  '2000s': {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#316ac5',
    borderColor: '#316ac5', borderDashArray: null, cornerSize: 10, cornerStyle: 'circle', borderScaleFactor: 1.5,
  },
  pixel: {
    transparentCorners: false, cornerColor: '#ffb238', cornerStrokeColor: '#14131d',
    borderColor: '#ffb238', borderDashArray: null, cornerSize: 9, cornerStyle: 'rect', borderScaleFactor: 2,
  },
  minimal: {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#111111',
    borderColor: '#111111', borderDashArray: null, cornerSize: 9, cornerStyle: 'circle', borderScaleFactor: 1,
  },
  catalog: {
    transparentCorners: false, cornerColor: '#f26a1b', cornerStrokeColor: '#141414',
    borderColor: '#141414', borderDashArray: null, cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  'catalog-dark': {
    transparentCorners: false, cornerColor: '#f26a1b', cornerStrokeColor: '#141414',
    borderColor: '#f26a1b', borderDashArray: null, cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  'minimal-dark': {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#161618',
    borderColor: '#8c8c92', borderDashArray: null, cornerSize: 9, cornerStyle: 'circle', borderScaleFactor: 1,
  },
};

// ===== src/020-settings.js =====
// Loading / storing the user settings and applying the theme.

function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}
let settings = loadSettings();

function storeSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* storage full or blocked */ }
}

function applyTheme(name) {
  const theme = HANDLES[name] ? name : 'minimal';
  // a theme can be built on another one: Minimal Dark = Minimal layout + dark palette
  const BUILT_ON = { 'minimal-dark': 'minimal', 'catalog-dark': 'catalog' };
  const classes = BUILT_ON[theme] ? ['theme-' + BUILT_ON[theme], 'theme-' + theme] : ['theme-' + theme];
  Object.keys(HANDLES).forEach((t) => document.body.classList.remove('theme-' + t));
  document.body.classList.add(...classes);
  Object.assign(fabric.Object.prototype, HANDLES[theme]);
  canvas.requestRenderAll();
  // themes change the size of the work area, so refit the page once the new layout is in
  if (started) requestAnimationFrame(fit);
}

const canvas = new fabric.Canvas('c', {
  preserveObjectStacking: true,
  backgroundColor: '#ffffff',
  stopContextMenu: true,
});
canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
applyTheme(settings.theme);
applyAppFont(settings.appFont);

// ===== src/030-helpers.js =====
// Small shared helpers: DOM shortcuts, colors, status bar, toasts, files.

const isText = (o) => o && ['textbox', 'i-text', 'text'].includes(o.type);
const leaves = (o) => (o.type === 'group' ? o.getObjects().flatMap(leaves) : [o]);
const selectedLeaves = () => canvas.getActiveObjects().flatMap(leaves);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const base = () => Math.min(W, H) * 0.3;
const show = (id, on) => $(id).classList.toggle('show', !!on);
const showEl = (id, on) => { $(id).style.display = on ? '' : 'none'; };

function toHex(c, def = '#000000') {
  if (!c || typeof c !== 'string') return def;
  try { return '#' + new fabric.Color(c).toHex().slice(0, 6); } catch (e) { return def; }
}

let statusTimer = null;
/** Shows a message in the status bar; kind 'ok' / 'error' also pops a toast. */
function status(msg, ms = 3500, kind) {
  $('status').textContent = msg;
  clearTimeout(statusTimer);
  if (ms) statusTimer = setTimeout(() => { $('status').textContent = 'Ready'; }, ms);
  if (kind) toast(msg, kind);
}

function toast(msg, kind = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast' + (kind === 'error' ? ' error' : '');
  t.textContent = msg;
  $('toasts').append(t);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, kind === 'error' ? 5000 : 3000);
}

function readFile(file, as = 'dataURL') {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    if (as === 'text') r.readAsText(file);
    else if (as === 'buffer') r.readAsArrayBuffer(file);
    else r.readAsDataURL(file);
  });
}

function download(blobOrUrl, filename) {
  const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function centerOnPage(obj) {
  obj.setPositionByOrigin(new fabric.Point(W / 2, H / 2), 'center', 'center');
  obj.setCoords();
}

// ===== src/040-zoom-page.js =====
// Zoom (wheel zooms where the mouse points), fit to screen, page size.

function setZoom(z) {
  zoom = clamp(z, 0.03, 6);
  canvas.setDimensions({ width: Math.round(W * zoom), height: Math.round(H * zoom) });
  canvas.setZoom(zoom);
  $('zoomLabel').textContent = Math.round(zoom * 100) + '%';
  $('paneSize').textContent = `${W} × ${H} px`;
  canvas.requestRenderAll();
}

// Extra room around the page (added to the stage padding) so that zooming can keep the point
// under the mouse in place even when the page is smaller than the work area.
function stageBasePadding() {
  const st = document.querySelector('.stage');
  const saved = st.style.padding;
  st.style.padding = '';
  const cs = getComputedStyle(st);
  const pad = { l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0, t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  st.style.padding = saved;
  return pad;
}

function clearStageRoom() {
  document.querySelector('.stage').style.padding = '';
}

/** Puts the page's top-left corner at (ax, ay) inside the work area's visible box, at the current zoom. */
function placePage(ax, ay) {
  const ws = $('workspace');
  const st = document.querySelector('.stage');
  const base = stageBasePadding();
  const pw = canvas.upperCanvasEl.offsetWidth, ph = canvas.upperCanvasEl.offsetHeight;
  const vw = ws.clientWidth, vh = ws.clientHeight;
  const axis = (a, padA, padB, size, view) => {
    let extraA = 0, scroll = padA - a;
    if (scroll < 0) { extraA = -scroll; scroll = 0; }
    const extraB = Math.max(0, view + scroll - (padA + extraA + size + padB));
    return { extraA, extraB, scroll };
  };
  const x = axis(ax, base.l, base.r, pw, vw);
  const y = axis(ay, base.t, base.b, ph, vh);
  st.style.padding = `${base.t + y.extraA}px ${base.r + x.extraB}px ${base.b + y.extraB}px ${base.l + x.extraA}px`;
  ws.scrollLeft = x.scroll;
  ws.scrollTop = y.scroll;
}

/** Zooms keeping the page point under (clientX, clientY) in the same place on screen. */
function zoomAt(z, clientX, clientY) {
  const ws = $('workspace');
  const r = canvas.upperCanvasEl.getBoundingClientRect();
  const px = (clientX - r.left) / zoom, py = (clientY - r.top) / zoom;
  setZoom(z);
  const box = ws.getBoundingClientRect();
  const left = box.left + ws.clientLeft, top = box.top + ws.clientTop;
  placePage(clientX - left - px * zoom, clientY - top - py * zoom);
}

/** Zoom buttons and Ctrl + / −: zoom on the middle of the work area. */
function zoomCenter(z) {
  const box = $('workspace').getBoundingClientRect();
  zoomAt(z, box.left + box.width / 2, box.top + box.height / 2);
}

function fit() {
  const ws = $('workspace');
  clearStageRoom();
  // leave room for the stage padding (it differs per theme) plus a small margin
  const st = getComputedStyle(document.querySelector('.stage'));
  const padX = (parseFloat(st.paddingLeft) || 0) + (parseFloat(st.paddingRight) || 0) + 24;
  const padY = (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0) + 24;
  setZoom(Math.min((ws.clientWidth - Math.max(80, padX)) / W, (ws.clientHeight - Math.max(80, padY)) / H, 1));
}

function resizePage(w, h) {
  W = Math.round(clamp(w || W, 16, 8000));
  H = Math.round(clamp(h || H, 16, 8000));
  fit();
  syncPageInputs();
  scheduleSave();
}

function syncPageInputs() {
  $('pageW').value = W;
  $('pageH').value = H;
  const p = PRESETS.find((x) => x.id === currentPreset && x.w === W && x.h === H)
    || PRESETS.find((x) => x.w === W && x.h === H);
  currentPreset = p ? p.id : null;
  $('presetIco').innerHTML = p ? PRESET_ICON[p.icon] : PRESET_ICON.custom;
  $('presetName').textContent = p ? p.name : 'Custom size';
  $('presetDims').textContent = `${W} × ${H} px` + (p && p.note ? ' · ' + p.note : '');
  $('bgTransparent').checked = !canvas.backgroundColor;
  $('bgColor').value = toHex(canvas.backgroundColor, '#ffffff');
}

// ===== src/050-page-presets.js =====
// The page size list (Instagram, A4…) and its picker.

// Simple, recognisable glyphs for each network (drawn here, solid colours) + generic icons.
const g = (bg, inner, round = 5) => `<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="${round}" fill="${bg}" stroke="none"/>${inner}</svg>`;
const gi = (inner) => `<svg class="gen" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="geometricPrecision">${inner}</svg>`;
const TT = 'M13.3 5h2.4a3.9 3.9 0 003.3 3.3v2.4a6.2 6.2 0 01-3.3-1v5.1a4.6 4.6 0 11-4.6-4.6h.4v2.5h-.4a2.1 2.1 0 102.2 2.1z';
const PRESET_ICON = {
  instagram: g('#d62976', '<rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16" cy="8" r="1.1" fill="#fff" stroke="none"/>', 6),
  tiktok: g('#111', `<path d="${TT}" fill="#25f4ee" stroke="none" transform="translate(-.7 -.6)"/><path d="${TT}" fill="#fe2c55" stroke="none" transform="translate(.7 .6)"/><path d="${TT}" fill="#fff" stroke="none"/>`, 6),
  facebook: '<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877f2" stroke="none"/><path d="M13.4 23v-7.6h2.5l.4-3h-2.9v-1.9c0-.9.3-1.5 1.5-1.5h1.5V6.3a20 20 0 00-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.5V23z" fill="#fff" stroke="none"/></svg>',
  youtube: '<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0000" stroke="none"/><path d="M10 8.6v6.8l5.8-3.4z" fill="#fff" stroke="none"/></svg>',
  x: g('#000', '<path d="M6 6h3.6l8.4 12h-3.6z" fill="#fff" stroke="none"/><path d="M17.3 6h-1.7L12.7 9.4l.9 1.3zM6.7 18h1.7l3-3.4-.9-1.3z" fill="#fff" stroke="none"/>', 5),
  linkedin: g('#0a66c2', '<rect x="5.6" y="9.6" width="2.7" height="8.4" fill="#fff" stroke="none"/><circle cx="6.95" cy="6.9" r="1.6" fill="#fff" stroke="none"/><path d="M10.4 9.6h2.6v1.2c.5-.8 1.5-1.4 2.8-1.4 2.3 0 3 1.5 3 3.6V18h-2.7v-4.5c0-1-.3-1.8-1.3-1.8s-1.7.7-1.7 1.9V18h-2.7z" fill="#fff" stroke="none"/>', 4),
  pinterest: '<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e60023" stroke="none"/><path d="M12.3 4.6c-4.1 0-6.2 2.9-6.2 5.4 0 1.5.6 2.8 1.8 3.3.2.1.4 0 .4-.2l.2-.7c.1-.2 0-.3-.1-.5a3 3 0 01-.7-2.1c0-2.7 2-5.1 5.3-5.1 2.9 0 4.5 1.8 4.5 4.1 0 3.1-1.4 5.7-3.4 5.7-1.1 0-2-.9-1.7-2.1.3-1.4 1-2.9 1-3.9 0-.9-.5-1.6-1.5-1.6-1.2 0-2.1 1.2-2.1 2.8 0 1 .3 1.7.3 1.7l-1.4 5.8c-.3 1.4 0 3.2 0 3.4h.2c.1-.1 1.3-1.6 1.6-3.1l.6-2.4c.3.6 1.2 1.1 2.2 1.1 2.9 0 4.9-2.7 4.9-6.2 0-2.7-2.3-5.3-5.8-5.3z" fill="#fff" stroke="none"/></svg>',
  page: gi('<path d="M6 2.5h8.5l3.5 3.5v15.5H6z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14.5 2.5V6H18M8.5 10h7M8.5 13h7M8.5 16h4.5" stroke="currentColor" stroke-width="1.2" fill="none"/>'),
  card: gi('<rect x="2.5" y="6" width="19" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="7.5" cy="11" r="2" fill="currentColor" stroke="none"/><path d="M11.5 10h7M11.5 13h5" stroke="currentColor" stroke-width="1.2"/>'),
  screen: gi('<rect x="2.5" y="4" width="19" height="12.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9 20.5h6M12 16.5v4" stroke="currentColor" stroke-width="1.4"/>'),
  slides: gi('<rect x="2.5" y="4.5" width="19" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10 8.3v5.4l4.5-2.7z" fill="currentColor" stroke="none"/><path d="M12 17.5v3M8.5 20.5h7" stroke="currentColor" stroke-width="1.4"/>'),
  phone: gi('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 5h3" stroke="currentColor" stroke-width="1.4"/>'),
  logo: gi('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 15.5l2.6-7 2 4.4 1.3-2 2.1 4.6z" fill="currentColor" stroke="none"/>'),
  banner: gi('<rect x="1.5" y="8" width="21" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4.5 12h8" stroke="currentColor" stroke-width="1.4"/><rect x="15" y="10.5" width="5" height="3" rx="1" fill="currentColor" stroke="none"/>'),
  custom: gi('<path d="M3.5 3.5h17v17h-17z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M8 16l8-8M12.5 8H16v3.5M11.5 16H8v-3.5" stroke="currentColor" stroke-width="1.4" fill="none"/>'),
};

const PRESETS = [
  { id: 'ig-post', group: 'Social media', name: 'Instagram post', w: 1080, h: 1080, icon: 'instagram', note: 'square' },
  { id: 'ig-portrait', group: 'Social media', name: 'Instagram portrait', w: 1080, h: 1350, icon: 'instagram', note: '4:5' },
  { id: 'ig-story', group: 'Social media', name: 'Instagram story / Reel', w: 1080, h: 1920, icon: 'instagram', note: '9:16' },
  { id: 'tiktok', group: 'Social media', name: 'TikTok video', w: 1080, h: 1920, icon: 'tiktok', note: '9:16' },
  { id: 'fb-post', group: 'Social media', name: 'Facebook post', w: 1200, h: 630, icon: 'facebook' },
  { id: 'fb-cover', group: 'Social media', name: 'Facebook cover', w: 1640, h: 624, icon: 'facebook' },
  { id: 'yt-thumb', group: 'Social media', name: 'YouTube thumbnail', w: 1280, h: 720, icon: 'youtube', note: '16:9' },
  { id: 'yt-banner', group: 'Social media', name: 'YouTube channel banner', w: 2560, h: 1440, icon: 'youtube' },
  { id: 'x-post', group: 'Social media', name: 'X post', w: 1600, h: 900, icon: 'x', note: '16:9' },
  { id: 'x-header', group: 'Social media', name: 'X header', w: 1500, h: 500, icon: 'x', note: '3:1' },
  { id: 'li-post', group: 'Social media', name: 'LinkedIn post', w: 1200, h: 627, icon: 'linkedin' },
  { id: 'pin', group: 'Social media', name: 'Pinterest pin', w: 1000, h: 1500, icon: 'pinterest', note: '2:3' },
  { id: 'a3', group: 'Print (300 dpi)', name: 'A3 poster', w: 3508, h: 4961, icon: 'page' },
  { id: 'a4', group: 'Print (300 dpi)', name: 'A4 poster', w: 2480, h: 3508, icon: 'page' },
  { id: 'tabloid', group: 'Print (300 dpi)', name: 'Tabloid poster 11×17 in', w: 3300, h: 5100, icon: 'page' },
  { id: 'poster18', group: 'Print (300 dpi)', name: 'Poster 18×24 in', w: 5400, h: 7200, icon: 'page' },
  { id: 'poster24', group: 'Print (300 dpi)', name: 'Poster 24×36 in', w: 3600, h: 5400, icon: 'page', note: '150 dpi' },
  { id: 'a5', group: 'Print (300 dpi)', name: 'A5 flyer', w: 1748, h: 2480, icon: 'page' },
  { id: 'letter', group: 'Print (300 dpi)', name: 'US Letter', w: 2550, h: 3300, icon: 'page' },
  { id: 'card', group: 'Print (300 dpi)', name: 'Business card', w: 1050, h: 600, icon: 'card' },
  { id: 'slides', group: 'Screen & web', name: 'Presentation 16:9', w: 1920, h: 1080, icon: 'slides' },
  { id: 'desktop', group: 'Screen & web', name: 'Desktop wallpaper', w: 2560, h: 1440, icon: 'screen' },
  { id: 'phone', group: 'Screen & web', name: 'Phone wallpaper', w: 1170, h: 2532, icon: 'phone' },
  { id: 'web-banner', group: 'Screen & web', name: 'Web banner', w: 1200, h: 300, icon: 'banner', note: '4:1' },
  { id: 'logo', group: 'Screen & web', name: 'Logo', w: 1000, h: 1000, icon: 'logo' },
];
let currentPreset = 'ig-post';

const presetOpen = () => !$('presetMenu').hidden;

function renderPresetList() {
  const q = $('presetSearch').value.trim().toLowerCase();
  const list = $('presetList');
  list.innerHTML = '';
  let lastGroup = null, count = 0;
  PRESETS.forEach((p) => {
    const text = `${p.name} ${p.group} ${p.w}x${p.h} ${p.w} ${p.h} ${p.note || ''}`.toLowerCase();
    if (q && !q.split(/\s+/).every((w) => text.includes(w))) return;
    if (p.group !== lastGroup) {
      lastGroup = p.group;
      const h = document.createElement('div');
      h.className = 'menu-group';
      h.textContent = p.group;
      list.append(h);
    }
    const it = document.createElement('div');
    it.className = 'menu-item' + (p.id === currentPreset ? ' current' : '');
    it.tabIndex = 0;
    it.setAttribute('role', 'option');
    it.dataset.preset = p.id;
    it.innerHTML = `${PRESET_ICON[p.icon]}<span></span><small>${p.w} × ${p.h}</small>`;
    it.children[1].textContent = p.name;
    it.onclick = () => choosePreset(p);
    list.append(it);
    count++;
  });
  if (!count) list.innerHTML = '<div class="empty">No size matches. Type your own width and height in the panel.</div>';
}

function choosePreset(p) {
  currentPreset = p.id;
  closePresetMenu();
  resizePage(p.w, p.h);
  status(`Page set to ${p.name} – ${p.w} × ${p.h} px`);
}

function placePopover(pop, anchor) {
  const r = anchor.getBoundingClientRect();
  pop.style.visibility = 'hidden';
  pop.hidden = false;
  const pw = pop.offsetWidth, ph = pop.offsetHeight;
  const x = Math.max(8, Math.min(r.right - pw, window.innerWidth - pw - 8));
  let y = r.bottom + 4;
  if (y + ph > window.innerHeight - 8) y = Math.max(8, r.top - ph - 4);
  pop.style.left = x + 'px';
  pop.style.top = y + 'px';
  pop.style.visibility = '';
}

function openPresetMenu() {
  closeCtxMenu();
  $('presetSearch').value = '';
  renderPresetList();
  placePopover($('presetMenu'), $('presetBtn'));
  $('presetBtn').setAttribute('aria-expanded', 'true');
  $('presetSearch').focus();
  const cur = $('presetList').querySelector('.current');
  if (cur) cur.scrollIntoView({ block: 'nearest' });
}

function closePresetMenu() {
  if (!presetOpen()) return;
  $('presetMenu').hidden = true;
  $('presetBtn').setAttribute('aria-expanded', 'false');
}

/** Arrow-key navigation inside a menu made of .menu-item elements. */
function menuKeys(e, root, close) {
  const items = [...root.querySelectorAll('.menu-item:not([aria-disabled="true"])')];
  const i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0])?.focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1])?.focus(); }
  else if (e.key === 'Enter') { e.preventDefault(); (i >= 0 ? items[i] : items[0])?.click(); }
  else if (e.key === 'Escape') { e.preventDefault(); close(); }
}

// ===== src/060-history.js =====
// Undo / redo, autosave and loading a saved design.

function serialize() {
  return JSON.stringify({
    app: 'raquia', version: 1, name: docName, width: W, height: H,
    canvas: canvas.toJSON(PROPS),
  });
}

function scheduleSave() {
  if (restoring) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveHistory, 250);
}

function flushSave() {
  if (saveTimer) { clearTimeout(saveTimer); saveHistory(); }
}

function saveHistory() {
  saveTimer = null;
  if (restoring) return;
  const s = serialize();
  if (s !== history[hIndex]) {
    history = history.slice(0, hIndex + 1);
    history.push(s);
    if (history.length > MAX_HISTORY) history.shift();
    hIndex = history.length - 1;
    autosave(s);
  }
  refreshLayers();
  updateUndoButtons();
}

function resetHistory() {
  clearTimeout(saveTimer);
  saveTimer = null;
  history = [serialize()];
  hIndex = 0;
  autosave(history[0]);
  updateUndoButtons();
}

function autosave(s) {
  if (!settings.autosave) return;
  try {
    localStorage.setItem(STORAGE_KEY, s);
  } catch (e) {
    status('Design too big for autosave – use "Save project" to keep it.', 6000);
  }
}

function updateUndoButtons() {
  $('btnUndo').disabled = hIndex <= 0;
  $('btnRedo').disabled = hIndex >= history.length - 1;
}

/** Loads a serialized design. Returns false if the text is not a valid project. */
function loadState(str, done) {
  let d;
  try { d = JSON.parse(str); } catch (e) { return false; }
  if (!d || !d.canvas) return false;
  restoring = true;
  setDocName(d.name);
  W = d.width || 1080;
  H = d.height || 1080;
  canvas.discardActiveObject();
  setZoom(zoom);
  canvas.loadFromJSON(d.canvas, () => {
    upgradeOldCutouts();
    canvas.renderAll();
    restoring = false;
    syncPageInputs();
    refreshLayers();
    updatePanel();
    updateUndoButtons();
    if (done) done();
  });
  return true;
}

function undo() {
  if (restoring) return;
  flushSave();
  if (hIndex <= 0) return;
  hIndex--;
  loadState(history[hIndex]);
}

function redo() {
  if (restoring) return;
  flushSave();
  if (hIndex >= history.length - 1) return;
  hIndex++;
  loadState(history[hIndex]);
}

// ===== src/070-modes.js =====
// Select / draw mode.

function setMode(m) {
  mode = m;
  canvas.isDrawingMode = m === 'draw';
  if (m === 'draw') {
    canvas.discardActiveObject();
    updateBrush();
  }
  $$('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
  canvas.requestRenderAll();
  updatePanel();
}

function updateBrush() {
  canvas.freeDrawingBrush.color = $('brushColor').value;
  canvas.freeDrawingBrush.width = +$('brushSize').value;
  $('brushSizeOut').textContent = $('brushSize').value;
}

// ===== src/080-elements.js =====
// Creating texts, shapes, lines, curves and images.

function addObject(obj, name) {
  obj.set({ name });
  centerOnPage(obj);
  setMode('select');
  canvas.add(obj);
  canvas.setActiveObject(obj);
  canvas.requestRenderAll();
}

function starPoints(outer, inner, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push({ x: r * Math.cos(a) + outer, y: r * Math.sin(a) + outer });
  }
  return pts;
}

const adders = {
  text() {
    addObject(new fabric.Textbox('Double-click to edit', {
      width: W * 0.6,
      fontSize: Math.round(Math.min(W, H) / 14),
      fontFamily: 'Arial',
      fill: '#1e1e2e',
      textAlign: 'center',
    }), 'Text');
  },
  rect() {
    const s = base();
    addObject(new fabric.Rect({ width: s * 1.3, height: s, fill: '#7c5cff', strokeUniform: true }), 'Rectangle');
  },
  circle() {
    addObject(new fabric.Circle({ radius: base() / 2, fill: '#ff6b9d', strokeUniform: true }), 'Circle');
  },
  triangle() {
    const s = base();
    addObject(new fabric.Triangle({ width: s, height: s * 0.9, fill: '#ffb547', strokeUniform: true }), 'Triangle');
  },
  star() {
    const s = base();
    addObject(new fabric.Polygon(starPoints(s / 2, s / 4.6), {
      fill: '#3ecf8e', strokeUniform: true, strokeLineJoin: 'round',
    }), 'Star');
  },
  hexagon() {
    const s = base() / 2;
    const pts = [...Array(6)].map((_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return { x: s * Math.cos(a) + s, y: s * Math.sin(a) + s };
    });
    addObject(new fabric.Polygon(pts, { fill: '#7b6cf6', strokeUniform: true, strokeLineJoin: 'round' }), 'Hexagon');
  },
  heart() {
    addShapePath('M50 88 C20 66 0 48 0 26 C0 10 12 0 27 0 C38 0 46 6 50 15 C54 6 62 0 73 0 C88 0 100 10 100 26 C100 48 80 66 50 88 Z', '#ff4d6d', 'Heart');
  },
  arrow() {
    addShapePath('M0 22 L62 22 L62 0 L100 32 L62 64 L62 42 L0 42 Z', '#2d8cf0', 'Arrow');
  },
  bubble() {
    addShapePath('M12 0 L88 0 Q100 0 100 12 L100 56 Q100 68 88 68 L42 68 L20 88 L24 68 L12 68 Q0 68 0 56 L0 12 Q0 0 12 0 Z', '#ffffff', 'Speech bubble', '#1e1e2e');
  },
  // lines and curves are editable paths (see 085-lines.js): drag the ends, drag the middle to bend
  line() {
    const s = base();
    addObject(makeLine(0, 0, s * 1.5, 0), 'Line');
  },
  curve() {
    const s = base();
    addObject(makeLine(0, 0, s * 1.6, 0, -s * 0.45), 'Curve');
  },
  paragraph() { addParagraph(); },
  title() { addTitle(); },
  image() { $('imageInput').click(); },
};

/** Adds a shape described by an absolute 100-unit path, scaled to the page. */
function addShapePath(d, fill, name, stroke) {
  const k = (base() * 1.2) / 100;
  const scaled = d.replace(/-?\d+(\.\d+)?/g, (n) => (+n * k).toFixed(2));
  const p = new fabric.Path(scaled, {
    fill, kind: 'shape', strokeUniform: true, strokeLineJoin: 'round',
    stroke: stroke || null, strokeWidth: stroke ? Math.max(2, Math.round(base() / 60)) : 0,
  });
  addObject(p, name);
}

function downscale(url, type) {
  return new Promise((resolve) => {
    if (type === 'image/svg+xml' || type === 'image/gif') { resolve(url); return; }
    const im = new Image();
    im.onload = () => {
      const big = Math.max(im.naturalWidth, im.naturalHeight);
      const max = +settings.maxImage;
      if (!max || big <= max) { resolve(url); return; }
      const k = max / big;
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k);
      c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      resolve(type === 'image/jpeg' ? c.toDataURL('image/jpeg', 0.92) : c.toDataURL('image/png'));
    };
    im.onerror = () => resolve(url);
    im.src = url;
  });
}

async function addImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const url = await downscale(await readFile(file), file.type);
  fabric.Image.fromURL(url, (img) => {
    if (!img || !img.width) { status('Could not open that image.'); return; }
    img.scale(Math.min((W * 0.8) / img.width, (H * 0.8) / img.height, 1));
    const name = (file.name || 'Image').replace(/\.[^.]+$/, '');
    addObject(img, name === 'image' ? 'Pasted image' : name);
  });
}

// ===== src/085-lines.js =====
// Lines and curves: an editable line with two end points and a bend point.

// A line is a fabric.Path with kind 'curve' and its three points in o.curve
// ({ x1, y1, cx, cy, x2, y2 }, in the path's own coordinates). It has three handles:
// drag an end to move it, drag the middle one to bend the line. Ends can have arrows.

const LINE_ENDS = ['none', 'end', 'both', 'start'];
const isCurve = (o) => !!o && o.type === 'path' && o.kind === 'curve';

const curvePath = (c) => [['M', c.x1, c.y1], ['Q', c.cx, c.cy, c.x2, c.y2]];

/** A path point (path coordinates) → screen coordinates of the canvas element. */
function curvePointToScreen(o, x, y) {
  const m = fabric.util.multiplyTransformMatrices((o.canvas || canvas).viewportTransform, o.calcTransformMatrix());
  return fabric.util.transformPoint(new fabric.Point(x - o.pathOffset.x, y - o.pathOffset.y), m);
}

/** A page point → path coordinates. */
function pagePointToCurve(o, x, y) {
  const inv = fabric.util.invertTransform(o.calcTransformMatrix());
  const p = fabric.util.transformPoint(new fabric.Point(x, y), inv);
  return { x: p.x + o.pathOffset.x, y: p.y + o.pathOffset.y };
}

/** Rebuilds the path after its points changed, without moving the parts that did not change. */
function rebuildCurve(o) {
  const m = o.calcTransformMatrix();
  const old = { x: o.pathOffset.x, y: o.pathOffset.y };
  o._setPath(curvePath(o.curve));
  const center = fabric.util.transformPoint(new fabric.Point(o.pathOffset.x - old.x, o.pathOffset.y - old.y), m);
  o.setPositionByOrigin(center, 'center', 'center');
  o.setCoords();
  o.dirty = true;
}

function curveHandle(key, shape) {
  const ix = key === 'p1' ? 'x1' : key === 'p2' ? 'x2' : 'cx';
  const iy = ix.replace('x', 'y');
  return new fabric.Control({
    cursorStyle: shape === 'bend' ? 'move' : 'crosshair',
    actionName: 'modifyLine',
    positionHandler: (dim, finalMatrix, o) => curvePointToScreen(o, o.curve[ix], o.curve[iy]),
    actionHandler: (eventData, transform, x, y) => {
      const o = transform.target;
      const p = pagePointToCurve(o, x, y);
      const c = o.curve;
      // keep a straight line straight while an end moves (the bend point stays in the middle)
      const straight = key !== 'c' && isStraight(o);
      c[ix] = p.x;
      c[iy] = p.y;
      if (straight) { c.cx = (c.x1 + c.x2) / 2; c.cy = (c.y1 + c.y2) / 2; }
      rebuildCurve(o);
      return true;
    },
    render: (ctx, left, top, styleOverride, o) => {
      const size = 11;
      ctx.save();
      if (shape === 'bend') {
        // dashed guides from the ends to the bend point
        const a = o.oCoords.p1, b = o.oCoords.p2;
        if (a && b) {
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(0,0,0,.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(left, top); ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.translate(left, top);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ffd400';
        ctx.strokeStyle = '#1e1e2e';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.strokeRect(-size / 2, -size / 2, size, size);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e1e2e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(left, top, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },
  });
}

const CURVE_CONTROLS = { p1: curveHandle('p1', 'end'), p2: curveHandle('p2', 'end'), c: curveHandle('c', 'bend') };

function isStraight(o) {
  const c = o.curve;
  const mx = (c.x1 + c.x2) / 2, my = (c.y1 + c.y2) / 2;
  return Math.hypot(c.cx - mx, c.cy - my) < 0.5;
}

/** Draws the arrow heads of a line (called while the path is drawn, in its own coordinates). */
function drawLineEnds(o, ctx) {
  const ends = o.lineEnds || 'none';
  if (ends === 'none' || !o.stroke) return;
  const c = o.curve;
  const size = Math.max(10, o.strokeWidth * 3.2);
  const head = (tipX, tipY, fromX, fromY) => {
    let dx = tipX - fromX, dy = tipY - fromY;
    if (Math.hypot(dx, dy) < 0.01) { dx = tipX - (tipX === c.x2 ? c.x1 : c.x2); dy = tipY - (tipY === c.y2 ? c.y1 : c.y2); }
    const a = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(tipX - o.pathOffset.x, tipY - o.pathOffset.y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, size * 0.55);
    ctx.lineTo(-size, -size * 0.55);
    ctx.closePath();
    ctx.setLineDash([]);
    ctx.fillStyle = typeof o.stroke === 'string' ? o.stroke : '#000';
    ctx.fill();
    ctx.restore();
  };
  if (ends === 'end' || ends === 'both') head(c.x2, c.y2, c.cx, c.cy);
  if (ends === 'start' || ends === 'both') head(c.x1, c.y1, c.cx, c.cy);
}

/** Gives a line its handles and arrow heads. Runs for new lines and for lines loaded from a file. */
function setupCurve(o) {
  if (!isCurve(o) || !o.curve) return;
  o.controls = CURVE_CONTROLS;
  o.hasBorders = false;
  o.objectCaching = false; // arrow heads are drawn outside the path's own box
  o.perPixelTargetFind = false;
  o.padding = Math.max(8, o.strokeWidth);
  if (!o._renderLine) {
    o._renderLine = o._render;
    o._render = function (ctx) { this._renderLine(ctx); drawLineEnds(this, ctx); };
  }
}

function makeLine(x1, y1, x2, y2, bend = 0, props = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  // the bend point goes sideways from the middle
  const curve = { x1, y1, x2, y2, cx: mx - ((y2 - y1) / len) * bend, cy: my + ((x2 - x1) / len) * bend };
  const p = new fabric.Path(curvePath(curve), {
    fill: '', kind: 'curve', curve,
    stroke: '#1e1e2e', strokeWidth: Math.max(4, Math.round(base() / 25)),
    strokeLineCap: 'round', strokeLineJoin: 'round', lineEnds: 'none',
    ...props,
  });
  setupCurve(p);
  return p;
}

function makeStraight() {
  const lines = selectedLeaves().filter(isCurve);
  lines.forEach((o) => {
    o.curve.cx = (o.curve.x1 + o.curve.x2) / 2;
    o.curve.cy = (o.curve.y1 + o.curve.y2) / 2;
    rebuildCurve(o);
  });
  if (lines.length) changed();
}

function setLineEnds(v) {
  selectedLeaves().filter(isCurve).forEach((o) => { o.lineEnds = v; o.dirty = true; });
  changed();
}

// ---------- Border style (solid / dashed / dotted), for lines and shape borders ----------
function dashFor(style, w) {
  w = Math.max(1, w || 1);
  if (style === 'dashed') return [w * 3, w * 2];
  if (style === 'dotted') return [0, w * 2];
  return null;
}

function setDashStyle(style) {
  selectedLeaves().forEach((o) => {
    o.dashStyle = style;
    o.set({ strokeDashArray: dashFor(style, o.strokeWidth) });
    if (style === 'dotted') o.set({ strokeLineCap: 'round' });
  });
  changed();
}

/** Dashes are sized from the border width, so they follow when it changes. */
function refreshDashes(objs) {
  objs.forEach((o) => { if (o.dashStyle && o.dashStyle !== 'solid') o.set({ strokeDashArray: dashFor(o.dashStyle, o.strokeWidth) }); });
}

// ===== src/090-editing.js =====
// Changing the selected elements: fill, gradients, borders.

function walk(o, fn) {
  fn(o);
  if (o.type === 'group') o.getObjects().forEach((c) => walk(c, fn));
}

/** Call after changing properties of selected objects. */
function changed() {
  canvas.getActiveObjects().forEach((o) => walk(o, (x) => { x.dirty = true; if (isPattern(x.fill)) fitImageFill(x); }));
  const a = canvas.getActiveObject();
  if (a && a.type === 'activeSelection') a.addWithUpdate();
  if (a) a.setCoords();
  canvas.requestRenderAll();
  scheduleSave();
}

// brush drawings and lines are only a stroke; shapes made of paths (heart, arrow…) can be filled
const strokeOnly = (o) => o.type === 'line' || (o.type === 'path' && o.kind !== 'shape');
const fillable = (o) => o.type !== 'image' && !strokeOnly(o);

// ===== src/100-fill.js =====
// Fill: solid, gradients, color transparency, and reading the fill back into the panel.

const isGradient = (f) => !!f && typeof f === 'object' && Array.isArray(f.colorStops);

const isPattern = (f) => !!f && typeof f === 'object' && !Array.isArray(f.colorStops) && 'source' in f;

function setFill(value) {
  // while some letters of a text are selected, only those change color
  const t = editingSelection();
  if (t && typeof value === 'string') { setText({ fill: value }); return; }
  selectedLeaves().filter(fillable).forEach((o) => setObjectFill(o, value));
  changed();
}

/** '#ff0000' + transparency 0..100 → a color fabric understands (hex when fully solid). */
function withAlpha(hex, transparency) {
  const a = 1 - clamp(transparency, 0, 100) / 100;
  if (a >= 1) return hex;
  return new fabric.Color(hex).setAlpha(Math.round(a * 1000) / 1000).toRgba();
}

function alphaOf(c) {
  if (!c || typeof c !== 'string') return 1;
  try { return new fabric.Color(c).getAlpha(); } catch (e) { return 1; }
}

function makeGradient(type, c1, c2, angle) {
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a) / 2, dy = Math.sin(a) / 2;
  return new fabric.Gradient({
    type,
    gradientUnits: 'percentage',
    coords: type === 'radial'
      ? { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.5 }
      : { x1: 0.5 - dx, y1: 0.5 - dy, x2: 0.5 + dx, y2: 0.5 + dy },
    colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }],
  });
}

/** Applies the fill controls (solid / gradient / radial / image / none) to the selection. */
function applyFillControls() {
  const type = $('fillType').value;
  const t = +$('fillAlpha').value;
  $('fillBlock').className = 'is-' + type;
  $('gradAngleOut').textContent = $('gradAngle').value + '°';
  $('fillAlphaOut').textContent = t + '%';
  if (type === 'image') {
    const targets = selectedLeaves().filter(fillable);
    if (targets.some((o) => !isPattern(o.fill))) {
      if (lastFillImage) setImageFill(lastFillImage);
      else pickFillImage();
    }
    return;
  }
  if (type === 'none') setFill('');
  else if (type === 'solid') setFill(withAlpha($('fill').value, t));
  else {
    selectedLeaves().filter(fillable).forEach((o) => setObjectFill(o, makeGradient(type, withAlpha($('fill').value, t), withAlpha($('fill2').value, t), +$('gradAngle').value)));
    changed();
  }
}

function readFillControls(f, o) {
  let type = 'solid';
  let alpha = 1;
  if (!f) type = 'none';
  else if (isPattern(f)) {
    type = 'image';
    const opt = imageFillOptions(o || {});
    $('fillImgZoom').value = opt.zoom;
    $('fillImgX').value = opt.px;
    $('fillImgY').value = opt.py;
    $('fillImgZoomOut').textContent = opt.zoom + '%';
    $('fillImgXOut').textContent = opt.px;
    $('fillImgYOut').textContent = opt.py;
    if (f.source) lastFillImage = f.source;
  } else if (isGradient(f)) {
    type = f.type === 'radial' ? 'radial' : 'linear';
    const st = f.colorStops;
    $('fill').value = toHex(st[0] && st[0].color, '#7c5cff');
    $('fill2').value = toHex(st[st.length - 1] && st[st.length - 1].color, '#ff6b9d');
    alpha = Math.max(alphaOf(st[0] && st[0].color), alphaOf(st[st.length - 1] && st[st.length - 1].color));
    if (type === 'linear' && f.coords) {
      const deg = Math.round((Math.atan2(f.coords.y2 - f.coords.y1, f.coords.x2 - f.coords.x1) * 180) / Math.PI);
      $('gradAngle').value = (deg + 360) % 360;
    }
  } else {
    $('fill').value = toHex(f, '#7c5cff');
    alpha = alphaOf(f);
  }
  $('fillAlpha').value = Math.round((1 - alpha) * 100);
  $('fillAlphaOut').textContent = $('fillAlpha').value + '%';
  $('fillType').value = type;
  $('fillBlock').className = 'is-' + type;
  $('gradAngleOut').textContent = $('gradAngle').value + '°';
}

// ===== src/110-image-fill.js =====
// A picture inside a shape or inside the letters of a text.

let lastFillImage = null; // last picture used, so switching to "Image" can reuse it

const imageFillOptions = (o) => ({ zoom: 100, px: 50, py: 50, ...(o.fillImg || {}) });

/** Sizes the picture so it covers the element, then applies zoom and position. */
function fitImageFill(o) {
  const p = o.fill;
  if (!isPattern(p) || !p.source) return;
  const iw = p.source.naturalWidth || p.source.width, ih = p.source.naturalHeight || p.source.height;
  if (!iw || !ih || !o.width || !o.height) return;
  const opt = imageFillOptions(o);
  const s = Math.max(o.width / iw, o.height / ih) * (opt.zoom / 100);
  p.repeat = 'no-repeat';
  p.offsetX = 0;
  p.offsetY = 0;
  p.patternTransform = [s, 0, 0, s, (o.width - iw * s) * (opt.px / 100), (o.height - ih * s) * (opt.py / 100)];
  o.dirty = true;
}

function refitImageFills(target) {
  if (!target) return;
  let any = false;
  const list = target.type === 'activeSelection' ? target.getObjects().flatMap(leaves) : leaves(target);
  list.forEach((o) => { if (isPattern(o.fill)) { fitImageFill(o); any = true; } });
  if (any) canvas.requestRenderAll();
}

function setImageFill(img) {
  const targets = selectedLeaves().filter(fillable);
  if (!targets.length) return;
  lastFillImage = img;
  targets.forEach((o) => {
    setObjectFill(o, new fabric.Pattern({ source: img, repeat: 'no-repeat' }));
    o.fillImg = { zoom: 100, px: 50, py: 50 };
    fitImageFill(o);
  });
  changed();
  updatePanel();
}

async function chooseFillImage(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const url = await downscale(await readFile(file), file.type);
  fabric.util.loadImage(url, (img) => {
    if (!img || !img.width) { status('Could not open that image.'); return; }
    setImageFill(img);
    status('Picture placed inside – use Zoom and Move to frame it.');
  });
}

function pickFillImage() {
  $('fillImgInput').value = '';
  $('fillImgInput').click();
}

function applyImageFillControls() {
  const opt = { zoom: +$('fillImgZoom').value, px: +$('fillImgX').value, py: +$('fillImgY').value };
  $('fillImgZoomOut').textContent = opt.zoom + '%';
  $('fillImgXOut').textContent = opt.px;
  $('fillImgYOut').textContent = opt.py;
  selectedLeaves().filter((o) => fillable(o) && isPattern(o.fill)).forEach((o) => {
    o.fillImg = opt;
    fitImageFill(o);
  });
  changed();
}

// ===== src/120-swatches.js =====
// Color swatches: My colors, ready-made palettes, colors in the design, recent colors.

function rememberColor(c) {
  c = toHex(c, '');
  if (!c) return;
  settings.recentColors = [c, ...(settings.recentColors || []).filter((x) => x !== c)].slice(0, 8);
  storeSettings();
}

function saveMyColor(c) {
  c = toHex(c, '');
  if (!c) return;
  const mine = settings.myColors || [];
  if (mine.includes(c)) { status(c + ' is already in My colors.'); return; }
  settings.myColors = [...mine, c].slice(-MAX_MY_COLORS);
  storeSettings();
  renderSwatches();
  status('Saved ' + c + ' in My colors. Right-click a saved color to remove it.');
}

function removeMyColor(c) {
  settings.myColors = (settings.myColors || []).filter((x) => x !== c);
  storeSettings();
  renderSwatches();
  status('Removed ' + c + ' from My colors.');
}

function documentColors() {
  const set = new Set();
  canvas.getObjects().flatMap(leaves).forEach((o) => {
    [o.fill, o.stroke].forEach((c) => {
      if (typeof c === 'string' && c) set.add(toHex(c, ''));
      else if (isGradient(c)) c.colorStops.forEach((st) => set.add(toHex(st.color, '')));
    });
  });
  set.delete('');
  return [...set].slice(0, 12);
}

function renderSwatches() {
  const box = $('swatches');
  box.innerHTML = '';
  const label = (text) => {
    const l = document.createElement('span');
    l.className = 'sw-label';
    l.textContent = text;
    return l;
  };
  const swatch = (c, extraTitle, onRemove) => {
    const sw = document.createElement('span');
    sw.className = 'sw';
    sw.style.background = c;
    sw.title = c + (extraTitle || '');
    sw.tabIndex = 0;
    sw.setAttribute('role', 'button');
    sw.setAttribute('aria-label', 'Use color ' + c);
    sw.onclick = () => useSwatch(c);
    sw.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); useSwatch(c); }
      else if (onRemove && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); onRemove(c); }
    };
    if (onRemove) sw.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); onRemove(c); };
    return sw;
  };
  const add = (text, colors) => {
    if (!colors.length) return;
    box.append(label(text));
    colors.forEach((c) => box.append(swatch(c)));
  };

  // My colors (saved), with a + to save the current fill color
  box.append(label('My colors'));
  (settings.myColors || []).forEach((c) => box.append(swatch(c, ' – right-click to remove', removeMyColor)));
  const plus = document.createElement('button');
  plus.className = 'sw-add';
  plus.textContent = '+';
  plus.title = 'Save the current fill color in My colors';
  plus.setAttribute('aria-label', 'Save the current fill color');
  plus.onclick = () => saveMyColor($('fill').value);
  box.append(plus);

  // ready-made palette, with a menu to switch it
  const head = document.createElement('span');
  head.className = 'sw-head';
  const sel = document.createElement('select');
  sel.className = 'compact';
  sel.setAttribute('aria-label', 'Palette');
  Object.entries(PALETTES).forEach(([id, p]) => sel.add(new Option(p.name, id)));
  const pid = PALETTES[settings.palette] ? settings.palette : 'basic';
  sel.value = pid;
  sel.onchange = () => { settings.palette = sel.value; storeSettings(); renderSwatches(); };
  head.append(label('Palette'), sel);
  box.append(head);
  PALETTES[pid].colors.forEach((c) => box.append(swatch(c)));

  add('In this design', documentColors());
  add('Recent', settings.recentColors || []);
}

function useSwatch(c) {
  $('fill').value = c;
  if ($('fillType').value === 'none' || $('fillType').value === 'image') $('fillType').value = 'solid';
  applyFillControls();
  rememberColor(c);
}

const F = fabric.Image.filters;

// ===== src/130-appearance.js =====
// Border, text properties, shadow, image filters, "Outline only".

/** Text with see-through letters and only an outline. */
function hollowText() {
  const texts = selectedLeaves().filter(isText);
  if (!texts.length) return;
  texts.forEach((o) => {
    const base = typeof o.fill === 'string' && o.fill ? toHex(o.fill) : $('fill').value;
    if (!o.stroke) o.set({ stroke: base, strokeWidth: Math.max(2, Math.round(o.fontSize / 30)) });
    setObjectFill(o, withAlpha(base, 100));
  });
  changed();
  updatePanel();
  status('Letters are see-through now – change the outline in "Border".');
}

function setStrokeColor(value) {
  let width = +$('strokeWidth').value;
  selectedLeaves().forEach((o) => {
    if (!strokeOnly(o) && !o.stroke) {
      width = Math.max(width, 2);
      o.set({ strokeWidth: width });
    }
    o.set('stroke', value);
  });
  $('strokeWidth').value = width;
  $('strokeWidthOut').textContent = width;
  changed();
}

function setStrokeWidth(v) {
  selectedLeaves().forEach((o) => {
    if (strokeOnly(o)) o.set('strokeWidth', Math.max(v, 1));
    else if (v <= 0) o.set({ stroke: null, strokeWidth: 0 });
    else o.set({ stroke: o.stroke || $('stroke').value, strokeWidth: v });
    if (isCurve(o)) o.padding = Math.max(8, o.strokeWidth);
  });
  refreshDashes(selectedLeaves());
  changed();
}

function setShadow(on) {
  const m = Math.min(W, H);
  canvas.getActiveObjects().forEach((o) => o.set('shadow', on ? new fabric.Shadow({
    color: 'rgba(0,0,0,0.35)', blur: Math.round(m / 40),
    offsetX: Math.round(m / 160), offsetY: Math.round(m / 120),
  }) : null));
  changed();
}

function applyImageFilters() {
  const img = canvas.getActiveObject();
  if (!img || img.type !== 'image') return;
  const f = [];
  const b = +$('fBrightness').value, c = +$('fContrast').value;
  const s = +$('fSaturation').value, bl = +$('fBlur').value;
  if (b) f.push(new F.Brightness({ brightness: b / 100 }));
  if (c) f.push(new F.Contrast({ contrast: c / 100 }));
  if (s) f.push(new F.Saturation({ saturation: s / 100 }));
  if (bl) f.push(new F.Blur({ blur: bl / 100 }));
  if ($('fGrayscale').checked) f.push(new F.Grayscale());
  if ($('fSepia').checked) f.push(new F.Sepia());
  if ($('fInvert').checked) f.push(new F.Invert());
  img.filters = f;
  img.applyFilters();
  ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id + 'Out').textContent = $(id).value; });
  canvas.requestRenderAll();
  scheduleSave();
}

function readImageFilters(img) {
  const get = (type) => (img.filters || []).find((x) => x && x.type === type);
  const val = (type, key) => { const x = get(type); return x ? Math.round(x[key] * 100) : 0; };
  $('fBrightness').value = val('Brightness', 'brightness');
  $('fContrast').value = val('Contrast', 'contrast');
  $('fSaturation').value = val('Saturation', 'saturation');
  $('fBlur').value = val('Blur', 'blur');
  $('fGrayscale').checked = !!get('Grayscale');
  $('fSepia').checked = !!get('Sepia');
  $('fInvert').checked = !!get('Invert');
  ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id + 'Out').textContent = $(id).value; });
}

// ===== src/135-rich-text.js =====
// Formatted text for posters: styles for some letters only, text styles (Title, Body…),

//
// While a text is being edited (double-click) and some letters are selected, the Text panel
// and the fill color change only those letters. Otherwise they change the whole text.

// properties fabric can keep per letter
const CHAR_STYLE_KEYS = ['fill', 'fontSize', 'fontFamily', 'fontWeight', 'fontStyle', 'underline', 'linethrough', 'textBackgroundColor'];

/** The text being edited with some letters selected, or null. */
function editingSelection() {
  const a = canvas.getActiveObject();
  return a && isText(a) && a.isEditing && a.selectionStart !== a.selectionEnd ? a : null;
}

/** After a panel button was clicked, put the typing cursor back in the text. */
function keepTyping(t) {
  if (t && t.isEditing && t.hiddenTextarea && document.activeElement && document.activeElement.tagName === 'BUTTON') {
    t.hiddenTextarea.focus();
  }
}

/** Sets text properties on the selected letters (while editing) or on the whole selected texts. */
function setText(props) {
  const charProps = {}, boxProps = {};
  Object.entries(props).forEach(([k, v]) => { (CHAR_STYLE_KEYS.includes(k) ? charProps : boxProps)[k] = v; });
  const t = editingSelection();
  if (t) {
    if (Object.keys(charProps).length) t.setSelectionStyles(charProps);
    if (Object.keys(boxProps).length) t.set(boxProps);
    t.initDimensions();
    t.setCoords();
    keepTyping(t);
  } else {
    selectedLeaves().filter(isText).forEach((o) => {
      // "the whole text" wins over earlier per-letter styles of the same kind
      Object.keys(charProps).forEach((k) => o.removeStyle(k));
      o.set(props);
      o.initDimensions();
      keepTyping(o);
    });
  }
  changed();
  if (t) syncTextPanel();
}

/** Sets the fill of an element; for a text it also clears the per-letter colors. */
function setObjectFill(o, value) {
  if (isText(o)) o.removeStyle('fill');
  o.set('fill', value);
}

/** The style the panel should show: the first selected letter while editing, else the text itself. */
function textPanelStyle(t) {
  const st = {};
  CHAR_STYLE_KEYS.forEach((k) => { st[k] = t[k]; });
  if (t.isEditing) {
    const i = t.selectionStart === t.selectionEnd ? Math.max(0, t.selectionStart - 1) : t.selectionStart;
    Object.assign(st, (t.getSelectionStyles(i, i + 1)[0]) || {});
  }
  return st;
}

/** Updates the Text panel (and the fill color) from the text being edited. */
function syncTextPanel() {
  const t = canvas.getActiveObject();
  if (!t || !isText(t)) return;
  const st = textPanelStyle(t);
  ensureFontOption(st.fontFamily);
  $('fontFamily').value = st.fontFamily;
  if (document.activeElement !== $('fontSize')) $('fontSize').value = Math.round(st.fontSize);
  $('bold').classList.toggle('on', st.fontWeight === 'bold' || +st.fontWeight >= 600);
  $('italic').classList.toggle('on', st.fontStyle === 'italic');
  $('underline').classList.toggle('on', !!st.underline);
  $('strike').classList.toggle('on', !!st.linethrough);
  $('highlight').checked = !!st.textBackgroundColor;
  if (st.textBackgroundColor) $('highlightColor').value = toHex(st.textBackgroundColor, '#fff176');
  $$('[data-align]').forEach((b) => b.classList.toggle('on', b.dataset.align === t.textAlign));
  if (typeof st.fill === 'string') readFillControls(st.fill, t);
  $('textScope').textContent = editingSelection()
    ? 'Changes apply to the selected letters.'
    : t.isEditing ? 'Select some letters to style only those.' : 'Double-click the text and select letters to style only those.';
}

// ---------- Text styles ----------
const TEXT_STYLES = {
  title:    { label: 'Title',    size: 1 / 7,  fontWeight: 'bold',   fontStyle: 'normal', lineHeight: 1.0,  charSpacing: -10 },
  subtitle: { label: 'Subtitle', size: 1 / 14, fontWeight: 'normal', fontStyle: 'normal', lineHeight: 1.1,  charSpacing: 40 },
  heading:  { label: 'Heading',  size: 1 / 18, fontWeight: 'bold',   fontStyle: 'normal', lineHeight: 1.15, charSpacing: 0 },
  body:     { label: 'Body',     size: 1 / 34, fontWeight: 'normal', fontStyle: 'normal', lineHeight: 1.4,  charSpacing: 0 },
  caption:  { label: 'Caption',  size: 1 / 50, fontWeight: 'normal', fontStyle: 'italic', lineHeight: 1.3,  charSpacing: 30 },
};

function textStyleProps(id) {
  const s = TEXT_STYLES[id];
  return {
    fontSize: Math.max(8, Math.round(Math.min(W, H) * s.size)),
    fontWeight: s.fontWeight, fontStyle: s.fontStyle, lineHeight: s.lineHeight, charSpacing: s.charSpacing,
  };
}

function applyTextStyle(id) {
  if (!TEXT_STYLES[id]) return;
  const props = textStyleProps(id);
  selectedLeaves().filter(isText).forEach((o) => {
    ['fontSize', 'fontWeight', 'fontStyle'].forEach((k) => o.removeStyle(k));
    o.set(props);
    o.initDimensions();
  });
  changed();
  updatePanel();
}

const SAMPLE_PARAGRAPH = 'Write your paragraph here. Double-click to edit, then select some words to make them bold, '
  + 'bigger or another color.\nPress Enter for a new paragraph.';

function addParagraph() {
  addObject(new fabric.Textbox(SAMPLE_PARAGRAPH, {
    width: W * 0.7, fontFamily: 'Georgia', fill: '#1e1e2e', textAlign: 'left',
    ...textStyleProps('body'), splitByGrapheme: false,
  }), 'Paragraph');
}

function addTitle() {
  addObject(new fabric.Textbox('YOUR TITLE', {
    width: W * 0.8, fontFamily: 'Arial Black', fill: '#1e1e2e', textAlign: 'center', ...textStyleProps('title'),
  }), 'Title');
}

// ---------- Ranges: the selected letters, or the whole text ----------
function textTargets() {
  const t = editingSelection();
  if (t) return [{ t, s: t.selectionStart, e: t.selectionEnd }];
  return selectedLeaves().filter(isText).map((t) => ({ t, s: 0, e: t.text.length }));
}

function afterTextEdit(t, s, e) {
  t.initDimensions();
  if (t.isEditing) {
    t.selectionStart = s;
    t.selectionEnd = e;
    if (t.hiddenTextarea) t.hiddenTextarea.value = t.text;
    t._updateTextarea && t._updateTextarea();
    keepTyping(t);
  }
  t.setCoords();
}

/** Cycles the case of the letters: UPPER → lower → Title → UPPER… */
function changeCase() {
  const targets = textTargets();
  targets.forEach(({ t, s, e }) => {
    const chars = [...t.text];
    const part = chars.slice(s, e).join('');
    let mode;
    if (part === part.toUpperCase() && part !== part.toLowerCase()) mode = 'lower';
    else if (part === part.toLowerCase()) mode = 'title';
    else mode = 'upper';
    for (let i = s; i < e; i++) {
      const prev = i === 0 ? ' ' : chars[i - 1];
      let c = chars[i];
      const want = mode === 'upper' || (mode === 'title' && /\s/.test(prev)) ? c.toUpperCase() : c.toLowerCase();
      if ([...want].length === 1) chars[i] = want; // keep letters like ß that would change length
    }
    t.set('text', chars.join(''));
    afterTextEdit(t, s, e);
  });
  if (targets.length) changed();
}

/** Adds or removes "• " at the start of the paragraphs (the selected ones while editing). */
function toggleBullets() {
  const BULLET = '• ';
  const targets = textTargets();
  targets.forEach(({ t, s, e }) => {
    const paras = t.text.split('\n');
    let pos = 0;
    const starts = paras.map((p) => { const st = pos; pos += [...p].length + 1; return st; });
    const touched = starts.map((st, i) => i).filter((i) => {
      const end = starts[i] + [...paras[i]].length;
      return end >= s && starts[i] <= Math.max(s, e - 1);
    });
    const all = touched.every((i) => paras[i].startsWith(BULLET));
    let shift = 0;
    for (let n = touched.length - 1; n >= 0; n--) {
      const i = touched[n];
      if (all) { t.removeChars(starts[i], starts[i] + 2); shift -= 2; }
      else if (!paras[i].startsWith(BULLET)) { t.insertChars(BULLET, null, starts[i]); shift += 2; }
    }
    afterTextEdit(t, s, Math.max(s, e + shift));
  });
  if (targets.length) changed();
}

function setHighlight(on) {
  setText({ textBackgroundColor: on ? $('highlightColor').value : '' });
}

function wireRichText() {
  $('strike').onclick = () => {
    const on = !$('strike').classList.contains('on');
    $('strike').classList.toggle('on', on);
    setText({ linethrough: on });
  };
  $('btnCase').onclick = changeCase;
  $('btnBullets').onclick = toggleBullets;
  $('highlight').onchange = () => setHighlight($('highlight').checked);
  $('highlightColor').oninput = () => { $('highlight').checked = true; setHighlight(true); };
  $('textStyle').onchange = () => { applyTextStyle($('textStyle').value); $('textStyle').value = ''; };
  canvas.on('text:selection:changed', syncTextPanel);
  canvas.on('text:editing:entered', syncTextPanel);
  canvas.on('text:editing:exited', () => { updatePanel(); });
  // a whole-panel refresh would steal the typing cursor, so keep the panel's buttons from taking focus
  $('secText').addEventListener('mousedown', (e) => {
    const t = canvas.getActiveObject();
    if (t && t.isEditing && e.target.closest('button')) e.preventDefault();
  });
}

function ensureFontOption(name) {
  if (!name || [...$('fontFamily').options].some((o) => o.value === name)) return;
  const opt = new Option(name, name);
  opt.style.fontFamily = name;
  $('fontFamily').add(opt);
}

async function loadFont(file) {
  const name = file.name.replace(/\.[^.]+$/, '');
  try {
    const face = new FontFace(name, await readFile(file, 'buffer'));
    await face.load();
    document.fonts.add(face);
    ensureFontOption(name);
    $('fontFamily').value = name;
    setText({ fontFamily: name });
    status(`Font "${name}" loaded (load it again next time you open this design).`, 6000);
  } catch (e) {
    status('Could not load that font file.', 5000, 'error');
  }
}

// ===== src/137-system-fonts.js =====
// The fonts installed on this computer: they fill the text font picker and the "App font" setting.
//
// Desktop app: the list comes from Windows (desktop/main.js, through desktop/preload.js).
// Browser: Edge / Chrome can list them too (queryLocalFonts) after the user allows it; it is
// asked the first time the font list is opened. Otherwise the built-in FONTS list is used.

let systemFonts = null;        // array of family names once known
let systemFontsAsked = false;  // the browser permission was asked already

async function readSystemFonts() {
  try {
    if (window.raquiaDesktop && window.raquiaDesktop.listFonts) {
      const names = await window.raquiaDesktop.listFonts();
      if (Array.isArray(names) && names.length) return names;
    }
    if (window.queryLocalFonts) {
      const faces = await window.queryLocalFonts();
      const names = [...new Set(faces.map((f) => f.family))];
      if (names.length) return names.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }
  } catch (e) { /* permission refused or not supported */ }
  return null;
}

// Loads the list once; later calls get the same answer.
async function loadSystemFonts() {
  if (systemFonts) return systemFonts;
  systemFontsAsked = true;
  const names = await readSystemFonts();
  if (names) {
    systemFonts = names;
    fillFontPicker();
    fillAppFontPicker();
  }
  return systemFonts;
}

const fontList = () => systemFonts || FONTS;

function fontOption(name) {
  const opt = new Option(name, name);
  opt.style.fontFamily = `"${name}"`;
  return opt;
}

// Rebuilds the text font picker, keeping fonts that were loaded from a file or used in the design.
function fillFontPicker() {
  const sel = $('fontFamily');
  const current = sel.value;
  const extra = [...sel.options].map((o) => o.value).filter((n) => n && !fontList().includes(n));
  sel.innerHTML = '';
  [...fontList(), ...extra].forEach((n) => sel.add(fontOption(n)));
  if (current) { ensureFontOption(current); sel.value = current; }
}

function fillAppFontPicker() {
  const sel = $('setAppFont');
  const current = sel.value || settings.appFont || '';
  sel.innerHTML = '';
  sel.add(new Option('Theme default', ''));
  const names = [...fontList()];
  if (current && !names.includes(current)) names.unshift(current);
  names.forEach((n) => sel.add(fontOption(n)));
  sel.value = current;
  $('setAppFontNote').textContent = systemFonts
    ? `${systemFonts.length} fonts installed on this computer. It changes right away.`
    : 'Only common fonts are listed: this browser does not share the installed fonts list.';
}

// The font used by the whole interface (not the design). '' = the theme's own fonts.
function applyAppFont(name) {
  let tag = $('appFontStyle');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'appFontStyle';
    document.head.appendChild(tag);
  }
  const safe = String(name || '').replace(/["\\<>]/g, '');
  tag.textContent = safe
    ? `body, body *:not(.keep-font):not(#fontFamily option):not(#setAppFont option) { font-family: "${safe}", sans-serif !important; }`
    : '';
}

function wireSystemFonts() {
  fillFontPicker();
  fillAppFontPicker();
  if (window.raquiaDesktop) loadSystemFonts();
  // in a browser the permission can only be asked when the user clicks
  const askOnClick = () => { if (!systemFonts && !systemFontsAsked) loadSystemFonts(); };
  $('fontFamily').addEventListener('mousedown', askOnClick);
  $('setAppFont').addEventListener('mousedown', askOnClick);
  $('setAppFont').onchange = () => applyAppFont($('setAppFont').value);
}

// ===== src/140-commands.js =====
// Editing commands: align, arrange, delete, copy / paste, group, flip, lock, select all.

function alignOnPage(dir) {
  const a = canvas.getActiveObject();
  if (!a) return;
  const r = a.getBoundingRect(true, true);
  let dx = 0, dy = 0;
  if (dir === 'left') dx = -r.left;
  if (dir === 'right') dx = W - (r.left + r.width);
  if (dir === 'centerH') dx = W / 2 - (r.left + r.width / 2);
  if (dir === 'top') dy = -r.top;
  if (dir === 'bottom') dy = H - (r.top + r.height);
  if (dir === 'centerV') dy = H / 2 - (r.top + r.height / 2);
  a.set({ left: a.left + dx, top: a.top + dy });
  a.setCoords();
  canvas.requestRenderAll();
  canvas.fire('object:modified', { target: a });
}

function arrange(fn) {
  const a = canvas.getActiveObject();
  if (!a) return;
  canvas[fn](a);
  canvas.requestRenderAll();
  refreshLayers();
  scheduleSave();
}

function removeSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach((o) => canvas.remove(o));
  canvas.requestRenderAll();
}

function placeClone(c, offset = 20) {
  canvas.discardActiveObject();
  c.set({ left: c.left + offset, top: c.top + offset, evented: true, selectable: true, locked: false });
  // a copy of a layer is a new layer: texts blending with the original keep blending with the original
  const copies = c.type === 'activeSelection' ? c.getObjects() : [c];
  copies.forEach((o) => { if (o.uid) o.uid = newUid(); });
  if (c.type === 'activeSelection') {
    c.canvas = canvas;
    c.forEachObject((o) => canvas.add(o));
    c.setCoords();
  } else {
    canvas.add(c);
  }
  canvas.setActiveObject(c);
  canvas.requestRenderAll();
}

function copy() {
  const a = canvas.getActiveObject();
  if (a) a.clone((c) => { clipboard = c; status('Copied'); }, PROPS);
}

function paste() {
  if (!clipboard) return;
  clipboard.clone((c) => placeClone(c), PROPS);
  clipboard.set({ left: clipboard.left + 20, top: clipboard.top + 20 });
}

function duplicate() {
  const a = canvas.getActiveObject();
  if (a) a.clone((c) => placeClone(c), PROPS);
}

function group() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== 'activeSelection') return;
  const g = a.toGroup();
  g.set({ name: 'Group' });
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
}

function ungroup() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== 'group') return;
  a.toActiveSelection();
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
}

function flip(axis) {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.set(axis, !a[axis]);
  changed();
}

function selectAll() {
  const objs = canvas.getObjects().filter((o) => o.selectable && o.visible);
  if (!objs.length) return;
  setMode('select');
  canvas.discardActiveObject();
  canvas.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas }));
  canvas.requestRenderAll();
}

function cut() {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.clone((c) => { clipboard = c; removeSelected(); status('Cut – paste it with Ctrl+V'); }, PROPS);
}

function lockSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach((o) => { o.locked = true; o.set({ selectable: false, evented: false }); });
  canvas.requestRenderAll();
  refreshLayers();
  scheduleSave();
  status(objs.length > 1 ? `${objs.length} elements locked – unlock them in Layers` : 'Locked – unlock it in Layers', 4000, 'ok');
}

function imageToPage(cover) {
  const img = canvas.getActiveObject();
  if (!img || img.type !== 'image') return;
  img.set({ angle: 0 });
  img.scale(cover ? Math.max(W / img.width, H / img.height) : Math.min(W / img.width, H / img.height));
  centerOnPage(img);
  if (cover) canvas.sendToBack(img);
  changed();
  refreshLayers();
  updateGeometry();
}

function nudge(dx, dy) {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.set({ left: a.left + dx, top: a.top + dy });
  a.setCoords();
  canvas.requestRenderAll();
  scheduleSave();
}

// ===== src/150-blend-with-back.js =====
// "Blend with back": an element shows what is behind the layer under it.

// The element ("cutter", o.blendBack = uid of the layer it cuts) and the layer stay separate,
// so both can still be moved and edited. When the layer is drawn, it is drawn on a scratch
// canvas first, every cutter erases its shape from it, then the result goes on the page.
// The cutter itself is then drawn normally with its own color: 100% transparent letters are a
// clean window, 50% shows half of what is behind, tinted with the letter color.
const newUid = () => 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let scratch = null;

function cuttersFor(o) {
  if (!o.uid || !o.canvas || o.group) return [];
  return o.canvas.getObjects().filter((c) => c !== o && c.blendBack === o.uid && c.visible !== false);
}

const origRender = fabric.Object.prototype.render;
fabric.Object.prototype.render = function (ctx) {
  const cutters = cuttersFor(this);
  if (!cutters.length || !ctx.getTransform) return origRender.call(this, ctx);
  const w = ctx.canvas.width, h = ctx.canvas.height;
  if (!scratch) scratch = document.createElement('canvas');
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  const sc = scratch.getContext('2d');
  sc.setTransform(1, 0, 0, 1, 0, 0);
  sc.clearRect(0, 0, w, h);
  sc.setTransform(ctx.getTransform());
  const gco = this.globalCompositeOperation;
  this.globalCompositeOperation = 'source-over';
  origRender.call(this, sc);
  this.globalCompositeOperation = gco;
  cutters.forEach((c) => {
    const keep = { fill: c.fill, gco: c.globalCompositeOperation, caching: c.objectCaching, opacity: c.opacity, shadow: c.shadow };
    c.objectCaching = false;
    c.fill = c.fill ? '#000000' : c.fill;
    c.globalCompositeOperation = 'destination-out';
    c.opacity = 1;
    c.shadow = null;
    origRender.call(c, sc);
    c.fill = keep.fill;
    c.globalCompositeOperation = keep.gco;
    c.objectCaching = keep.caching;
    c.opacity = keep.opacity;
    c.shadow = keep.shadow;
  });
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = gco || 'source-over';
  ctx.drawImage(scratch, 0, 0);
  ctx.restore();
};

const blendTarget = (o) => (o && o.blendBack && o.canvas ? o.canvas.getObjects().find((x) => x.uid === o.blendBack) : null);
const isBlending = (o) => !!blendTarget(o);

/** How see-through the fill of `o` is, 0..1 (gradients: the most solid end). */
function fillTransparency(o) {
  const f = o.fill;
  if (!f) return 1;
  if (isGradient(f)) return 1 - Math.max(...f.colorStops.map((st) => alphaOf(st.color)));
  if (typeof f === 'string') return 1 - alphaOf(f);
  return 0;
}

/** Makes the fill of `o` fully see-through, keeping its color (so the letters become a clean window). */
function makeFillClear(o) {
  if (typeof o.fill === 'string' && o.fill) setObjectFill(o, withAlpha(toHex(o.fill), 100));
  else if (isGradient(o.fill)) o.fill.colorStops.forEach((st) => { st.color = withAlpha(toHex(st.color), 100); });
}

const canBlendBack = (a) => !!a && a.type !== 'activeSelection' && !a.group;

/** The nearest visible layer under `a` that it overlaps. */
function layerBelow(a) {
  const objs = canvas.getObjects();
  for (let i = objs.indexOf(a) - 1; i >= 0; i--) {
    const o = objs[i];
    if (o.visible === false) continue;
    if (a.intersectsWithObject(o) || a.isContainedWithinObject(o) || o.isContainedWithinObject(a)) return o;
  }
  return null;
}

function blendBackOn() {
  const a = canvas.getActiveObject();
  if (!canBlendBack(a)) return false;
  const below = layerBelow(a);
  if (!below) {
    status('Put this element on top of another layer first (it has to overlap it).', 5000, 'error');
    return false;
  }
  // a solid element would just cover its own window: make it see-through, and remember the color for "off"
  if (fillTransparency(a) === 0 && !isPattern(a.fill)) {
    a.solidFill = isGradient(a.fill) ? a.fill.toObject() : a.fill;
    makeFillClear(a);
  }
  if (!below.uid) below.uid = newUid();
  a.blendBack = below.uid;
  a.dirty = true;
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
  status('Blend with back is on – you can still move the text. "Color transparency" sets how much shows through.', 5000, 'ok');
  return true;
}

function blendBackOff(a) {
  a = a || canvas.getActiveObject();
  if (!a || !a.blendBack) return;
  delete a.blendBack;
  // letters that were made see-through only for the effect get their solid color back
  if (a.solidFill && fillTransparency(a) === 1) {
    a.set('fill', typeof a.solidFill === 'string' ? a.solidFill : new fabric.Gradient(a.solidFill));
  }
  delete a.solidFill;
  a.dirty = true;
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
  status('Blend with back is off.');
}

function toggleBlendBack(on) {
  const a = canvas.getActiveObject();
  if (on) blendBackOn();
  else blendBackOff(a);
  updatePanel();
}

/** Designs saved with the first version of the effect kept it as a group: take it apart. */
function upgradeOldCutouts() {
  canvas.getObjects().filter((g) => g.type === 'group' && g.knockout).forEach((g) => {
    const index = canvas.getObjects().indexOf(g);
    const kids = g.getObjects();
    g._restoreObjectsState();
    canvas.remove(g);
    const base = kids.find((k) => !k.knockoutCutter);
    if (base && !base.uid) base.uid = newUid();
    kids.forEach((k, i) => {
      if (k.knockoutCutter) {
        k.set({ globalCompositeOperation: k.cutterBlend || 'source-over' });
        delete k.knockoutCutter;
        delete k.cutterBlend;
        if (base) k.blendBack = base.uid;
      }
      k.setCoords();
      canvas.insertAt(k, index + i);
    });
  });
}

// ===== src/160-geometry.js =====
// The X / Y / W / H / angle fields.

function updateGeometry() {
  const a = canvas.getActiveObject();
  if (!a) return;
  const r = a.getBoundingRect(true, true);
  const put = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  put('geoX', Math.round(r.left));
  put('geoY', Math.round(r.top));
  put('geoW', Math.round(a.getScaledWidth()));
  put('geoH', Math.round(a.getScaledHeight()));
  put('geoAngle', Math.round(a.angle || 0));
}

function applyGeometry(field) {
  const a = canvas.getActiveObject();
  if (!a) return;
  const v = +$(field).value;
  if ($(field).value === '' || !Number.isFinite(v)) { updateGeometry(); return; }
  const r = a.getBoundingRect(true, true);
  const lock = $('geoLock').checked;
  if (field === 'geoX') a.set('left', a.left + (v - r.left));
  if (field === 'geoY') a.set('top', a.top + (v - r.top));
  if ((field === 'geoW' || field === 'geoH') && v >= 1) {
    const center = a.getCenterPoint();
    // a border with strokeUniform keeps its width while scaling, so leave it out of the ratio
    const sw = a.strokeUniform && a.stroke ? a.strokeWidth || 0 : 0;
    const cur = (field === 'geoW' ? a.getScaledWidth() : a.getScaledHeight()) - sw;
    const k = Math.max(v - sw, 0.5) / Math.max(cur, 0.5);
    if (field === 'geoW' || lock) a.scaleX *= k;
    if (field === 'geoH' || lock) a.scaleY *= k;
    a.setPositionByOrigin(center, 'center', 'center');
  }
  if (field === 'geoAngle') a.rotate(((v % 360) + 360) % 360);
  a.setCoords();
  canvas.requestRenderAll();
  canvas.fire('object:modified', { target: a });
  updateGeometry();
}

// ===== src/170-guides.js =====
// Smart guides, snapping and the grid.

let guides = [];

function snapMoving(e) {
  const t = e.target;
  guides = [];
  if (!settings.snap || (e.e && e.e.altKey)) return;
  t.setCoords();
  const r = t.getBoundingRect(true, true);
  const th = 6 / zoom;
  const inSel = (o) => t.type === 'activeSelection' && t.contains(o);
  const xs = [0, W / 2, W], ys = [0, H / 2, H];
  canvas.getObjects().forEach((o) => {
    if (o === t || o.visible === false || inSel(o)) return;
    const b = o.getBoundingRect(true, true);
    xs.push(b.left, b.left + b.width / 2, b.left + b.width);
    ys.push(b.top, b.top + b.height / 2, b.top + b.height);
  });
  const best = (edges, lines) => {
    let hit = null;
    edges.forEach((ed) => {
      const cands = lines.map((l) => ({ l, guide: true }));
      if (settings.grid) cands.push({ l: Math.round(ed / settings.gridSize) * settings.gridSize, guide: false });
      cands.forEach(({ l, guide }) => {
        const d = l - ed;
        if (Math.abs(d) <= th && (!hit || Math.abs(d) < Math.abs(hit.d))) hit = { d, l, guide };
      });
    });
    return hit;
  };
  const hx = best([r.left, r.left + r.width / 2, r.left + r.width], xs);
  const hy = best([r.top, r.top + r.height / 2, r.top + r.height], ys);
  if (hx) { t.set('left', t.left + hx.d); if (hx.guide) guides.push({ x: hx.l }); }
  if (hy) { t.set('top', t.top + hy.d); if (hy.guide) guides.push({ y: hy.l }); }
  if (hx || hy) t.setCoords();
}

function drawOverlay(e) {
  const ctx = e.ctx;
  if (ctx !== canvas.contextContainer) return; // never draw guides into exports
  if (!settings.grid && !guides.length) return;
  const v = canvas.viewportTransform;
  ctx.save();
  ctx.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
  if (settings.grid) {
    const gs = Math.max(2, +settings.gridSize || 20);
    ctx.lineWidth = 1 / zoom;
    for (let x = gs, i = 1; x < W; x += gs, i++) {
      ctx.strokeStyle = i % 5 ? 'rgba(80,120,255,.16)' : 'rgba(80,120,255,.34)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = gs, i = 1; y < H; y += gs, i++) {
      ctx.strokeStyle = i % 5 ? 'rgba(80,120,255,.16)' : 'rgba(80,120,255,.34)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }
  if (guides.length) {
    ctx.strokeStyle = '#ff2bd6';
    ctx.lineWidth = 1.2 / zoom;
    ctx.setLineDash([5 / zoom, 3 / zoom]);
    guides.forEach((gd) => {
      ctx.beginPath();
      if (gd.x !== undefined) { ctx.moveTo(gd.x, 0); ctx.lineTo(gd.x, H); }
      else { ctx.moveTo(0, gd.y); ctx.lineTo(W, gd.y); }
      ctx.stroke();
    });
  }
  ctx.restore();
}

function syncViewToggles() {
  $('btnGrid').classList.toggle('on', !!settings.grid);
  $('btnGrid').setAttribute('aria-pressed', !!settings.grid);
  $('btnSnap').classList.toggle('on', !!settings.snap);
  $('btnSnap').setAttribute('aria-pressed', !!settings.snap);
}

function toggleGrid() {
  settings.grid = !settings.grid;
  storeSettings();
  syncViewToggles();
  canvas.requestRenderAll();
  status(settings.grid ? `Grid on (${settings.gridSize} px)` : 'Grid off');
}

function toggleSnap() {
  settings.snap = !settings.snap;
  storeSettings();
  syncViewToggles();
  status(settings.snap ? 'Smart guides on – hold Alt to move freely' : 'Smart guides off');
}

// ===== src/180-context-menu.js =====
// The right-click menu.

const ctxOpen = () => !$('ctxMenu').hidden;

function openCtxMenu(x, y) {
  closePresetMenu();
  const objs = canvas.getActiveObjects();
  const a = canvas.getActiveObject();
  const items = objs.length ? [
    ['Cut', 'Ctrl+X', cut], ['Copy', 'Ctrl+C', copy], ['Paste', 'Ctrl+V', paste, !clipboard], ['Duplicate', 'Ctrl+D', duplicate],
    '-',
    ['Bring to front', 'Ctrl+Shift+]', () => arrange('bringToFront')], ['Bring forward', 'Ctrl+]', () => arrange('bringForward')],
    ['Send backward', 'Ctrl+[', () => arrange('sendBackwards')], ['Send to back', 'Ctrl+Shift+[', () => arrange('sendToBack')],
    '-',
    a.type === 'activeSelection' ? ['Group', 'Ctrl+G', group] : null,
    a.type === 'group' ? ['Ungroup', 'Ctrl+Shift+G', ungroup] : null,
    canBlendBack(a) && !isBlending(a) ? ['Blend with back: turn on', '', () => toggleBlendBack(true)] : null,
    isBlending(a) ? ['Blend with back: turn off', '', () => toggleBlendBack(false)] : null,
    ['Center on page', '', () => { alignOnPage('centerH'); alignOnPage('centerV'); }],
    ['Flip horizontally', 'Shift+H', () => flip('flipX')], ['Flip vertically', 'Shift+V', () => flip('flipY')],
    a.type === 'image' ? ['Set as background', '', () => imageToPage(true)] : null,
    a.type !== 'activeSelection' ? ['Lock', 'Ctrl+Shift+L', lockSelected] : null,
    '-',
    ['Delete', 'Del', removeSelected, false, 'danger'],
  ] : [
    ['Paste', 'Ctrl+V', paste, !clipboard], ['Select all', 'Ctrl+A', selectAll, !canvas.getObjects().length],
    '-',
    ['Add title', '', adders.title], ['Add text', 'T', adders.text], ['Add paragraph', 'P', adders.paragraph],
    ['Add line', 'L', adders.line], ['Add curve', 'C', adders.curve], ['Add image…', 'I', adders.image],
    '-',
    [settings.grid ? 'Hide grid' : 'Show grid', "Ctrl+'", toggleGrid],
    [settings.snap ? 'Turn smart guides off' : 'Turn smart guides on', '', toggleSnap],
    ['Fit to screen', 'Ctrl+0', fit],
    '-',
    ['Export…', 'Ctrl+E', openExport],
  ];
  const m = $('ctxMenu');
  m.innerHTML = '';
  items.filter(Boolean).forEach((it) => {
    if (it === '-') {
      if (m.lastChild && !m.lastChild.classList.contains('menu-sep')) m.insertAdjacentHTML('beforeend', '<div class="menu-sep" role="separator"></div>');
      return;
    }
    const [label, keys, fn, disabled, cls] = it;
    const el = document.createElement('div');
    el.className = 'menu-item' + (cls ? ' ' + cls : '');
    el.setAttribute('role', 'menuitem');
    el.tabIndex = -1;
    if (disabled) el.setAttribute('aria-disabled', 'true');
    el.innerHTML = '<span></span><kbd></kbd>';
    el.children[0].textContent = label;
    el.children[1].textContent = keys;
    el.onclick = () => { closeCtxMenu(); fn(); };
    m.append(el);
  });
  if (m.lastChild && m.lastChild.classList.contains('menu-sep')) m.lastChild.remove();
  m.style.visibility = 'hidden';
  m.hidden = false;
  const mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.max(4, Math.min(x, window.innerWidth - mw - 4)) + 'px';
  m.style.top = Math.max(4, Math.min(y, window.innerHeight - mh - 4)) + 'px';
  m.style.visibility = '';
  m.tabIndex = -1;
  m.focus();
}

function closeCtxMenu() { $('ctxMenu').hidden = true; }

// ===== src/190-collapsible.js =====
// Folding the panel sections (click a section title).

function wireCollapsibles() {
  $$('.panel fieldset > legend').forEach((lg) => {
    const fs = lg.parentElement;
    const key = lg.textContent.trim();
    fs.classList.toggle('collapsed', (settings.collapsed || []).includes(key));
    lg.tabIndex = 0;
    lg.title = 'Click to fold / unfold';
    const toggle = () => {
      fs.classList.toggle('collapsed');
      const set = new Set(settings.collapsed || []);
      if (fs.classList.contains('collapsed')) set.add(key); else set.delete(key);
      settings.collapsed = [...set];
      storeSettings();
    };
    lg.onclick = toggle;
    lg.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  });
}

// ===== src/200-panel.js =====
// Filling the right panel from the selection.

function updatePanel() {
  const objs = canvas.getActiveObjects();
  const has = objs.length > 0;
  show('secPage', !has && mode !== 'draw');
  show('secBrush', mode === 'draw');
  show('secObject', has);

  if (!has) {
    $('panelTitle').textContent = mode === 'draw' ? 'Brush' : 'Page';
    syncPageInputs();
    return;
  }
  updateGeometry();

  const first = objs[0];
  const ls = objs.flatMap(leaves);
  $('panelTitle').textContent = objs.length > 1
    ? objs.length + ' elements'
    : first.name || TYPE_NAMES[first.type] || 'Element';

  const canFill = ls.filter(fillable);
  showEl('fillBlock', canFill.length);
  if (canFill.length) {
    const ft = canFill[0];
    // while letters of a text are selected, show their color
    readFillControls(isText(ft) && ft.isEditing && typeof textPanelStyle(ft).fill === 'string' ? textPanelStyle(ft).fill : ft.fill, ft);
    renderSwatches();
  }
  $('blend').value = first.globalCompositeOperation || 'source-over';

  const stroked = ls.find((o) => o.stroke);
  $('stroke').value = toHex(stroked && stroked.stroke, '#1e1e2e');
  $('strokeWidth').value = stroked ? Math.round(stroked.strokeWidth) : 0;
  $('strokeWidthOut').textContent = $('strokeWidth').value;
  $('dashStyle').value = (stroked && stroked.dashStyle) || 'solid';

  const line = ls.find(isCurve);
  showEl('secLine', line);
  if (line) $('lineEnds').value = line.lineEnds || 'none';

  const rect = ls.find((o) => o.type === 'rect');
  showEl('rowRadius', rect);
  if (rect) {
    $('radius').max = Math.round(Math.min(rect.width, rect.height) / 2);
    $('radius').value = rect.rx || 0;
    $('radiusOut').textContent = Math.round(rect.rx || 0);
  }

  $('opacity').value = Math.round((first.opacity ?? 1) * 100);
  $('opacityOut').textContent = $('opacity').value;
  $('shadow').checked = !!first.shadow;

  const t = ls.find(isText);
  showEl('secText', t);
  if (t) {
    ensureFontOption(t.fontFamily);
    $('fontFamily').value = t.fontFamily;
    $('fontSize').value = Math.round(t.fontSize);
    $('lineHeight').value = t.lineHeight;
    $('charSpacing').value = t.charSpacing || 0;
    $('charSpacingOut').textContent = $('charSpacing').value;
    $('bold').classList.toggle('on', t.fontWeight === 'bold' || +t.fontWeight >= 600);
    $('italic').classList.toggle('on', t.fontStyle === 'italic');
    $('underline').classList.toggle('on', !!t.underline);
    $$('[data-align]').forEach((b) => b.classList.toggle('on', b.dataset.align === t.textAlign));
    $('strike').classList.toggle('on', !!t.linethrough);
    $('highlight').checked = !!t.textBackgroundColor;
    $('textScope').textContent = 'Double-click a text and select letters to style only those.';
    if (objs.length === 1 && isText(first)) syncTextPanel();
  }

  const isImg = objs.length === 1 && first.type === 'image';
  showEl('secImage', isImg);
  if (isImg) readImageFilters(first);

  showEl('btnGroup', first.type === 'activeSelection');
  showEl('btnUngroup', objs.length === 1 && first.type === 'group');
  showEl('secCutout', objs.length === 1 && canBlendBack(first));
  $('blendBack').checked = isBlending(first);
  $('cutoutNote').textContent = isBlending(first)
    ? 'On: the letters show what is behind "' + (blendTarget(first).name || 'the layer below') + '". Move or edit the text freely; "Color transparency" sets how much shows through.'
    : 'Turn on to make the letters show what is behind the layer under them. Nothing moves.';
  showEl('btnLock', first.type !== 'activeSelection');
}

// ===== src/210-layers.js =====
// The layers list.

const ICON = {
  eye: '<svg viewBox="0 0 16 16"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z" fill="#fff" stroke="#000" shape-rendering="geometricPrecision"/><circle cx="8" cy="8" r="2.2" fill="#000080" stroke="none"/></svg>',
  eyeOff: '<svg viewBox="0 0 16 16"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z" fill="#c0c0c0" stroke="#808080" shape-rendering="geometricPrecision"/><path d="M2 14L14 2" stroke="#cc0000" stroke-width="1.6" shape-rendering="geometricPrecision"/></svg>',
  lock: '<svg viewBox="0 0 16 16"><path d="M5.5 7.5v-2a2.5 2.5 0 015 0v2" stroke="#000" fill="none" shape-rendering="geometricPrecision"/><rect x="3.5" y="7.5" width="9" height="7" fill="#ffd700" stroke="#000"/></svg>',
  unlock: '<svg viewBox="0 0 16 16"><path d="M10.5 7.5v-2a2.5 2.5 0 015 0v1" stroke="#808080" fill="none" shape-rendering="geometricPrecision"/><rect x="2.5" y="7.5" width="9" height="7" fill="#fff" stroke="#808080"/></svg>',
};

function refreshLayers() {
  const list = $('layers');
  list.innerHTML = '';
  const objs = canvas.getObjects();
  const active = canvas.getActiveObjects();
  if (!objs.length) {
    list.innerHTML = '<li class="empty">No elements yet</li>';
    return;
  }
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    const li = document.createElement('li');
    li.className = [
      active.includes(o) ? 'selected' : '',
      o.visible === false ? 'hidden' : '',
      o.locked ? 'locked' : '',
    ].join(' ');

    const eye = document.createElement('button');
    eye.innerHTML = o.visible === false ? ICON.eyeOff : ICON.eye;
    eye.title = o.visible === false ? 'Show' : 'Hide';
    eye.onclick = (e) => {
      e.stopPropagation();
      o.visible = o.visible === false;
      if (!o.visible && active.includes(o)) canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers();
      scheduleSave();
    };

    const lock = document.createElement('button');
    lock.innerHTML = o.locked ? ICON.lock : ICON.unlock;
    lock.title = o.locked ? 'Unlock' : 'Lock';
    lock.onclick = (e) => {
      e.stopPropagation();
      o.locked = !o.locked;
      o.set({ selectable: !o.locked, evented: !o.locked });
      if (o.locked && active.includes(o)) canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers();
      scheduleSave();
    };

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = o.name || TYPE_NAMES[o.type] || o.type;
    name.title = 'Double-click to rename';
    name.ondblclick = (e) => {
      e.stopPropagation();
      const v = prompt('Layer name', name.textContent);
      if (v && v.trim()) { o.name = v.trim(); refreshLayers(); updatePanel(); scheduleSave(); }
    };

    const type = document.createElement('span');
    type.className = 'type';
    type.textContent = TYPE_NAMES[o.type] || '';

    li.onclick = () => {
      if (o.locked || o.visible === false) return;
      setMode('select');
      canvas.setActiveObject(o);
      canvas.requestRenderAll();
    };

    li.append(eye, lock, name, type);
    list.append(li);
  }
}

// ===== src/220-files.js =====
// New design, saving and opening project files (.raquia.json).

/** "New" goes straight to the "what do you want to create?" screen (nothing is cleared until a size is picked). */
function newDesign() {
  openLauncher('create', true);
}

function blankDesign(w, h, label) {
  canvas.clear();
  canvas.backgroundColor = '#ffffff';
  canvas.renderAll();
  setDocName('Untitled');
  resizePage(w, h);
  resetHistory();
  setMode('select');
  refreshLayers();
  updatePanel();
  status(`New ${label || 'design'} – ${W} × ${H} px`);
}

const safeFileName = () => docName.replace(/[\\/:*?"<>|]+/g, '_');

function saveProject() {
  flushSave();
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  download(new Blob([serialize()], { type: 'application/json' }), safeFileName() + '.raquia.json');
  status('Project saved to your Downloads folder.', 3500, 'ok');
}

async function openProjectFile(file) {
  const text = await readFile(file, 'text');
  const ok = loadState(text, () => {
    setDocName(file.name.replace(/(\.raquia|\.studio)?\.json$/i, ''));
    if (launcherOpen()) closeLauncher();
    resetHistory();
    fit();
    status('Opened ' + file.name, 3500, 'ok');
  });
  if (!ok) status('That file is not a RaqUIa project.', 5000, 'error');
}

// ===== src/230-launcher.js =====
// The welcome message and the "what do you want to create?" screen.

const launcherOpen = () => !$('launcher').hidden;
let launcherCancellable = false;

function renderCreateGroups() {
  const root = $('createGroups');
  root.innerHTML = '';
  const groups = [...new Set(PRESETS.map((p) => p.group))];
  groups.forEach((name) => {
    const sec = document.createElement('section');
    sec.className = 'create-group';
    const h = document.createElement('h2');
    h.textContent = name;
    const grid = document.createElement('div');
    grid.className = 'create-grid';
    PRESETS.filter((p) => p.group === name).forEach((p) => {
      const card = document.createElement('button');
      card.className = 'create-card';
      // little page preview with the real proportions
      const k = 54 / Math.max(p.w, p.h);
      card.innerHTML = `<span class="create-thumb"><i style="width:${Math.round(p.w * k)}px;height:${Math.round(p.h * k)}px"></i>${PRESET_ICON[p.icon]}</span>`
        + `<b></b><small>${p.w} × ${p.h}${p.note ? ' · ' + p.note : ''}</small>`;
      card.querySelector('b').textContent = p.name;
      card.onclick = () => { currentPreset = p.id; closeLauncher(); blankDesign(p.w, p.h, p.name); };
      grid.append(card);
    });
    sec.append(h, grid);
    root.append(sec);
  });
}

function openLauncher(step, cancellable) {
  launcherCancellable = !!cancellable;
  closePresetMenu();
  closeCtxMenu();
  $('launcherClose').hidden = !launcherCancellable;
  $('launchContinue').hidden = launcherCancellable || !canvas.getObjects().length;
  $('launchContinueInfo').textContent = `${docName} · ${W} × ${H} px`;
  $('launcher').dataset.step = step;
  $('launcher').hidden = false;
  requestAnimationFrame(() => (step === 'welcome' ? $('welcomeOk') : $('createGroups').querySelector('.create-card'))?.focus());
}

function closeLauncher() {
  $('launcher').hidden = true;
  requestAnimationFrame(fit);
}

function wireLauncher() {
  renderCreateGroups();
  $('welcomeOk').onclick = () => openLauncher('create', false);
  $('launcherClose').onclick = closeLauncher;
  $('launchContinue').onclick = closeLauncher;
  $('launchOpen').onclick = () => $('projectInput').click();
  $('launchCustom').onsubmit = (e) => {
    e.preventDefault();
    const w = +$('launchW').value, h = +$('launchH').value;
    if (!(w >= 16 && h >= 16)) { $('launchW').focus(); return; }
    closeLauncher();
    blankDesign(w, h, 'custom design');
  };
}

// ===== src/240-wiring.js =====
// Connecting buttons, inputs, canvas events, keyboard and mouse.

function wire() {
  wireLauncher();
  // top bar
  $('btnNew').onclick = newDesign;
  $('btnOpen').onclick = () => $('projectInput').click();
  $('btnSave').onclick = saveProject;
  $('btnUndo').onclick = undo;
  $('btnRedo').onclick = redo;
  $('btnExport').onclick = openExport;
  $('exportGo').onclick = doExport;
  $$('#exportDialog [data-cancel]').forEach((b) => { b.onclick = closeExport; });
  $('exportDialog').addEventListener('mousedown', (e) => { if (e.target === $('exportDialog')) closeExport(); });
  $$('#exportDialog .theme-card').forEach((c) => { c.ondblclick = doExport; });
  $$('#exportDialog input[name="exportFormat"]').forEach((r) => { r.onchange = updateExportInfo; });
  $$('#exportScale [data-scale]').forEach((b) => {
    b.onclick = () => { settings.exportScale = +b.dataset.scale; storeSettings(); updateExportInfo(); };
  });
  $('exportQuality').oninput = () => {
    settings.exportQuality = +$('exportQuality').value;
    $('exportQualityOut').textContent = $('exportQuality').value;
    storeSettings();
  };
  $('btnGrid').onclick = toggleGrid;
  $('btnSnap').onclick = toggleSnap;
  $('zoomIn').onclick = () => zoomCenter(zoom * 1.2);
  $('zoomOut').onclick = () => zoomCenter(zoom / 1.2);
  $('zoomLabel').onclick = fit;

  // tools
  $$('[data-mode]').forEach((b) => { b.onclick = () => setMode(b.dataset.mode); });
  $$('[data-add]').forEach((b) => { b.onclick = () => adders[b.dataset.add](); });

  // hidden file inputs
  $('imageInput').onchange = (e) => { [...e.target.files].forEach(addImageFile); e.target.value = ''; };
  $('projectInput').onchange = (e) => { if (e.target.files[0]) openProjectFile(e.target.files[0]); e.target.value = ''; };
  $('fontInput').onchange = (e) => { if (e.target.files[0]) loadFont(e.target.files[0]); e.target.value = ''; };

  // page
  $('presetBtn').onclick = () => (presetOpen() ? closePresetMenu() : openPresetMenu());
  $('presetSearch').oninput = renderPresetList;
  $('presetMenu').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePresetMenu(); $('presetBtn').focus(); return; }
    menuKeys(e, $('presetList'), closePresetMenu);
    e.stopPropagation();
  });
  $('btnSwap').onclick = () => { if (W !== H) { resizePage(H, W); status(`Page is now ${W} × ${H} px`); } };
  $('btnResize').onclick = () => resizePage(+$('pageW').value, +$('pageH').value);
  ['pageW', 'pageH'].forEach((id) => {
    $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') resizePage(+$('pageW').value, +$('pageH').value); });
  });
  $('bgColor').oninput = () => {
    canvas.backgroundColor = $('bgColor').value;
    $('bgTransparent').checked = false;
    canvas.requestRenderAll();
    scheduleSave();
  };
  $('bgTransparent').onchange = () => {
    canvas.backgroundColor = $('bgTransparent').checked ? '' : $('bgColor').value;
    canvas.requestRenderAll();
    scheduleSave();
  };

  // brush
  $('brushColor').oninput = updateBrush;
  $('brushSize').oninput = updateBrush;

  // appearance
  $('fill').oninput = () => {
    if ($('fillType').value === 'none') $('fillType').value = 'solid';
    applyFillControls();
  };
  $('fill2').oninput = applyFillControls;
  $('gradAngle').oninput = applyFillControls;
  $('fillAlpha').oninput = () => {
    if ($('fillType').value === 'none') $('fillType').value = 'solid';
    applyFillControls();
  };
  ['fillImgZoom', 'fillImgX', 'fillImgY'].forEach((id) => { $(id).oninput = applyImageFillControls; });
  $('btnFillImg').onclick = pickFillImage;
  $('fillImgInput').onchange = () => chooseFillImage($('fillImgInput').files[0]);
  $('btnHollowText').onclick = hollowText;
  wireRichText();
  // lines
  $('lineEnds').onchange = () => setLineEnds($('lineEnds').value);
  $('btnStraight').onclick = makeStraight;
  $('dashStyle').onchange = () => setDashStyle($('dashStyle').value);
  $('btnImageText').onclick = pickFillImage;
  $('fillType').onchange = () => {
    if ($('fillType').value === 'linear' || $('fillType').value === 'radial') {
      if ($('fill2').value.toLowerCase() === $('fill').value.toLowerCase()) $('fill2').value = '#ffffff';
    }
    applyFillControls();
  };
  $('btnSwapGrad').onclick = () => {
    const a = $('fill').value;
    $('fill').value = $('fill2').value;
    $('fill2').value = a;
    applyFillControls();
  };
  ['fill', 'fill2', 'stroke'].forEach((id) => $(id).addEventListener('change', () => { rememberColor($(id).value); renderSwatches(); }));
  if ('EyeDropper' in window) {
    $('btnEyedrop').onclick = async () => {
      try {
        const r = await new window.EyeDropper().open();
        $('fill').value = toHex(r.sRGBHex);
        if ($('fillType').value === 'none') $('fillType').value = 'solid';
        applyFillControls();
        rememberColor(r.sRGBHex);
        renderSwatches();
      } catch (e) { /* cancelled */ }
    };
  } else $('btnEyedrop').style.display = 'none';
  $('blend').onchange = () => {
    canvas.getActiveObjects().forEach((o) => o.set('globalCompositeOperation', $('blend').value));
    changed();
  };
  ['geoX', 'geoY', 'geoW', 'geoH', 'geoAngle'].forEach((id) => {
    $(id).onchange = () => applyGeometry(id);
    $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') { applyGeometry(id); $(id).select(); } });
  });
  $('stroke').oninput = () => setStrokeColor($('stroke').value);
  $('strokeWidth').oninput = () => {
    $('strokeWidthOut').textContent = $('strokeWidth').value;
    setStrokeWidth(+$('strokeWidth').value);
  };
  $('radius').oninput = () => {
    const r = +$('radius').value;
    $('radiusOut').textContent = r;
    selectedLeaves().filter((o) => o.type === 'rect').forEach((o) => o.set({ rx: r, ry: r }));
    changed();
  };
  $('opacity').oninput = () => {
    $('opacityOut').textContent = $('opacity').value;
    canvas.getActiveObjects().forEach((o) => o.set('opacity', $('opacity').value / 100));
    changed();
  };
  $('shadow').onchange = () => setShadow($('shadow').checked);

  // text
  wireSystemFonts();
  $('fontFamily').onchange = () => setText({ fontFamily: $('fontFamily').value });
  $('btnFont').onclick = () => $('fontInput').click();
  $('fontSize').oninput = () => { const v = +$('fontSize').value; if (v >= 4) setText({ fontSize: v }); };
  $('lineHeight').oninput = () => { const v = +$('lineHeight').value; if (v > 0) setText({ lineHeight: v }); };
  $('charSpacing').oninput = () => {
    $('charSpacingOut').textContent = $('charSpacing').value;
    setText({ charSpacing: +$('charSpacing').value });
  };
  $('bold').onclick = () => {
    const on = !$('bold').classList.contains('on');
    $('bold').classList.toggle('on', on);
    setText({ fontWeight: on ? 'bold' : 'normal' });
  };
  $('italic').onclick = () => {
    const on = !$('italic').classList.contains('on');
    $('italic').classList.toggle('on', on);
    setText({ fontStyle: on ? 'italic' : 'normal' });
  };
  $('underline').onclick = () => {
    const on = !$('underline').classList.contains('on');
    $('underline').classList.toggle('on', on);
    setText({ underline: on });
  };
  $$('[data-align]').forEach((b) => {
    b.onclick = () => {
      $$('[data-align]').forEach((x) => x.classList.toggle('on', x === b));
      setText({ textAlign: b.dataset.align });
    };
  });

  // image filters
  ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id).oninput = applyImageFilters; });
  ['fGrayscale', 'fSepia', 'fInvert'].forEach((id) => { $(id).onchange = applyImageFilters; });
  $('btnResetFilters').onclick = () => {
    ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id).value = 0; });
    ['fGrayscale', 'fSepia', 'fInvert'].forEach((id) => { $(id).checked = false; });
    applyImageFilters();
  };

  // position / arrange / actions
  $$('[data-alignpage]').forEach((b) => { b.onclick = () => alignOnPage(b.dataset.alignpage); });
  $$('[data-arrange]').forEach((b) => { b.onclick = () => arrange(b.dataset.arrange); });
  $('btnDuplicate').onclick = duplicate;
  $('btnFlipH').onclick = () => flip('flipX');
  $('btnFlipV').onclick = () => flip('flipY');
  $('btnGroup').onclick = group;
  $('btnUngroup').onclick = ungroup;
  $('blendBack').onchange = () => toggleBlendBack($('blendBack').checked);
  $('btnDelete').onclick = removeSelected;
  $('btnLock').onclick = lockSelected;
  $('btnImgFit').onclick = () => imageToPage(false);
  $('btnImgCover').onclick = () => imageToPage(true);
  wireCollapsibles();

  const ws = $('workspace');
  // canvas events
  const onSelection = () => { updatePanel(); refreshLayers(); };
  canvas.on({
    'object:added': (e) => { setupCurve(e.target); scheduleSave(); },
    'object:removed': scheduleSave,
    'text:changed': (e) => { refitImageFills(e.target); scheduleSave(); },
    'selection:created': onSelection,
    'selection:updated': onSelection,
    'selection:cleared': onSelection,
    'path:created': (e) => { e.path.set({ name: 'Drawing' }); scheduleSave(); },
    'object:moving': (e) => { snapMoving(e); updateGeometry(); },
    'object:scaling': updateGeometry,
    'object:rotating': updateGeometry,
    'object:modified': (e) => { guides = []; refitImageFills(e && e.target); updateGeometry(); scheduleSave(); },
    'mouse:up': () => { if (guides.length) { guides = []; canvas.requestRenderAll(); } },
    'after:render': drawOverlay,
  });

  // right-click menu
  ws.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (mode === 'draw') return;
    const t = canvas.findTarget(e, false);
    if (t && !canvas.getActiveObjects().includes(t)) { canvas.setActiveObject(t); canvas.requestRenderAll(); }
    else if (!t && e.target.tagName === 'CANVAS') { canvas.discardActiveObject(); canvas.requestRenderAll(); }
    openCtxMenu(e.clientX, e.clientY);
  }, true); // capture: Fabric stops the event on the canvas itself
  $('ctxMenu').addEventListener('keydown', (e) => { menuKeys(e, $('ctxMenu'), closeCtxMenu); e.stopPropagation(); });
  document.addEventListener('mousedown', (e) => {
    if (ctxOpen() && !$('ctxMenu').contains(e.target)) closeCtxMenu();
    if (presetOpen() && !$('presetMenu').contains(e.target) && !$('presetBtn').contains(e.target)) closePresetMenu();
  }, true);
  window.addEventListener('resize', () => { closeCtxMenu(); closePresetMenu(); });
  window.addEventListener('blur', closeCtxMenu);

  // drag & drop
  ws.addEventListener('dragover', (e) => { e.preventDefault(); ws.classList.add('drop'); });
  ws.addEventListener('dragleave', (e) => { if (e.target === ws) ws.classList.remove('drop'); });
  ws.addEventListener('drop', (e) => {
    e.preventDefault();
    ws.classList.remove('drop');
    [...e.dataTransfer.files].forEach((f) => {
      if (f.type.startsWith('image/')) addImageFile(f);
      else if (/\.json$/i.test(f.name)) openProjectFile(f);
    });
  });

  // never let a dropped file replace the app (desktop window); a project dropped on the launcher opens
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    if (!launcherOpen()) return;
    const f = [...e.dataTransfer.files].find((x) => /\.json$/i.test(x.name));
    if (f) openProjectFile(f);
  });

  // mouse wheel: zoom in / out on the point under the mouse
  ws.addEventListener('wheel', (e) => {
    if (launcherOpen()) return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    const k = clamp(Math.exp(-dy * 0.0015), 0.7, 1.4); // a mouse notch ≈ 15%, touchpads are smooth
    zoomAt(zoom * k, e.clientX, e.clientY);
  }, { passive: false });

  // move around the page: drag with the middle button (wheel pressed), or hold Space and drag
  let spaceDown = false, pan = null;
  const setPanCursor = () => ws.classList.toggle('pan-ready', spaceDown && !pan);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isTyping() && !launcherOpen() && !(canvas.getActiveObject() && canvas.getActiveObject().isEditing)) {
      if (!spaceDown) { spaceDown = true; setPanCursor(); }
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') { spaceDown = false; setPanCursor(); } });
  window.addEventListener('blur', () => { spaceDown = false; setPanCursor(); });
  ws.addEventListener('pointerdown', (e) => {
    if (!(e.button === 1 || (e.button === 0 && spaceDown))) return;
    e.preventDefault();
    e.stopPropagation(); // fabric must not start a selection or a move
    pan = { x: e.clientX, y: e.clientY, l: ws.scrollLeft, t: ws.scrollTop, id: e.pointerId };
    ws.classList.add('panning');
    setPanCursor();
  }, true);
  ws.addEventListener('mousedown', (e) => { if (pan || e.button === 1) { e.preventDefault(); e.stopPropagation(); } }, true);
  window.addEventListener('pointermove', (e) => {
    if (!pan) return;
    ws.scrollLeft = pan.l - (e.clientX - pan.x);
    ws.scrollTop = pan.t - (e.clientY - pan.y);
  });
  const endPan = () => { if (!pan) return; pan = null; ws.classList.remove('panning'); setPanCursor(); };
  window.addEventListener('pointerup', endPan, true);
  window.addEventListener('pointercancel', endPan, true);
  ws.addEventListener('auxclick', (e) => { if (e.button === 1) e.preventDefault(); });

  // paste: images from the system clipboard, otherwise our own clipboard
  document.addEventListener('paste', (e) => {
    if (isTyping() || launcherOpen()) return;
    const files = [...(e.clipboardData ? e.clipboardData.items : [])]
      .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
      .map((it) => it.getAsFile());
    e.preventDefault();
    if (files.length) files.forEach(addImageFile);
    else paste();
  });

  document.addEventListener('keydown', onKey);

  // help dialog + full screen
  $('btnHelp').onclick = openHelp;

  // settings dialog
  $('btnSettings').onclick = openSettings;
  $$('#settingsDialog .tab').forEach((t) => { t.onclick = () => selectTab(t.dataset.tab); });
  $$('#settingsDialog input[name="theme"]').forEach((r) => { r.onchange = () => applyTheme(r.value); });
  $('settingsApply').onclick = commitSettings;
  $('settingsOk').onclick = () => closeSettings(true);
  $$('#settingsDialog [data-cancel]').forEach((b) => { b.onclick = () => closeSettings(false); });
  $('settingsDialog').addEventListener('mousedown', (e) => { if (e.target === $('settingsDialog')) closeSettings(false); });
  $$('#helpDialog [data-close]').forEach((b) => { b.onclick = closeHelp; });
  $('helpDialog').addEventListener('mousedown', (e) => { if (e.target === $('helpDialog')) closeHelp(); });
  $('btnFull').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => status('Full screen is not available here.'));
  };
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 100));
}

// ===== src/245-keyboard.js =====
// Keyboard shortcuts and the Help window (F1).

const helpOpen = () => !$('helpDialog').hidden;
function openHelp() {
  $('helpDialog').hidden = false;
  $('helpDialog').querySelector('.dialog-buttons button').focus();
}
function closeHelp() { $('helpDialog').hidden = true; }

function isTyping() {
  const el = document.activeElement;
  const a = canvas.getActiveObject();
  if (a && a.isEditing) return true;
  if (!el) return false;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  return el.tagName === 'INPUT' && ['text', 'number', 'search', 'range'].includes(el.type);
}

function onKey(e) {
  if (launcherOpen()) {
    if (e.key === 'Escape' && launcherCancellable) { e.preventDefault(); closeLauncher(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') { e.preventDefault(); $('projectInput').click(); }
    return;
  }
  if (e.key === 'F1') { e.preventDefault(); openHelp(); return; }
  if (helpOpen()) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeHelp(); }
    return;
  }
  if (exportOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeExport(); }
    else if (e.key === 'Enter') { e.preventDefault(); doExport(); }
    return;
  }
  if (settingsOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeSettings(false); }
    return;
  }
  if (ctxOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeCtxMenu(); }
    return;
  }
  if (presetOpen() && e.key === 'Escape') { e.preventDefault(); closePresetMenu(); return; }
  // Ctrl+B / I / U while typing in a text: style the selected letters
  const editingText = canvas.getActiveObject();
  if (editingText && editingText.isEditing && (e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]).click();
    return;
  }
  if (isTyping()) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? +settings.nudgeBig : +settings.nudge;

  if (ctrl) {
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    else if (k === 'd') { e.preventDefault(); duplicate(); }
    else if (k === 'c') { copy(); }
    else if (k === 'x') { e.preventDefault(); cut(); }
    else if (k === 's') { e.preventDefault(); saveProject(); }
    else if (k === 'o') { e.preventDefault(); $('projectInput').click(); }
    else if (k === 'n' && e.altKey) { e.preventDefault(); newDesign(); }
    else if (e.key === "'") { e.preventDefault(); toggleGrid(); }
    else if (e.key === '=' || e.key === '+') { e.preventDefault(); zoomCenter(zoom * 1.2); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomCenter(zoom / 1.2); }
    else if (e.code === 'BracketRight') { e.preventDefault(); arrange(e.shiftKey ? 'bringToFront' : 'bringForward'); }
    else if (e.code === 'BracketLeft') { e.preventDefault(); arrange(e.shiftKey ? 'sendToBack' : 'sendBackwards'); }
    else if (k === 'l' && e.shiftKey) { e.preventDefault(); lockSelected(); }
    else if (k === 'b' && selectedLeaves().some(isText)) { e.preventDefault(); $('bold').click(); }
    else if (k === 'i' && selectedLeaves().some(isText)) { e.preventDefault(); $('italic').click(); }
    else if (k === 'u' && selectedLeaves().some(isText)) { e.preventDefault(); $('underline').click(); }
    else if (k === 'e') { e.preventDefault(); openExport(); }
    else if (k === 'a') { e.preventDefault(); selectAll(); }
    else if (k === 'g') { e.preventDefault(); if (e.shiftKey) ungroup(); else group(); }
    else if (k === '0') { e.preventDefault(); fit(); }
    else if (k === ',') { e.preventDefault(); openSettings(); }
    return;
  }

  switch (e.key) {
    case 'Delete':
    case 'Backspace': e.preventDefault(); removeSelected(); break;
    case 'Escape': canvas.discardActiveObject(); setMode('select'); break;
    case 'ArrowLeft': e.preventDefault(); nudge(-step, 0); break;
    case 'ArrowRight': e.preventDefault(); nudge(step, 0); break;
    case 'ArrowUp': e.preventDefault(); nudge(0, -step); break;
    case 'ArrowDown': e.preventDefault(); nudge(0, step); break;
    default:
      if (e.altKey) break;
      if (e.shiftKey && k === 'h') flip('flipX');
      else if (e.shiftKey && k === 'v') flip('flipY');
      else if (k === 'v') setMode('select');
      else if (k === 'b') setMode('draw');
      else if (k === 't') adders.text();
      else if (k === 'r') adders.rect();
      else if (k === 'o') adders.circle();
      else if (k === 'l') adders.line();
      else if (k === 'c') adders.curve();
      else if (k === 'p') adders.paragraph();
      else if (k === 'i') adders.image();
  }
}

// ===== src/250-export.js =====
// The Export window and exporting PNG / JPG / WebP / SVG files.

const exportOpen = () => !$('exportDialog').hidden;
const chosenFormat = () => {
  const r = document.querySelector('#exportDialog input[name="exportFormat"]:checked');
  return r ? r.value : 'png';
};

const exportScale = () => ([1, 2, 3].includes(+settings.exportScale) ? +settings.exportScale : 1);

function updateExportInfo() {
  const key = chosenFormat();
  const vector = key === 'svg';
  const k = vector ? 1 : exportScale();
  $$('#exportScale [data-scale]').forEach((b) => b.setAttribute('aria-checked', +b.dataset.scale === k));
  $('rowScale').style.visibility = vector ? 'hidden' : '';
  $('rowQuality').style.visibility = key === 'jpg' || key === 'webp' ? '' : 'hidden';
  $('exportQuality').value = settings.exportQuality;
  $('exportQualityOut').textContent = settings.exportQuality;
  const extra = key === 'jpg' && !canvas.backgroundColor ? ' The transparent background will become white.' : '';
  const size = vector ? `${W} × ${H} (scales to any size)` : `${W * k} × ${H * k} px`;
  $('exportInfo').textContent = `${safeFileName()}${k > 1 ? '@' + k + 'x' : ''}.${FORMATS[key].ext} · ${size} · saved to your Downloads folder.${extra}`;
}

function openExport() {
  const key = FORMATS[settings.exportFormat] ? settings.exportFormat : 'png';
  $$('#exportDialog input[name="exportFormat"]').forEach((r) => { r.checked = r.value === key; });
  updateExportInfo();
  $('exportDialog').hidden = false;
  $('exportGo').focus();
}

function closeExport() { $('exportDialog').hidden = true; }

function doExport() {
  const key = chosenFormat();
  settings.exportFormat = key;
  storeSettings();
  closeExport();
  exportFile(key);
}

const FORMATS = {
  png: { mime: 'image/png', ext: 'png', label: 'PNG' },
  jpg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPG' },
  webp: { mime: 'image/webp', ext: 'webp', label: 'WebP' },
  svg: { mime: 'image/svg+xml', ext: 'svg', label: 'SVG' },
};

function exportFile(key) {
  const f = FORMATS[key] || FORMATS.png;
  if (key === 'svg') exportSvg();
  else exportImage(f);
}

function exportSvg() {
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  const svg = canvas.toSVG({ width: W, height: H, viewBox: { x: 0, y: 0, width: W, height: H } });
  download(new Blob([svg], { type: FORMATS.svg.mime }), safeFileName() + '.svg');
  status(`Exported ${W} × ${H} SVG to your Downloads folder.`, 4000, 'ok');
}

function exportImage(f) {
  const format = f.mime.split('/')[1];
  canvas.discardActiveObject();
  const bg = canvas.backgroundColor;
  if (format === 'jpeg' && !bg) canvas.backgroundColor = '#ffffff'; // JPG has no transparency
  // render at exact page size (100%) so the file is exactly W × H pixels
  const ws = $('workspace'), sl = ws.scrollLeft, stp = ws.scrollTop; // keep the view where it was
  canvas.setDimensions({ width: W, height: H });
  canvas.setZoom(1);
  const k = exportScale();
  const el = canvas.toCanvasElement(k);
  canvas.backgroundColor = bg;
  setZoom(zoom);
  ws.scrollLeft = sl;
  ws.scrollTop = stp;
  el.toBlob((blob) => {
    if (!blob || blob.type !== f.mime) { status(`This browser can't make ${f.label} files. Try PNG.`, 6000, 'error'); return; }
    download(blob, safeFileName() + (k > 1 ? `@${k}x` : '') + '.' + f.ext);
    status(`Exported ${W * k} × ${H * k} ${f.label} to your Downloads folder.`, 4000, 'ok');
  }, f.mime, clamp(+settings.exportQuality || 92, 40, 100) / 100);
}

// ===== src/255-settings-window.js =====
// The Settings window (Ctrl+,): themes, saving, keyboard steps, snapping, photos.

const settingsOpen = () => !$('settingsDialog').hidden;

function selectTab(id) {
  $$('#settingsDialog .tab').forEach((t) => {
    const on = t.dataset.tab === id;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on);
  });
  $$('#settingsDialog .tabpanel').forEach((p) => { p.hidden = p.id !== id; });
}

function fillSettingsForm() {
  $$('#settingsDialog input[name="theme"]').forEach((r) => { r.checked = r.value === settings.theme; });
  $('setAutosave').checked = !!settings.autosave;
  $('setNudge').value = String(settings.nudge);
  $('setNudgeBig').value = String(settings.nudgeBig);
  $('setMaxImage').value = String(settings.maxImage);
  $('setSnap').checked = !!settings.snap;
  $('setGrid').checked = !!settings.grid;
  $('setGridSize').value = String(settings.gridSize);
  fillAppFontPicker();
  $('setAppFont').value = settings.appFont || '';
}

function openSettings() {
  fillSettingsForm();
  selectTab('tabTheme');
  $('settingsDialog').hidden = false;
  $('settingsOk').focus();
}

function commitSettings() {
  const checked = document.querySelector('#settingsDialog input[name="theme"]:checked');
  const wasAutosave = settings.autosave;
  settings = {
    ...settings,
    theme: checked ? checked.value : settings.theme,
    appFont: $('setAppFont').value,
    autosave: $('setAutosave').checked,
    nudge: +$('setNudge').value,
    nudgeBig: +$('setNudgeBig').value,
    maxImage: +$('setMaxImage').value,
    snap: $('setSnap').checked,
    grid: $('setGrid').checked,
    gridSize: +$('setGridSize').value,
  };
  syncViewToggles();
  storeSettings();
  applyTheme(settings.theme);
  applyAppFont(settings.appFont);
  if (wasAutosave && !settings.autosave) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(OLD_STORAGE_KEY);
  } else if (!wasAutosave && settings.autosave) {
    flushSave();
    autosave(serialize());
  }
  status('Settings saved.', 3000, 'ok');
}

function closeSettings(save) {
  if (save) commitSettings();
  else { applyTheme(settings.theme); applyAppFont(settings.appFont); } // undo a theme / font preview
  $('settingsDialog').hidden = true;
}

// ===== src/260-start.js =====
// Starting the app.

function start() {
  wire();
  const now = new Date();
  $('catalogDate').textContent = `${now.getFullYear()}・${now.getMonth() + 1}月現在`; // "as of <month>", like a catalog cover
  $('brushSize').value = 10;
  syncViewToggles();
  setMode('select');
  const saved = settings.autosave && (localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY));
  const restored = saved && loadState(saved, () => {
    resetHistory();
    fit();
    status('Restored your last design.');
  });
  if (!restored) {
    fit();
    syncPageInputs();
    resetHistory();
    refreshLayers();
    updatePanel();
  }
  openLauncher('welcome', false);
}

start();
started = true;

})();
