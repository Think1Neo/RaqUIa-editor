// Folding the panel sections (click a section title).

function wireCollapsibles() {
  $$('.panel fieldset > legend').forEach((lg) => {
    const fs = lg.parentElement;
    const key = lg.textContent.trim();
    fs.classList.toggle('collapsed', (settings.collapsed || []).includes(key));
    lg.tabIndex = 0;
    lg.title = 'Click to fold / unfold';
    const toggle = () => {
      fs.classList.toggle('collapsed');
      const set = new Set(settings.collapsed || []);
      if (fs.classList.contains('collapsed')) set.add(key); else set.delete(key);
      settings.collapsed = [...set];
      storeSettings();
    };
    lg.onclick = toggle;
    lg.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  });
}
