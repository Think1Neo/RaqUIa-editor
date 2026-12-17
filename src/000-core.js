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
