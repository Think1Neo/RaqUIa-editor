// The X / Y / W / H / angle fields.

function updateGeometry() {
  const a = canvas.getActiveObject();
  if (!a) return;
  const r = a.getBoundingRect(true, true);
  const put = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  put('geoX', Math.round(r.left));
  put('geoY', Math.round(r.top));
  put('geoW', Math.round(a.getScaledWidth()));
  put('geoH', Math.round(a.getScaledHeight()));
  put('geoAngle', Math.round(a.angle || 0));
}

function applyGeometry(field) {
  const a = canvas.getActiveObject();
  if (!a) return;
  const v = +$(field).value;
  if ($(field).value === '' || !Number.isFinite(v)) { updateGeometry(); return; }
  const r = a.getBoundingRect(true, true);
  const lock = $('geoLock').checked;
  if (field === 'geoX') a.set('left', a.left + (v - r.left));
  if (field === 'geoY') a.set('top', a.top + (v - r.top));
  if ((field === 'geoW' || field === 'geoH') && v >= 1) {
    const center = a.getCenterPoint();
    // a border with strokeUniform keeps its width while scaling, so leave it out of the ratio
    const sw = a.strokeUniform && a.stroke ? a.strokeWidth || 0 : 0;
    const cur = (field === 'geoW' ? a.getScaledWidth() : a.getScaledHeight()) - sw;
    const k = Math.max(v - sw, 0.5) / Math.max(cur, 0.5);
    if (field === 'geoW' || lock) a.scaleX *= k;
    if (field === 'geoH' || lock) a.scaleY *= k;
    a.setPositionByOrigin(center, 'center', 'center');
  }
  if (field === 'geoAngle') a.rotate(((v % 360) + 360) % 360);
  a.setCoords();
  canvas.requestRenderAll();
  canvas.fire('object:modified', { target: a });
  updateGeometry();
}
