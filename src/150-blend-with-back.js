// "Blend with back": an element shows what is behind the layer under it.

// The element ("cutter", o.blendBack = uid of the layer it cuts) and the layer stay separate,
// so both can still be moved and edited. When the layer is drawn, it is drawn on a scratch
// canvas first, every cutter erases its shape from it, then the result goes on the page.
// The cutter itself is then drawn normally with its own color: 100% transparent letters are a
// clean window, 50% shows half of what is behind, tinted with the letter color.
const newUid = () => 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let scratch = null;

function cuttersFor(o) {
  if (!o.uid || !o.canvas || o.group) return [];
  return o.canvas.getObjects().filter((c) => c !== o && c.blendBack === o.uid && c.visible !== false);
}

const origRender = fabric.Object.prototype.render;
fabric.Object.prototype.render = function (ctx) {
  const cutters = cuttersFor(this);
  if (!cutters.length || !ctx.getTransform) return origRender.call(this, ctx);
  const w = ctx.canvas.width, h = ctx.canvas.height;
  if (!scratch) scratch = document.createElement('canvas');
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  const sc = scratch.getContext('2d');
  sc.setTransform(1, 0, 0, 1, 0, 0);
  sc.clearRect(0, 0, w, h);
  sc.setTransform(ctx.getTransform());
  const gco = this.globalCompositeOperation;
  this.globalCompositeOperation = 'source-over';
  origRender.call(this, sc);
  this.globalCompositeOperation = gco;
  cutters.forEach((c) => {
    const keep = { fill: c.fill, gco: c.globalCompositeOperation, caching: c.objectCaching, opacity: c.opacity, shadow: c.shadow };
    c.objectCaching = false;
    c.fill = c.fill ? '#000000' : c.fill;
    c.globalCompositeOperation = 'destination-out';
    c.opacity = 1;
    c.shadow = null;
    origRender.call(c, sc);
    c.fill = keep.fill;
    c.globalCompositeOperation = keep.gco;
    c.objectCaching = keep.caching;
    c.opacity = keep.opacity;
    c.shadow = keep.shadow;
  });
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = gco || 'source-over';
  ctx.drawImage(scratch, 0, 0);
  ctx.restore();
};

const blendTarget = (o) => (o && o.blendBack && o.canvas ? o.canvas.getObjects().find((x) => x.uid === o.blendBack) : null);
const isBlending = (o) => !!blendTarget(o);

/** How see-through the fill of `o` is, 0..1 (gradients: the most solid end). */
function fillTransparency(o) {
  const f = o.fill;
  if (!f) return 1;
  if (isGradient(f)) return 1 - Math.max(...f.colorStops.map((st) => alphaOf(st.color)));
  if (typeof f === 'string') return 1 - alphaOf(f);
  return 0;
}

/** Makes the fill of `o` fully see-through, keeping its color (so the letters become a clean window). */
function makeFillClear(o) {
  if (typeof o.fill === 'string' && o.fill) setObjectFill(o, withAlpha(toHex(o.fill), 100));
  else if (isGradient(o.fill)) o.fill.colorStops.forEach((st) => { st.color = withAlpha(toHex(st.color), 100); });
}

const canBlendBack = (a) => !!a && a.type !== 'activeSelection' && !a.group;

/** The nearest visible layer under `a` that it overlaps. */
function layerBelow(a) {
  const objs = canvas.getObjects();
  for (let i = objs.indexOf(a) - 1; i >= 0; i--) {
    const o = objs[i];
    if (o.visible === false) continue;
    if (a.intersectsWithObject(o) || a.isContainedWithinObject(o) || o.isContainedWithinObject(a)) return o;
  }
  return null;
}

function blendBackOn() {
  const a = canvas.getActiveObject();
  if (!canBlendBack(a)) return false;
  const below = layerBelow(a);
  if (!below) {
    status('Put this element on top of another layer first (it has to overlap it).', 5000, 'error');
    return false;
  }
  // a solid element would just cover its own window: make it see-through, and remember the color for "off"
  if (fillTransparency(a) === 0 && !isPattern(a.fill)) {
    a.solidFill = isGradient(a.fill) ? a.fill.toObject() : a.fill;
    makeFillClear(a);
  }
  if (!below.uid) below.uid = newUid();
  a.blendBack = below.uid;
  a.dirty = true;
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
  status('Blend with back is on – you can still move the text. "Color transparency" sets how much shows through.', 5000, 'ok');
  return true;
}

function blendBackOff(a) {
  a = a || canvas.getActiveObject();
  if (!a || !a.blendBack) return;
  delete a.blendBack;
  // letters that were made see-through only for the effect get their solid color back
  if (a.solidFill && fillTransparency(a) === 1) {
    a.set('fill', typeof a.solidFill === 'string' ? a.solidFill : new fabric.Gradient(a.solidFill));
  }
  delete a.solidFill;
  a.dirty = true;
  canvas.requestRenderAll();
  updatePanel();
  scheduleSave();
  status('Blend with back is off.');
}

function toggleBlendBack(on) {
  const a = canvas.getActiveObject();
  if (on) blendBackOn();
  else blendBackOff(a);
  updatePanel();
}

/** Designs saved with the first version of the effect kept it as a group: take it apart. */
function upgradeOldCutouts() {
  canvas.getObjects().filter((g) => g.type === 'group' && g.knockout).forEach((g) => {
    const index = canvas.getObjects().indexOf(g);
    const kids = g.getObjects();
    g._restoreObjectsState();
    canvas.remove(g);
    const base = kids.find((k) => !k.knockoutCutter);
    if (base && !base.uid) base.uid = newUid();
    kids.forEach((k, i) => {
      if (k.knockoutCutter) {
        k.set({ globalCompositeOperation: k.cutterBlend || 'source-over' });
        delete k.knockoutCutter;
        delete k.cutterBlend;
        if (base) k.blendBack = base.uid;
      }
      k.setCoords();
      canvas.insertAt(k, index + i);
    });
  });
}
