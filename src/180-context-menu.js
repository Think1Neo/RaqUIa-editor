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
