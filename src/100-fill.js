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
