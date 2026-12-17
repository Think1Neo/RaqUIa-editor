// Undo / redo, autosave and loading a saved design.

function serialize() {
  return JSON.stringify({
    app: 'raquia', version: 1, name: docName, width: W, height: H,
    canvas: canvas.toJSON(PROPS),
  });
}

function scheduleSave() {
  if (restoring) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveHistory, 250);
}

function flushSave() {
  if (saveTimer) { clearTimeout(saveTimer); saveHistory(); }
}

function saveHistory() {
  saveTimer = null;
  if (restoring) return;
  const s = serialize();
  if (s !== history[hIndex]) {
    history = history.slice(0, hIndex + 1);
    history.push(s);
    if (history.length > MAX_HISTORY) history.shift();
    hIndex = history.length - 1;
    autosave(s);
  }
  refreshLayers();
  updateUndoButtons();
}

function resetHistory() {
  clearTimeout(saveTimer);
  saveTimer = null;
  history = [serialize()];
  hIndex = 0;
  autosave(history[0]);
  updateUndoButtons();
}

function autosave(s) {
  if (!settings.autosave) return;
  try {
    localStorage.setItem(STORAGE_KEY, s);
  } catch (e) {
    status('Design too big for autosave – use "Save project" to keep it.', 6000);
  }
}

function updateUndoButtons() {
  $('btnUndo').disabled = hIndex <= 0;
  $('btnRedo').disabled = hIndex >= history.length - 1;
}

/** Loads a serialized design. Returns false if the text is not a valid project. */
function loadState(str, done) {
  let d;
  try { d = JSON.parse(str); } catch (e) { return false; }
  if (!d || !d.canvas) return false;
  restoring = true;
  setDocName(d.name);
  W = d.width || 1080;
  H = d.height || 1080;
  canvas.discardActiveObject();
  setZoom(zoom);
  canvas.loadFromJSON(d.canvas, () => {
    upgradeOldCutouts();
    canvas.renderAll();
    restoring = false;
    syncPageInputs();
    refreshLayers();
    updatePanel();
    updateUndoButtons();
    if (done) done();
  });
  return true;
}

function undo() {
  if (restoring) return;
  flushSave();
  if (hIndex <= 0) return;
  hIndex--;
  loadState(history[hIndex]);
}

function redo() {
  if (restoring) return;
  flushSave();
  if (hIndex >= history.length - 1) return;
  hIndex++;
  loadState(history[hIndex]);
}
