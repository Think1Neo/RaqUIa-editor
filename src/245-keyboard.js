// Keyboard shortcuts and the Help window (F1).

const helpOpen = () => !$('helpDialog').hidden;
function openHelp() {
  $('helpDialog').hidden = false;
  $('helpDialog').querySelector('.dialog-buttons button').focus();
}
function closeHelp() { $('helpDialog').hidden = true; }

function isTyping() {
  const el = document.activeElement;
  const a = canvas.getActiveObject();
  if (a && a.isEditing) return true;
  if (!el) return false;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  return el.tagName === 'INPUT' && ['text', 'number', 'search', 'range'].includes(el.type);
}

function onKey(e) {
  if (launcherOpen()) {
    if (e.key === 'Escape' && launcherCancellable) { e.preventDefault(); closeLauncher(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') { e.preventDefault(); $('projectInput').click(); }
    return;
  }
  if (e.key === 'F1') { e.preventDefault(); openHelp(); return; }
  if (helpOpen()) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeHelp(); }
    return;
  }
  if (exportOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeExport(); }
    else if (e.key === 'Enter') { e.preventDefault(); doExport(); }
    return;
  }
  if (settingsOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeSettings(false); }
    return;
  }
  if (ctxOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeCtxMenu(); }
    return;
  }
  if (presetOpen() && e.key === 'Escape') { e.preventDefault(); closePresetMenu(); return; }
  // Ctrl+B / I / U while typing in a text: style the selected letters
  const editingText = canvas.getActiveObject();
  if (editingText && editingText.isEditing && (e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]).click();
    return;
  }
  if (isTyping()) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? +settings.nudgeBig : +settings.nudge;

  if (ctrl) {
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    else if (k === 'd') { e.preventDefault(); duplicate(); }
    else if (k === 'c') { copy(); }
    else if (k === 'x') { e.preventDefault(); cut(); }
    else if (k === 's') { e.preventDefault(); saveProject(); }
    else if (k === 'o') { e.preventDefault(); $('projectInput').click(); }
    else if (k === 'n' && e.altKey) { e.preventDefault(); newDesign(); }
    else if (e.key === "'") { e.preventDefault(); toggleGrid(); }
    else if (e.key === '=' || e.key === '+') { e.preventDefault(); zoomCenter(zoom * 1.2); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomCenter(zoom / 1.2); }
    else if (e.code === 'BracketRight') { e.preventDefault(); arrange(e.shiftKey ? 'bringToFront' : 'bringForward'); }
    else if (e.code === 'BracketLeft') { e.preventDefault(); arrange(e.shiftKey ? 'sendToBack' : 'sendBackwards'); }
    else if (k === 'l' && e.shiftKey) { e.preventDefault(); lockSelected(); }
    else if (k === 'b' && selectedLeaves().some(isText)) { e.preventDefault(); $('bold').click(); }
    else if (k === 'i' && selectedLeaves().some(isText)) { e.preventDefault(); $('italic').click(); }
    else if (k === 'u' && selectedLeaves().some(isText)) { e.preventDefault(); $('underline').click(); }
    else if (k === 'e') { e.preventDefault(); openExport(); }
    else if (k === 'a') { e.preventDefault(); selectAll(); }
    else if (k === 'g') { e.preventDefault(); if (e.shiftKey) ungroup(); else group(); }
    else if (k === '0') { e.preventDefault(); fit(); }
    else if (k === ',') { e.preventDefault(); openSettings(); }
    return;
  }

  switch (e.key) {
    case 'Delete':
    case 'Backspace': e.preventDefault(); removeSelected(); break;
    case 'Escape': canvas.discardActiveObject(); setMode('select'); break;
    case 'ArrowLeft': e.preventDefault(); nudge(-step, 0); break;
    case 'ArrowRight': e.preventDefault(); nudge(step, 0); break;
    case 'ArrowUp': e.preventDefault(); nudge(0, -step); break;
    case 'ArrowDown': e.preventDefault(); nudge(0, step); break;
    default:
      if (e.altKey) break;
      if (e.shiftKey && k === 'h') flip('flipX');
      else if (e.shiftKey && k === 'v') flip('flipY');
      else if (k === 'v') setMode('select');
      else if (k === 'b') setMode('draw');
      else if (k === 't') adders.text();
      else if (k === 'r') adders.rect();
      else if (k === 'o') adders.circle();
      else if (k === 'l') adders.line();
      else if (k === 'c') adders.curve();
      else if (k === 'p') adders.paragraph();
      else if (k === 'i') adders.image();
  }
}
