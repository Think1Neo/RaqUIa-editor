// A picture inside a shape or inside the letters of a text.

let lastFillImage = null; // last picture used, so switching to "Image" can reuse it

const imageFillOptions = (o) => ({ zoom: 100, px: 50, py: 50, ...(o.fillImg || {}) });

/** Sizes the picture so it covers the element, then applies zoom and position. */
function fitImageFill(o) {
  const p = o.fill;
  if (!isPattern(p) || !p.source) return;
  const iw = p.source.naturalWidth || p.source.width, ih = p.source.naturalHeight || p.source.height;
  if (!iw || !ih || !o.width || !o.height) return;
  const opt = imageFillOptions(o);
  const s = Math.max(o.width / iw, o.height / ih) * (opt.zoom / 100);
  p.repeat = 'no-repeat';
  p.offsetX = 0;
  p.offsetY = 0;
  p.patternTransform = [s, 0, 0, s, (o.width - iw * s) * (opt.px / 100), (o.height - ih * s) * (opt.py / 100)];
  o.dirty = true;
}

function refitImageFills(target) {
  if (!target) return;
  let any = false;
  const list = target.type === 'activeSelection' ? target.getObjects().flatMap(leaves) : leaves(target);
  list.forEach((o) => { if (isPattern(o.fill)) { fitImageFill(o); any = true; } });
  if (any) canvas.requestRenderAll();
}

function setImageFill(img) {
  const targets = selectedLeaves().filter(fillable);
  if (!targets.length) return;
  lastFillImage = img;
  targets.forEach((o) => {
    setObjectFill(o, new fabric.Pattern({ source: img, repeat: 'no-repeat' }));
    o.fillImg = { zoom: 100, px: 50, py: 50 };
    fitImageFill(o);
  });
  changed();
  updatePanel();
}

async function chooseFillImage(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const url = await downscale(await readFile(file), file.type);
  fabric.util.loadImage(url, (img) => {
    if (!img || !img.width) { status('Could not open that image.'); return; }
    setImageFill(img);
    status('Picture placed inside – use Zoom and Move to frame it.');
  });
}

function pickFillImage() {
  $('fillImgInput').value = '';
  $('fillImgInput').click();
}

function applyImageFillControls() {
  const opt = { zoom: +$('fillImgZoom').value, px: +$('fillImgX').value, py: +$('fillImgY').value };
  $('fillImgZoomOut').textContent = opt.zoom + '%';
  $('fillImgXOut').textContent = opt.px;
  $('fillImgYOut').textContent = opt.py;
  selectedLeaves().filter((o) => fillable(o) && isPattern(o.fill)).forEach((o) => {
    o.fillImg = opt;
    fitImageFill(o);
  });
  changed();
}
