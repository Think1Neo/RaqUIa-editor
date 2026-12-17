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
