// RaqUIa desktop app (Electron): shows assets/startup.png while the editor loads, then opens the editor.
const { app, BrowserWindow, Menu, shell, nativeImage, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SPLASH_MIN_MS = 2200; // keep the startup image on screen at least this long
// Startup image size: 1 = full size of startup.png (811 x 546). 0.6 = 60 %, etc. The image keeps its proportions.
const SPLASH_SCALE = 0.6;
const SPLASH_W = Math.round(811 * SPLASH_SCALE);
const SPLASH_H = Math.round(546 * SPLASH_SCALE);

const iconPath = [path.join(ROOT, 'build', 'icon.png'), path.join(ROOT, 'assets', 'logo', 'logo.png')].find((p) => fs.existsSync(p));
const icon = iconPath ? nativeImage.createFromPath(iconPath) : undefined;

let splash = null;
let win = null;

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});

function createSplash() {
  splash = new BrowserWindow({
    width: SPLASH_W, height: SPLASH_H, // set by SPLASH_SCALE above
    frame: false, resizable: false, movable: true, show: false,
    center: true, alwaysOnTop: true, skipTaskbar: false,
    backgroundColor: '#ffffff', icon,
    webPreferences: { sandbox: true },
  });
  splash.loadFile(path.join(__dirname, 'splash.html'));
  splash.once('ready-to-show', () => splash.show());
  splash.on('closed', () => { splash = null; });
}

function createMain() {
  const shownAt = Date.now();
  win = new BrowserWindow({
    width: 1400, height: 880, minWidth: 900, minHeight: 600,
    show: false, title: 'RaqUIa', icon,
    backgroundColor: '#f3f3f3',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
  });
  win.loadFile(path.join(ROOT, 'index.html'));

  // links to the web open in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  win.once('ready-to-show', () => {
    const wait = Math.max(0, SPLASH_MIN_MS - (Date.now() - shownAt));
    setTimeout(() => {
      win.maximize();
      win.show();
      if (splash) splash.close();
    }, wait);
  });
  win.on('closed', () => { win = null; });
}

// ---- System fonts ----
// Windows knows the real family names ("Segoe UI", "Arial"…) through .NET; if that fails,
// the font list in the registry is read instead ("Arial Bold (TrueType)" -> "Arial").
function run(cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { windowsHide: true, maxBuffer: 8 * 1024 * 1024, timeout: 20000 }, (err, out) => resolve(err ? '' : String(out)));
  });
}

async function fontsFromDotNet() {
  const script = '[Console]::OutputEncoding=[Text.Encoding]::UTF8; Add-Type -AssemblyName System.Drawing; '
    + '(New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }';
  const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script]);
  return out.split(/\r?\n/);
}

async function fontsFromRegistry() {
  const keys = [
    'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts',
    'HKCU\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts',
  ];
  const outs = await Promise.all(keys.map((k) => run('reg.exe', ['query', k])));
  const names = [];
  outs.join('\n').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s+(.+?)\s+REG_\w+\s+/);
    if (!m) return;
    m[1].replace(/\s*\((TrueType|OpenType|All res)\)\s*$/i, '').split(/\s*&\s*/).forEach((n) => {
      names.push(n.replace(/\s+(Bold|Italic|Oblique|Light|Semilight|Semibold|SemiBold|Black|Medium|Thin|ExtraLight|ExtraBold|Condensed|Regular)\b.*$/i, ''));
    });
  });
  return names;
}

let fontListPromise = null;
function listSystemFonts() {
  if (!fontListPromise) {
    fontListPromise = (async () => {
      let names = process.platform === 'win32' ? await fontsFromDotNet() : [];
      if (names.filter(Boolean).length < 5 && process.platform === 'win32') names = await fontsFromRegistry();
      const clean = names.map((n) => n.trim()).filter((n) => n && !n.startsWith('@'));
      return [...new Set(clean)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    })();
  }
  return fontListPromise;
}
ipcMain.handle('list-fonts', () => listSystemFonts());

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  listSystemFonts(); // start reading the fonts while the startup image shows
  createSplash();
  createMain();
});

app.on('window-all-closed', () => app.quit());
