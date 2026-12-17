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
