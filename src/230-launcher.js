// The welcome message and the "what do you want to create?" screen.

const launcherOpen = () => !$('launcher').hidden;
let launcherCancellable = false;

function renderCreateGroups() {
  const root = $('createGroups');
  root.innerHTML = '';
  const groups = [...new Set(PRESETS.map((p) => p.group))];
  groups.forEach((name) => {
    const sec = document.createElement('section');
    sec.className = 'create-group';
    const h = document.createElement('h2');
    h.textContent = name;
    const grid = document.createElement('div');
    grid.className = 'create-grid';
    PRESETS.filter((p) => p.group === name).forEach((p) => {
      const card = document.createElement('button');
      card.className = 'create-card';
      // little page preview with the real proportions
      const k = 54 / Math.max(p.w, p.h);
      card.innerHTML = `<span class="create-thumb"><i style="width:${Math.round(p.w * k)}px;height:${Math.round(p.h * k)}px"></i>${PRESET_ICON[p.icon]}</span>`
        + `<b></b><small>${p.w} × ${p.h}${p.note ? ' · ' + p.note : ''}</small>`;
      card.querySelector('b').textContent = p.name;
      card.onclick = () => { currentPreset = p.id; closeLauncher(); blankDesign(p.w, p.h, p.name); };
      grid.append(card);
    });
    sec.append(h, grid);
    root.append(sec);
  });
}

function openLauncher(step, cancellable) {
  launcherCancellable = !!cancellable;
  closePresetMenu();
  closeCtxMenu();
  $('launcherClose').hidden = !launcherCancellable;
  $('launchContinue').hidden = launcherCancellable || !canvas.getObjects().length;
  $('launchContinueInfo').textContent = `${docName} · ${W} × ${H} px`;
  $('launcher').dataset.step = step;
  $('launcher').hidden = false;
  requestAnimationFrame(() => (step === 'welcome' ? $('welcomeOk') : $('createGroups').querySelector('.create-card'))?.focus());
}

function closeLauncher() {
  $('launcher').hidden = true;
  requestAnimationFrame(fit);
}

function wireLauncher() {
  renderCreateGroups();
  $('welcomeOk').onclick = () => openLauncher('create', false);
  $('launcherClose').onclick = closeLauncher;
  $('launchContinue').onclick = closeLauncher;
  $('launchOpen').onclick = () => $('projectInput').click();
  $('launchCustom').onsubmit = (e) => {
    e.preventDefault();
    const w = +$('launchW').value, h = +$('launchH').value;
    if (!(w >= 16 && h >= 16)) { $('launchW').focus(); return; }
    closeLauncher();
    blankDesign(w, h, 'custom design');
  };
}
