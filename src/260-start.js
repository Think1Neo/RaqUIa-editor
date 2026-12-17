// Starting the app.

function start() {
  wire();
  const now = new Date();
  $('catalogDate').textContent = `${now.getFullYear()}・${now.getMonth() + 1}月現在`; // "as of <month>", like a catalog cover
  $('brushSize').value = 10;
  syncViewToggles();
  setMode('select');
  const saved = settings.autosave && (localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY));
  const restored = saved && loadState(saved, () => {
    resetHistory();
    fit();
    status('Restored your last design.');
  });
  if (!restored) {
    fit();
    syncPageInputs();
    resetHistory();
    refreshLayers();
    updatePanel();
  }
  openLauncher('welcome', false);
}

start();
started = true;
