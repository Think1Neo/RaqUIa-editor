// The Export window and exporting PNG / JPG / WebP / SVG files.

const exportOpen = () => !$('exportDialog').hidden;
const chosenFormat = () => {
  const r = document.querySelector('#exportDialog input[name="exportFormat"]:checked');
  return r ? r.value : 'png';
};

const exportScale = () => ([1, 2, 3].includes(+settings.exportScale) ? +settings.exportScale : 1);

function updateExportInfo() {
  const key = chosenFormat();
  const vector = key === 'svg';
  const k = vector ? 1 : exportScale();
  $$('#exportScale [data-scale]').forEach((b) => b.setAttribute('aria-checked', +b.dataset.scale === k));
  $('rowScale').style.visibility = vector ? 'hidden' : '';
  $('rowQuality').style.visibility = key === 'jpg' || key === 'webp' ? '' : 'hidden';
  $('exportQuality').value = settings.exportQuality;
  $('exportQualityOut').textContent = settings.exportQuality;
  const extra = key === 'jpg' && !canvas.backgroundColor ? ' The transparent background will become white.' : '';
  const size = vector ? `${W} × ${H} (scales to any size)` : `${W * k} × ${H * k} px`;
  $('exportInfo').textContent = `${safeFileName()}${k > 1 ? '@' + k + 'x' : ''}.${FORMATS[key].ext} · ${size} · saved to your Downloads folder.${extra}`;
}

function openExport() {
  const key = FORMATS[settings.exportFormat] ? settings.exportFormat : 'png';
  $$('#exportDialog input[name="exportFormat"]').forEach((r) => { r.checked = r.value === key; });
  updateExportInfo();
  $('exportDialog').hidden = false;
  $('exportGo').focus();
}

function closeExport() { $('exportDialog').hidden = true; }

function doExport() {
  const key = chosenFormat();
  settings.exportFormat = key;
  storeSettings();
  closeExport();
  exportFile(key);
}

const FORMATS = {
  png: { mime: 'image/png', ext: 'png', label: 'PNG' },
  jpg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPG' },
  webp: { mime: 'image/webp', ext: 'webp', label: 'WebP' },
  svg: { mime: 'image/svg+xml', ext: 'svg', label: 'SVG' },
};

function exportFile(key) {
  const f = FORMATS[key] || FORMATS.png;
  if (key === 'svg') exportSvg();
  else exportImage(f);
}

function exportSvg() {
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  const svg = canvas.toSVG({ width: W, height: H, viewBox: { x: 0, y: 0, width: W, height: H } });
  download(new Blob([svg], { type: FORMATS.svg.mime }), safeFileName() + '.svg');
  status(`Exported ${W} × ${H} SVG to your Downloads folder.`, 4000, 'ok');
}

function exportImage(f) {
  const format = f.mime.split('/')[1];
  canvas.discardActiveObject();
  const bg = canvas.backgroundColor;
  if (format === 'jpeg' && !bg) canvas.backgroundColor = '#ffffff'; // JPG has no transparency
  // render at exact page size (100%) so the file is exactly W × H pixels
  const ws = $('workspace'), sl = ws.scrollLeft, stp = ws.scrollTop; // keep the view where it was
  canvas.setDimensions({ width: W, height: H });
  canvas.setZoom(1);
  const k = exportScale();
  const el = canvas.toCanvasElement(k);
  canvas.backgroundColor = bg;
  setZoom(zoom);
  ws.scrollLeft = sl;
  ws.scrollTop = stp;
  el.toBlob((blob) => {
    if (!blob || blob.type !== f.mime) { status(`This browser can't make ${f.label} files. Try PNG.`, 6000, 'error'); return; }
    download(blob, safeFileName() + (k > 1 ? `@${k}x` : '') + '.' + f.ext);
    status(`Exported ${W * k} × ${H * k} ${f.label} to your Downloads folder.`, 4000, 'ok');
  }, f.mime, clamp(+settings.exportQuality || 92, 40, 100) / 100);
}
