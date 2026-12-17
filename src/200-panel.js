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
