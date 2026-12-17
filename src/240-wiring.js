// Connecting buttons, inputs, canvas events, keyboard and mouse.

function wire() {
  wireLauncher();
  // top bar
  $('btnNew').onclick = newDesign;
  $('btnOpen').onclick = () => $('projectInput').click();
  $('btnSave').onclick = saveProject;
  $('btnUndo').onclick = undo;
  $('btnRedo').onclick = redo;
  $('btnExport').onclick = openExport;
  $('exportGo').onclick = doExport;
  $$('#exportDialog [data-cancel]').forEach((b) => { b.onclick = closeExport; });
  $('exportDialog').addEventListener('mousedown', (e) => { if (e.target === $('exportDialog')) closeExport(); });
  $$('#exportDialog .theme-card').forEach((c) => { c.ondblclick = doExport; });
  $$('#exportDialog input[name="exportFormat"]').forEach((r) => { r.onchange = updateExportInfo; });
  $$('#exportScale [data-scale]').forEach((b) => {
    b.onclick = () => { settings.exportScale = +b.dataset.scale; storeSettings(); updateExportInfo(); };
  });
  $('exportQuality').oninput = () => {
    settings.exportQuality = +$('exportQuality').value;
    $('exportQualityOut').textContent = $('exportQuality').value;
    storeSettings();
  };
  $('btnGrid').onclick = toggleGrid;
  $('btnSnap').onclick = toggleSnap;
  $('zoomIn').onclick = () => zoomCenter(zoom * 1.2);
  $('zoomOut').onclick = () => zoomCenter(zoom / 1.2);
  $('zoomLabel').onclick = fit;

  // tools
  $$('[data-mode]').forEach((b) => { b.onclick = () => setMode(b.dataset.mode); });
  $$('[data-add]').forEach((b) => { b.onclick = () => adders[b.dataset.add](); });

  // hidden file inputs
  $('imageInput').onchange = (e) => { [...e.target.files].forEach(addImageFile); e.target.value = ''; };
  $('projectInput').onchange = (e) => { if (e.target.files[0]) openProjectFile(e.target.files[0]); e.target.value = ''; };
  $('fontInput').onchange = (e) => { if (e.target.files[0]) loadFont(e.target.files[0]); e.target.value = ''; };

  // page
  $('presetBtn').onclick = () => (presetOpen() ? closePresetMenu() : openPresetMenu());
  $('presetSearch').oninput = renderPresetList;
  $('presetMenu').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePresetMenu(); $('presetBtn').focus(); return; }
    menuKeys(e, $('presetList'), closePresetMenu);
    e.stopPropagation();
  });
  $('btnSwap').onclick = () => { if (W !== H) { resizePage(H, W); status(`Page is now ${W} × ${H} px`); } };
  $('btnResize').onclick = () => resizePage(+$('pageW').value, +$('pageH').value);
  ['pageW', 'pageH'].forEach((id) => {
    $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') resizePage(+$('pageW').value, +$('pageH').value); });
  });
  $('bgColor').oninput = () => {
    canvas.backgroundColor = $('bgColor').value;
    $('bgTransparent').checked = false;
    canvas.requestRenderAll();
    scheduleSave();
  };
  $('bgTransparent').onchange = () => {
    canvas.backgroundColor = $('bgTransparent').checked ? '' : $('bgColor').value;
    canvas.requestRenderAll();
    scheduleSave();
  };

  // brush
  $('brushColor').oninput = updateBrush;
  $('brushSize').oninput = updateBrush;

  // appearance
  $('fill').oninput = () => {
    if ($('fillType').value === 'none') $('fillType').value = 'solid';
    applyFillControls();
  };
  $('fill2').oninput = applyFillControls;
  $('gradAngle').oninput = applyFillControls;
  $('fillAlpha').oninput = () => {
    if ($('fillType').value === 'none') $('fillType').value = 'solid';
    applyFillControls();
  };
  ['fillImgZoom', 'fillImgX', 'fillImgY'].forEach((id) => { $(id).oninput = applyImageFillControls; });
  $('btnFillImg').onclick = pickFillImage;
  $('fillImgInput').onchange = () => chooseFillImage($('fillImgInput').files[0]);
  $('btnHollowText').onclick = hollowText;
  wireRichText();
  // lines
  $('lineEnds').onchange = () => setLineEnds($('lineEnds').value);
  $('btnStraight').onclick = makeStraight;
  $('dashStyle').onchange = () => setDashStyle($('dashStyle').value);
  $('btnImageText').onclick = pickFillImage;
  $('fillType').onchange = () => {
    if ($('fillType').value === 'linear' || $('fillType').value === 'radial') {
      if ($('fill2').value.toLowerCase() === $('fill').value.toLowerCase()) $('fill2').value = '#ffffff';
    }
    applyFillControls();
  };
  $('btnSwapGrad').onclick = () => {
    const a = $('fill').value;
    $('fill').value = $('fill2').value;
    $('fill2').value = a;
    applyFillControls();
  };
  ['fill', 'fill2', 'stroke'].forEach((id) => $(id).addEventListener('change', () => { rememberColor($(id).value); renderSwatches(); }));
  if ('EyeDropper' in window) {
    $('btnEyedrop').onclick = async () => {
      try {
        const r = await new window.EyeDropper().open();
        $('fill').value = toHex(r.sRGBHex);
        if ($('fillType').value === 'none') $('fillType').value = 'solid';
        applyFillControls();
        rememberColor(r.sRGBHex);
        renderSwatches();
      } catch (e) { /* cancelled */ }
    };
  } else $('btnEyedrop').style.display = 'none';
  $('blend').onchange = () => {
    canvas.getActiveObjects().forEach((o) => o.set('globalCompositeOperation', $('blend').value));
    changed();
  };
  ['geoX', 'geoY', 'geoW', 'geoH', 'geoAngle'].forEach((id) => {
    $(id).onchange = () => applyGeometry(id);
    $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') { applyGeometry(id); $(id).select(); } });
  });
  $('stroke').oninput = () => setStrokeColor($('stroke').value);
  $('strokeWidth').oninput = () => {
    $('strokeWidthOut').textContent = $('strokeWidth').value;
    setStrokeWidth(+$('strokeWidth').value);
  };
  $('radius').oninput = () => {
    const r = +$('radius').value;
    $('radiusOut').textContent = r;
    selectedLeaves().filter((o) => o.type === 'rect').forEach((o) => o.set({ rx: r, ry: r }));
    changed();
  };
  $('opacity').oninput = () => {
    $('opacityOut').textContent = $('opacity').value;
    canvas.getActiveObjects().forEach((o) => o.set('opacity', $('opacity').value / 100));
    changed();
  };
  $('shadow').onchange = () => setShadow($('shadow').checked);

  // text
  wireSystemFonts();
  $('fontFamily').onchange = () => setText({ fontFamily: $('fontFamily').value });
  $('btnFont').onclick = () => $('fontInput').click();
  $('fontSize').oninput = () => { const v = +$('fontSize').value; if (v >= 4) setText({ fontSize: v }); };
  $('lineHeight').oninput = () => { const v = +$('lineHeight').value; if (v > 0) setText({ lineHeight: v }); };
  $('charSpacing').oninput = () => {
    $('charSpacingOut').textContent = $('charSpacing').value;
    setText({ charSpacing: +$('charSpacing').value });
  };
  $('bold').onclick = () => {
    const on = !$('bold').classList.contains('on');
    $('bold').classList.toggle('on', on);
    setText({ fontWeight: on ? 'bold' : 'normal' });
  };
  $('italic').onclick = () => {
    const on = !$('italic').classList.contains('on');
    $('italic').classList.toggle('on', on);
    setText({ fontStyle: on ? 'italic' : 'normal' });
  };
  $('underline').onclick = () => {
    const on = !$('underline').classList.contains('on');
    $('underline').classList.toggle('on', on);
    setText({ underline: on });
  };
  $$('[data-align]').forEach((b) => {
    b.onclick = () => {
      $$('[data-align]').forEach((x) => x.classList.toggle('on', x === b));
      setText({ textAlign: b.dataset.align });
    };
  });

  // image filters
  ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id).oninput = applyImageFilters; });
  ['fGrayscale', 'fSepia', 'fInvert'].forEach((id) => { $(id).onchange = applyImageFilters; });
  $('btnResetFilters').onclick = () => {
    ['fBrightness', 'fContrast', 'fSaturation', 'fBlur'].forEach((id) => { $(id).value = 0; });
    ['fGrayscale', 'fSepia', 'fInvert'].forEach((id) => { $(id).checked = false; });
    applyImageFilters();
  };

  // position / arrange / actions
  $$('[data-alignpage]').forEach((b) => { b.onclick = () => alignOnPage(b.dataset.alignpage); });
  $$('[data-arrange]').forEach((b) => { b.onclick = () => arrange(b.dataset.arrange); });
  $('btnDuplicate').onclick = duplicate;
  $('btnFlipH').onclick = () => flip('flipX');
  $('btnFlipV').onclick = () => flip('flipY');
  $('btnGroup').onclick = group;
  $('btnUngroup').onclick = ungroup;
  $('blendBack').onchange = () => toggleBlendBack($('blendBack').checked);
  $('btnDelete').onclick = removeSelected;
  $('btnLock').onclick = lockSelected;
  $('btnImgFit').onclick = () => imageToPage(false);
  $('btnImgCover').onclick = () => imageToPage(true);
  wireCollapsibles();

  const ws = $('workspace');
  // canvas events
  const onSelection = () => { updatePanel(); refreshLayers(); };
  canvas.on({
    'object:added': (e) => { setupCurve(e.target); scheduleSave(); },
    'object:removed': scheduleSave,
    'text:changed': (e) => { refitImageFills(e.target); scheduleSave(); },
    'selection:created': onSelection,
    'selection:updated': onSelection,
    'selection:cleared': onSelection,
    'path:created': (e) => { e.path.set({ name: 'Drawing' }); scheduleSave(); },
    'object:moving': (e) => { snapMoving(e); updateGeometry(); },
    'object:scaling': updateGeometry,
    'object:rotating': updateGeometry,
    'object:modified': (e) => { guides = []; refitImageFills(e && e.target); updateGeometry(); scheduleSave(); },
    'mouse:up': () => { if (guides.length) { guides = []; canvas.requestRenderAll(); } },
    'after:render': drawOverlay,
  });

  // right-click menu
  ws.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (mode === 'draw') return;
    const t = canvas.findTarget(e, false);
    if (t && !canvas.getActiveObjects().includes(t)) { canvas.setActiveObject(t); canvas.requestRenderAll(); }
    else if (!t && e.target.tagName === 'CANVAS') { canvas.discardActiveObject(); canvas.requestRenderAll(); }
    openCtxMenu(e.clientX, e.clientY);
  }, true); // capture: Fabric stops the event on the canvas itself
  $('ctxMenu').addEventListener('keydown', (e) => { menuKeys(e, $('ctxMenu'), closeCtxMenu); e.stopPropagation(); });
  document.addEventListener('mousedown', (e) => {
    if (ctxOpen() && !$('ctxMenu').contains(e.target)) closeCtxMenu();
    if (presetOpen() && !$('presetMenu').contains(e.target) && !$('presetBtn').contains(e.target)) closePresetMenu();
  }, true);
  window.addEventListener('resize', () => { closeCtxMenu(); closePresetMenu(); });
  window.addEventListener('blur', closeCtxMenu);

  // drag & drop
  ws.addEventListener('dragover', (e) => { e.preventDefault(); ws.classList.add('drop'); });
  ws.addEventListener('dragleave', (e) => { if (e.target === ws) ws.classList.remove('drop'); });
  ws.addEventListener('drop', (e) => {
    e.preventDefault();
    ws.classList.remove('drop');
    [...e.dataTransfer.files].forEach((f) => {
      if (f.type.startsWith('image/')) addImageFile(f);
      else if (/\.json$/i.test(f.name)) openProjectFile(f);
    });
  });

  // never let a dropped file replace the app (desktop window); a project dropped on the launcher opens
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    if (!launcherOpen()) return;
    const f = [...e.dataTransfer.files].find((x) => /\.json$/i.test(x.name));
    if (f) openProjectFile(f);
  });

  // mouse wheel: zoom in / out on the point under the mouse
  ws.addEventListener('wheel', (e) => {
    if (launcherOpen()) return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    const k = clamp(Math.exp(-dy * 0.0015), 0.7, 1.4); // a mouse notch ≈ 15%, touchpads are smooth
    zoomAt(zoom * k, e.clientX, e.clientY);
  }, { passive: false });

  // move around the page: drag with the middle button (wheel pressed), or hold Space and drag
  let spaceDown = false, pan = null;
  const setPanCursor = () => ws.classList.toggle('pan-ready', spaceDown && !pan);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isTyping() && !launcherOpen() && !(canvas.getActiveObject() && canvas.getActiveObject().isEditing)) {
      if (!spaceDown) { spaceDown = true; setPanCursor(); }
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') { spaceDown = false; setPanCursor(); } });
  window.addEventListener('blur', () => { spaceDown = false; setPanCursor(); });
  ws.addEventListener('pointerdown', (e) => {
    if (!(e.button === 1 || (e.button === 0 && spaceDown))) return;
    e.preventDefault();
    e.stopPropagation(); // fabric must not start a selection or a move
    pan = { x: e.clientX, y: e.clientY, l: ws.scrollLeft, t: ws.scrollTop, id: e.pointerId };
    ws.classList.add('panning');
    setPanCursor();
  }, true);
  ws.addEventListener('mousedown', (e) => { if (pan || e.button === 1) { e.preventDefault(); e.stopPropagation(); } }, true);
  window.addEventListener('pointermove', (e) => {
    if (!pan) return;
    ws.scrollLeft = pan.l - (e.clientX - pan.x);
    ws.scrollTop = pan.t - (e.clientY - pan.y);
  });
  const endPan = () => { if (!pan) return; pan = null; ws.classList.remove('panning'); setPanCursor(); };
  window.addEventListener('pointerup', endPan, true);
  window.addEventListener('pointercancel', endPan, true);
  ws.addEventListener('auxclick', (e) => { if (e.button === 1) e.preventDefault(); });

  // paste: images from the system clipboard, otherwise our own clipboard
  document.addEventListener('paste', (e) => {
    if (isTyping() || launcherOpen()) return;
    const files = [...(e.clipboardData ? e.clipboardData.items : [])]
      .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
      .map((it) => it.getAsFile());
    e.preventDefault();
    if (files.length) files.forEach(addImageFile);
    else paste();
  });

  document.addEventListener('keydown', onKey);

  // help dialog + full screen
  $('btnHelp').onclick = openHelp;

  // settings dialog
  $('btnSettings').onclick = openSettings;
  $$('#settingsDialog .tab').forEach((t) => { t.onclick = () => selectTab(t.dataset.tab); });
  $$('#settingsDialog input[name="theme"]').forEach((r) => { r.onchange = () => applyTheme(r.value); });
  $('settingsApply').onclick = commitSettings;
  $('settingsOk').onclick = () => closeSettings(true);
  $$('#settingsDialog [data-cancel]').forEach((b) => { b.onclick = () => closeSettings(false); });
  $('settingsDialog').addEventListener('mousedown', (e) => { if (e.target === $('settingsDialog')) closeSettings(false); });
  $$('#helpDialog [data-close]').forEach((b) => { b.onclick = closeHelp; });
  $('helpDialog').addEventListener('mousedown', (e) => { if (e.target === $('helpDialog')) closeHelp(); });
  $('btnFull').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => status('Full screen is not available here.'));
  };
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 100));
}
