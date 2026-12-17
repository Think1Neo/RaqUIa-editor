// New design, saving and opening project files (.raquia.json).

/** "New" goes straight to the "what do you want to create?" screen (nothing is cleared until a size is picked). */
function newDesign() {
  openLauncher('create', true);
}

function blankDesign(w, h, label) {
  canvas.clear();
  canvas.backgroundColor = '#ffffff';
  canvas.renderAll();
  setDocName('Untitled');
  resizePage(w, h);
  resetHistory();
  setMode('select');
  refreshLayers();
  updatePanel();
  status(`New ${label || 'design'} – ${W} × ${H} px`);
}

const safeFileName = () => docName.replace(/[\\/:*?"<>|]+/g, '_');

function saveProject() {
  flushSave();
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  download(new Blob([serialize()], { type: 'application/json' }), safeFileName() + '.raquia.json');
  status('Project saved to your Downloads folder.', 3500, 'ok');
}

async function openProjectFile(file) {
  const text = await readFile(file, 'text');
  const ok = loadState(text, () => {
    setDocName(file.name.replace(/(\.raquia|\.studio)?\.json$/i, ''));
    if (launcherOpen()) closeLauncher();
    resetHistory();
    fit();
    status('Opened ' + file.name, 3500, 'ok');
  });
  if (!ok) status('That file is not a RaqUIa project.', 5000, 'error');
}
