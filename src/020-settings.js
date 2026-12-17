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
