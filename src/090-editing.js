// Changing the selected elements: fill, gradients, borders.

function walk(o, fn) {
  fn(o);
  if (o.type === 'group') o.getObjects().forEach((c) => walk(c, fn));
}

/** Call after changing properties of selected objects. */
function changed() {
  canvas.getActiveObjects().forEach((o) => walk(o, (x) => { x.dirty = true; if (isPattern(x.fill)) fitImageFill(x); }));
  const a = canvas.getActiveObject();
  if (a && a.type === 'activeSelection') a.addWithUpdate();
  if (a) a.setCoords();
  canvas.requestRenderAll();
  scheduleSave();
}

// brush drawings and lines are only a stroke; shapes made of paths (heart, arrow…) can be filled
const strokeOnly = (o) => o.type === 'line' || (o.type === 'path' && o.kind !== 'shape');
const fillable = (o) => o.type !== 'image' && !strokeOnly(o);
