// Select / draw mode.

function setMode(m) {
  mode = m;
  canvas.isDrawingMode = m === 'draw';
  if (m === 'draw') {
    canvas.discardActiveObject();
    updateBrush();
  }
  $$('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
  canvas.requestRenderAll();
  updatePanel();
}

function updateBrush() {
  canvas.freeDrawingBrush.color = $('brushColor').value;
  canvas.freeDrawingBrush.width = +$('brushSize').value;
  $('brushSizeOut').textContent = $('brushSize').value;
}
