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
