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
