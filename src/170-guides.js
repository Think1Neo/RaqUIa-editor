// Smart guides, snapping and the grid.

let guides = [];

function snapMoving(e) {
  const t = e.target;
  guides = [];
  if (!settings.snap || (e.e && e.e.altKey)) return;
  t.setCoords();
  const r = t.getBoundingRect(true, true);
  const th = 6 / zoom;
  const inSel = (o) => t.type === 'activeSelection' && t.contains(o);
  const xs = [0, W / 2, W], ys = [0, H / 2, H];
  canvas.getObjects().forEach((o) => {
    if (o === t || o.visible === false || inSel(o)) return;
    const b = o.getBoundingRect(true, true);
    xs.push(b.left, b.left + b.width / 2, b.left + b.width);
    ys.push(b.top, b.top + b.height / 2, b.top + b.height);
  });
  const best = (edges, lines) => {
    let hit = null;
    edges.forEach((ed) => {
      const cands = lines.map((l) => ({ l, guide: true }));
      if (settings.grid) cands.push({ l: Math.round(ed / settings.gridSize) * settings.gridSize, guide: false });
      cands.forEach(({ l, guide }) => {
        const d = l - ed;
        if (Math.abs(d) <= th && (!hit || Math.abs(d) < Math.abs(hit.d))) hit = { d, l, guide };
      });
    });
    return hit;
  };
  const hx = best([r.left, r.left + r.width / 2, r.left + r.width], xs);
  const hy = best([r.top, r.top + r.height / 2, r.top + r.height], ys);
  if (hx) { t.set('left', t.left + hx.d); if (hx.guide) guides.push({ x: hx.l }); }
  if (hy) { t.set('top', t.top + hy.d); if (hy.guide) guides.push({ y: hy.l }); }
  if (hx || hy) t.setCoords();
}

function drawOverlay(e) {
  const ctx = e.ctx;
  if (ctx !== canvas.contextContainer) return; // never draw guides into exports
  if (!settings.grid && !guides.length) return;
  const v = canvas.viewportTransform;
  ctx.save();
  ctx.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
  if (settings.grid) {
    const gs = Math.max(2, +settings.gridSize || 20);
    ctx.lineWidth = 1 / zoom;
    for (let x = gs, i = 1; x < W; x += gs, i++) {
      ctx.strokeStyle = i % 5 ? 'rgba(80,120,255,.16)' : 'rgba(80,120,255,.34)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = gs, i = 1; y < H; y += gs, i++) {
      ctx.strokeStyle = i % 5 ? 'rgba(80,120,255,.16)' : 'rgba(80,120,255,.34)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }
  if (guides.length) {
    ctx.strokeStyle = '#ff2bd6';
    ctx.lineWidth = 1.2 / zoom;
    ctx.setLineDash([5 / zoom, 3 / zoom]);
    guides.forEach((gd) => {
      ctx.beginPath();
      if (gd.x !== undefined) { ctx.moveTo(gd.x, 0); ctx.lineTo(gd.x, H); }
      else { ctx.moveTo(0, gd.y); ctx.lineTo(W, gd.y); }
      ctx.stroke();
    });
  }
  ctx.restore();
}

function syncViewToggles() {
  $('btnGrid').classList.toggle('on', !!settings.grid);
  $('btnGrid').setAttribute('aria-pressed', !!settings.grid);
  $('btnSnap').classList.toggle('on', !!settings.snap);
  $('btnSnap').setAttribute('aria-pressed', !!settings.snap);
}

function toggleGrid() {
  settings.grid = !settings.grid;
  storeSettings();
  syncViewToggles();
  canvas.requestRenderAll();
  status(settings.grid ? `Grid on (${settings.gridSize} px)` : 'Grid off');
}

function toggleSnap() {
  settings.snap = !settings.snap;
  storeSettings();
  syncViewToggles();
  status(settings.snap ? 'Smart guides on – hold Alt to move freely' : 'Smart guides off');
}
