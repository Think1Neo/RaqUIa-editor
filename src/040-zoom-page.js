// Zoom (wheel zooms where the mouse points), fit to screen, page size.

function setZoom(z) {
  zoom = clamp(z, 0.03, 6);
  canvas.setDimensions({ width: Math.round(W * zoom), height: Math.round(H * zoom) });
  canvas.setZoom(zoom);
  $('zoomLabel').textContent = Math.round(zoom * 100) + '%';
  $('paneSize').textContent = `${W} × ${H} px`;
  canvas.requestRenderAll();
}

// Extra room around the page (added to the stage padding) so that zooming can keep the point
// under the mouse in place even when the page is smaller than the work area.
function stageBasePadding() {
  const st = document.querySelector('.stage');
  const saved = st.style.padding;
  st.style.padding = '';
  const cs = getComputedStyle(st);
  const pad = { l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0, t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  st.style.padding = saved;
  return pad;
}

function clearStageRoom() {
  document.querySelector('.stage').style.padding = '';
}

/** Puts the page's top-left corner at (ax, ay) inside the work area's visible box, at the current zoom. */
function placePage(ax, ay) {
  const ws = $('workspace');
  const st = document.querySelector('.stage');
  const base = stageBasePadding();
  const pw = canvas.upperCanvasEl.offsetWidth, ph = canvas.upperCanvasEl.offsetHeight;
  const vw = ws.clientWidth, vh = ws.clientHeight;
  const axis = (a, padA, padB, size, view) => {
    let extraA = 0, scroll = padA - a;
    if (scroll < 0) { extraA = -scroll; scroll = 0; }
    const extraB = Math.max(0, view + scroll - (padA + extraA + size + padB));
    return { extraA, extraB, scroll };
  };
  const x = axis(ax, base.l, base.r, pw, vw);
  const y = axis(ay, base.t, base.b, ph, vh);
  st.style.padding = `${base.t + y.extraA}px ${base.r + x.extraB}px ${base.b + y.extraB}px ${base.l + x.extraA}px`;
  ws.scrollLeft = x.scroll;
  ws.scrollTop = y.scroll;
}

/** Zooms keeping the page point under (clientX, clientY) in the same place on screen. */
function zoomAt(z, clientX, clientY) {
  const ws = $('workspace');
  const r = canvas.upperCanvasEl.getBoundingClientRect();
  const px = (clientX - r.left) / zoom, py = (clientY - r.top) / zoom;
  setZoom(z);
  const box = ws.getBoundingClientRect();
  const left = box.left + ws.clientLeft, top = box.top + ws.clientTop;
  placePage(clientX - left - px * zoom, clientY - top - py * zoom);
}

/** Zoom buttons and Ctrl + / −: zoom on the middle of the work area. */
function zoomCenter(z) {
  const box = $('workspace').getBoundingClientRect();
  zoomAt(z, box.left + box.width / 2, box.top + box.height / 2);
}

function fit() {
  const ws = $('workspace');
  clearStageRoom();
  // leave room for the stage padding (it differs per theme) plus a small margin
  const st = getComputedStyle(document.querySelector('.stage'));
  const padX = (parseFloat(st.paddingLeft) || 0) + (parseFloat(st.paddingRight) || 0) + 24;
  const padY = (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0) + 24;
  setZoom(Math.min((ws.clientWidth - Math.max(80, padX)) / W, (ws.clientHeight - Math.max(80, padY)) / H, 1));
}

function resizePage(w, h) {
  W = Math.round(clamp(w || W, 16, 8000));
  H = Math.round(clamp(h || H, 16, 8000));
  fit();
  syncPageInputs();
  scheduleSave();
}

function syncPageInputs() {
  $('pageW').value = W;
  $('pageH').value = H;
  const p = PRESETS.find((x) => x.id === currentPreset && x.w === W && x.h === H)
    || PRESETS.find((x) => x.w === W && x.h === H);
  currentPreset = p ? p.id : null;
  $('presetIco').innerHTML = p ? PRESET_ICON[p.icon] : PRESET_ICON.custom;
  $('presetName').textContent = p ? p.name : 'Custom size';
  $('presetDims').textContent = `${W} × ${H} px` + (p && p.note ? ' · ' + p.note : '');
  $('bgTransparent').checked = !canvas.backgroundColor;
  $('bgColor').value = toHex(canvas.backgroundColor, '#ffffff');
}
