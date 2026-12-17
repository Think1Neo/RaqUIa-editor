// Editing commands: align, arrange, delete, copy / paste, group, flip, lock, select all.

function alignOnPage(dir) {
  const a = canvas.getActiveObject();
  if (!a) return;
  const r = a.getBoundingRect(true, true);
  let dx = 0, dy = 0;
  if (dir === 'left') dx = -r.left;
  if (dir === 'right') dx = W - (r.left + r.width);
  if (dir === 'centerH') dx = W / 2 - (r.left + r.width / 2);
  if (dir === 'top') dy = -r.top;
  if (dir === 'bottom') dy = H - (r.top + r.height);
  if (dir === 'centerV') dy = H / 2 - (r.top + r.height / 2);
  a.set({ left: a.left + dx, top: a.top + dy });
  a.setCoords();
  canvas.requestRenderAll();
  canvas.fire('object:modified', { target: a });
}

function arrange(fn) {
  const a = canvas.getActiveObject();
  if (!a) return;
  canvas[fn](a);
  canvas.requestRenderAll();
  refreshLayers();
  scheduleSave();
}

function removeSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach((o) => canvas.remove(o));
  canvas.requestRenderAll();
}

function placeClone(c, offset = 20) {
  canvas.discardActiveObject();
  c.set({ left: c.left + offset, top: c.top + offset, evented: true, selectable: true, locked: false });
  // a copy of a layer is a new layer: texts blending with the original keep blending with the original
  const copies = c.type === 'activeSelection' ? c.getObjects() : [c];
  copies.forEach((o) => { if (o.uid) o.uid = newUid(); });
  if (c.type === 'activeSelection') {
    c.canvas = canvas;
    c.forEachObject((o) => canvas.add(o));
    c.setCoords();
  } else {
    canvas.add(c);
  }
  canvas.setActiveObject(c);
  canvas.requestRenderAll();
}

function copy() {
  const a = canvas.getActiveObject();
  if (a) a.clone((c) => { clipboard = c; status('Copied'); }, PROPS);
}

function paste() {
  if (!clipboard) return;
  clipboard.clone((c) => placeClone(c), PROPS);
  clipboard.set({ left: clipboard.left + 20, top: clipboard.top + 20 });
}

function duplicate() {
  const a = canvas.getActiveObject();
  if (a) a.clone((c) => placeClone(c), PROPS);
}

function group() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== 'activeSelection') return;
  const g = a.toGroup();
  g.set({ name: 'Group' });
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
}

function ungroup() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== 'group') return;
  a.toActiveSelection();
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
}

function flip(axis) {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.set(axis, !a[axis]);
  changed();
}

function selectAll() {
  const objs = canvas.getObjects().filter((o) => o.selectable && o.visible);
  if (!objs.length) return;
  setMode('select');
  canvas.discardActiveObject();
  canvas.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas }));
  canvas.requestRenderAll();
}

function cut() {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.clone((c) => { clipboard = c; removeSelected(); status('Cut – paste it with Ctrl+V'); }, PROPS);
}

function lockSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach((o) => { o.locked = true; o.set({ selectable: false, evented: false }); });
  canvas.requestRenderAll();
  refreshLayers();
  scheduleSave();
  status(objs.length > 1 ? `${objs.length} elements locked – unlock them in Layers` : 'Locked – unlock it in Layers', 4000, 'ok');
}

function imageToPage(cover) {
  const img = canvas.getActiveObject();
  if (!img || img.type !== 'image') return;
  img.set({ angle: 0 });
  img.scale(cover ? Math.max(W / img.width, H / img.height) : Math.min(W / img.width, H / img.height));
  centerOnPage(img);
  if (cover) canvas.sendToBack(img);
  changed();
  refreshLayers();
  updateGeometry();
}

function nudge(dx, dy) {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.set({ left: a.left + dx, top: a.top + dy });
  a.setCoords();
  canvas.requestRenderAll();
  scheduleSave();
}
