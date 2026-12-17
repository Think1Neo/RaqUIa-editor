// Lines and curves: an editable line with two end points and a bend point.

// A line is a fabric.Path with kind 'curve' and its three points in o.curve
// ({ x1, y1, cx, cy, x2, y2 }, in the path's own coordinates). It has three handles:
// drag an end to move it, drag the middle one to bend the line. Ends can have arrows.

const LINE_ENDS = ['none', 'end', 'both', 'start'];
const isCurve = (o) => !!o && o.type === 'path' && o.kind === 'curve';

const curvePath = (c) => [['M', c.x1, c.y1], ['Q', c.cx, c.cy, c.x2, c.y2]];

/** A path point (path coordinates) → screen coordinates of the canvas element. */
function curvePointToScreen(o, x, y) {
  const m = fabric.util.multiplyTransformMatrices((o.canvas || canvas).viewportTransform, o.calcTransformMatrix());
  return fabric.util.transformPoint(new fabric.Point(x - o.pathOffset.x, y - o.pathOffset.y), m);
}

/** A page point → path coordinates. */
function pagePointToCurve(o, x, y) {
  const inv = fabric.util.invertTransform(o.calcTransformMatrix());
  const p = fabric.util.transformPoint(new fabric.Point(x, y), inv);
  return { x: p.x + o.pathOffset.x, y: p.y + o.pathOffset.y };
}

/** Rebuilds the path after its points changed, without moving the parts that did not change. */
function rebuildCurve(o) {
  const m = o.calcTransformMatrix();
  const old = { x: o.pathOffset.x, y: o.pathOffset.y };
  o._setPath(curvePath(o.curve));
  const center = fabric.util.transformPoint(new fabric.Point(o.pathOffset.x - old.x, o.pathOffset.y - old.y), m);
  o.setPositionByOrigin(center, 'center', 'center');
  o.setCoords();
  o.dirty = true;
}

function curveHandle(key, shape) {
  const ix = key === 'p1' ? 'x1' : key === 'p2' ? 'x2' : 'cx';
  const iy = ix.replace('x', 'y');
  return new fabric.Control({
    cursorStyle: shape === 'bend' ? 'move' : 'crosshair',
    actionName: 'modifyLine',
    positionHandler: (dim, finalMatrix, o) => curvePointToScreen(o, o.curve[ix], o.curve[iy]),
    actionHandler: (eventData, transform, x, y) => {
      const o = transform.target;
      const p = pagePointToCurve(o, x, y);
      const c = o.curve;
      // keep a straight line straight while an end moves (the bend point stays in the middle)
      const straight = key !== 'c' && isStraight(o);
      c[ix] = p.x;
      c[iy] = p.y;
      if (straight) { c.cx = (c.x1 + c.x2) / 2; c.cy = (c.y1 + c.y2) / 2; }
      rebuildCurve(o);
      return true;
    },
    render: (ctx, left, top, styleOverride, o) => {
      const size = 11;
      ctx.save();
      if (shape === 'bend') {
        // dashed guides from the ends to the bend point
        const a = o.oCoords.p1, b = o.oCoords.p2;
        if (a && b) {
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(0,0,0,.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(left, top); ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.translate(left, top);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ffd400';
        ctx.strokeStyle = '#1e1e2e';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.strokeRect(-size / 2, -size / 2, size, size);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e1e2e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(left, top, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },
  });
}

const CURVE_CONTROLS = { p1: curveHandle('p1', 'end'), p2: curveHandle('p2', 'end'), c: curveHandle('c', 'bend') };

function isStraight(o) {
  const c = o.curve;
  const mx = (c.x1 + c.x2) / 2, my = (c.y1 + c.y2) / 2;
  return Math.hypot(c.cx - mx, c.cy - my) < 0.5;
}

/** Draws the arrow heads of a line (called while the path is drawn, in its own coordinates). */
function drawLineEnds(o, ctx) {
  const ends = o.lineEnds || 'none';
  if (ends === 'none' || !o.stroke) return;
  const c = o.curve;
  const size = Math.max(10, o.strokeWidth * 3.2);
  const head = (tipX, tipY, fromX, fromY) => {
    let dx = tipX - fromX, dy = tipY - fromY;
    if (Math.hypot(dx, dy) < 0.01) { dx = tipX - (tipX === c.x2 ? c.x1 : c.x2); dy = tipY - (tipY === c.y2 ? c.y1 : c.y2); }
    const a = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(tipX - o.pathOffset.x, tipY - o.pathOffset.y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, size * 0.55);
    ctx.lineTo(-size, -size * 0.55);
    ctx.closePath();
    ctx.setLineDash([]);
    ctx.fillStyle = typeof o.stroke === 'string' ? o.stroke : '#000';
    ctx.fill();
    ctx.restore();
  };
  if (ends === 'end' || ends === 'both') head(c.x2, c.y2, c.cx, c.cy);
  if (ends === 'start' || ends === 'both') head(c.x1, c.y1, c.cx, c.cy);
}

/** Gives a line its handles and arrow heads. Runs for new lines and for lines loaded from a file. */
function setupCurve(o) {
  if (!isCurve(o) || !o.curve) return;
  o.controls = CURVE_CONTROLS;
  o.hasBorders = false;
  o.objectCaching = false; // arrow heads are drawn outside the path's own box
  o.perPixelTargetFind = false;
  o.padding = Math.max(8, o.strokeWidth);
  if (!o._renderLine) {
    o._renderLine = o._render;
    o._render = function (ctx) { this._renderLine(ctx); drawLineEnds(this, ctx); };
  }
}

function makeLine(x1, y1, x2, y2, bend = 0, props = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  // the bend point goes sideways from the middle
  const curve = { x1, y1, x2, y2, cx: mx - ((y2 - y1) / len) * bend, cy: my + ((x2 - x1) / len) * bend };
  const p = new fabric.Path(curvePath(curve), {
    fill: '', kind: 'curve', curve,
    stroke: '#1e1e2e', strokeWidth: Math.max(4, Math.round(base() / 25)),
    strokeLineCap: 'round', strokeLineJoin: 'round', lineEnds: 'none',
    ...props,
  });
  setupCurve(p);
  return p;
}

function makeStraight() {
  const lines = selectedLeaves().filter(isCurve);
  lines.forEach((o) => {
    o.curve.cx = (o.curve.x1 + o.curve.x2) / 2;
    o.curve.cy = (o.curve.y1 + o.curve.y2) / 2;
    rebuildCurve(o);
  });
  if (lines.length) changed();
}

function setLineEnds(v) {
  selectedLeaves().filter(isCurve).forEach((o) => { o.lineEnds = v; o.dirty = true; });
  changed();
}

// ---------- Border style (solid / dashed / dotted), for lines and shape borders ----------
function dashFor(style, w) {
  w = Math.max(1, w || 1);
  if (style === 'dashed') return [w * 3, w * 2];
  if (style === 'dotted') return [0, w * 2];
  return null;
}

function setDashStyle(style) {
  selectedLeaves().forEach((o) => {
    o.dashStyle = style;
    o.set({ strokeDashArray: dashFor(style, o.strokeWidth) });
    if (style === 'dotted') o.set({ strokeLineCap: 'round' });
  });
  changed();
}

/** Dashes are sized from the border width, so they follow when it changes. */
function refreshDashes(objs) {
  objs.forEach((o) => { if (o.dashStyle && o.dashStyle !== 'solid') o.set({ strokeDashArray: dashFor(o.dashStyle, o.strokeWidth) }); });
}
