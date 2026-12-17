// Small shared helpers: DOM shortcuts, colors, status bar, toasts, files.

const isText = (o) => o && ['textbox', 'i-text', 'text'].includes(o.type);
const leaves = (o) => (o.type === 'group' ? o.getObjects().flatMap(leaves) : [o]);
const selectedLeaves = () => canvas.getActiveObjects().flatMap(leaves);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const base = () => Math.min(W, H) * 0.3;
const show = (id, on) => $(id).classList.toggle('show', !!on);
const showEl = (id, on) => { $(id).style.display = on ? '' : 'none'; };

function toHex(c, def = '#000000') {
  if (!c || typeof c !== 'string') return def;
  try { return '#' + new fabric.Color(c).toHex().slice(0, 6); } catch (e) { return def; }
}

let statusTimer = null;
/** Shows a message in the status bar; kind 'ok' / 'error' also pops a toast. */
function status(msg, ms = 3500, kind) {
  $('status').textContent = msg;
  clearTimeout(statusTimer);
  if (ms) statusTimer = setTimeout(() => { $('status').textContent = 'Ready'; }, ms);
  if (kind) toast(msg, kind);
}

function toast(msg, kind = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast' + (kind === 'error' ? ' error' : '');
  t.textContent = msg;
  $('toasts').append(t);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, kind === 'error' ? 5000 : 3000);
}

function readFile(file, as = 'dataURL') {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    if (as === 'text') r.readAsText(file);
    else if (as === 'buffer') r.readAsArrayBuffer(file);
    else r.readAsDataURL(file);
  });
}

function download(blobOrUrl, filename) {
  const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function centerOnPage(obj) {
  obj.setPositionByOrigin(new fabric.Point(W / 2, H / 2), 'center', 'center');
  obj.setCoords();
}
