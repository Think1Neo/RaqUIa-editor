// The Settings window (Ctrl+,): themes, saving, keyboard steps, snapping, photos.

const settingsOpen = () => !$('settingsDialog').hidden;

function selectTab(id) {
  $$('#settingsDialog .tab').forEach((t) => {
    const on = t.dataset.tab === id;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on);
  });
  $$('#settingsDialog .tabpanel').forEach((p) => { p.hidden = p.id !== id; });
}

function fillSettingsForm() {
  $$('#settingsDialog input[name="theme"]').forEach((r) => { r.checked = r.value === settings.theme; });
  $('setAutosave').checked = !!settings.autosave;
  $('setNudge').value = String(settings.nudge);
  $('setNudgeBig').value = String(settings.nudgeBig);
  $('setMaxImage').value = String(settings.maxImage);
  $('setSnap').checked = !!settings.snap;
  $('setGrid').checked = !!settings.grid;
  $('setGridSize').value = String(settings.gridSize);
  fillAppFontPicker();
  $('setAppFont').value = settings.appFont || '';
}

function openSettings() {
  fillSettingsForm();
  selectTab('tabTheme');
  $('settingsDialog').hidden = false;
  $('settingsOk').focus();
}

function commitSettings() {
  const checked = document.querySelector('#settingsDialog input[name="theme"]:checked');
  const wasAutosave = settings.autosave;
  settings = {
    ...settings,
    theme: checked ? checked.value : settings.theme,
    appFont: $('setAppFont').value,
    autosave: $('setAutosave').checked,
    nudge: +$('setNudge').value,
    nudgeBig: +$('setNudgeBig').value,
    maxImage: +$('setMaxImage').value,
    snap: $('setSnap').checked,
    grid: $('setGrid').checked,
    gridSize: +$('setGridSize').value,
  };
  syncViewToggles();
  storeSettings();
  applyTheme(settings.theme);
  applyAppFont(settings.appFont);
  if (wasAutosave && !settings.autosave) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(OLD_STORAGE_KEY);
  } else if (!wasAutosave && settings.autosave) {
    flushSave();
    autosave(serialize());
  }
  status('Settings saved.', 3000, 'ok');
}

function closeSettings(save) {
  if (save) commitSettings();
  else { applyTheme(settings.theme); applyAppFont(settings.appFont); } // undo a theme / font preview
  $('settingsDialog').hidden = true;
}
