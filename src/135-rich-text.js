// Formatted text for posters: styles for some letters only, text styles (Title, Body…),

//
// While a text is being edited (double-click) and some letters are selected, the Text panel
// and the fill color change only those letters. Otherwise they change the whole text.

// properties fabric can keep per letter
const CHAR_STYLE_KEYS = ['fill', 'fontSize', 'fontFamily', 'fontWeight', 'fontStyle', 'underline', 'linethrough', 'textBackgroundColor'];

/** The text being edited with some letters selected, or null. */
function editingSelection() {
  const a = canvas.getActiveObject();
  return a && isText(a) && a.isEditing && a.selectionStart !== a.selectionEnd ? a : null;
}

/** After a panel button was clicked, put the typing cursor back in the text. */
function keepTyping(t) {
  if (t && t.isEditing && t.hiddenTextarea && document.activeElement && document.activeElement.tagName === 'BUTTON') {
    t.hiddenTextarea.focus();
  }
}

/** Sets text properties on the selected letters (while editing) or on the whole selected texts. */
function setText(props) {
  const charProps = {}, boxProps = {};
  Object.entries(props).forEach(([k, v]) => { (CHAR_STYLE_KEYS.includes(k) ? charProps : boxProps)[k] = v; });
  const t = editingSelection();
  if (t) {
    if (Object.keys(charProps).length) t.setSelectionStyles(charProps);
    if (Object.keys(boxProps).length) t.set(boxProps);
    t.initDimensions();
    t.setCoords();
    keepTyping(t);
  } else {
    selectedLeaves().filter(isText).forEach((o) => {
      // "the whole text" wins over earlier per-letter styles of the same kind
      Object.keys(charProps).forEach((k) => o.removeStyle(k));
      o.set(props);
      o.initDimensions();
      keepTyping(o);
    });
  }
  changed();
  if (t) syncTextPanel();
}

/** Sets the fill of an element; for a text it also clears the per-letter colors. */
function setObjectFill(o, value) {
  if (isText(o)) o.removeStyle('fill');
  o.set('fill', value);
}

/** The style the panel should show: the first selected letter while editing, else the text itself. */
function textPanelStyle(t) {
  const st = {};
  CHAR_STYLE_KEYS.forEach((k) => { st[k] = t[k]; });
  if (t.isEditing) {
    const i = t.selectionStart === t.selectionEnd ? Math.max(0, t.selectionStart - 1) : t.selectionStart;
    Object.assign(st, (t.getSelectionStyles(i, i + 1)[0]) || {});
  }
  return st;
}

/** Updates the Text panel (and the fill color) from the text being edited. */
function syncTextPanel() {
  const t = canvas.getActiveObject();
  if (!t || !isText(t)) return;
  const st = textPanelStyle(t);
  ensureFontOption(st.fontFamily);
  $('fontFamily').value = st.fontFamily;
  if (document.activeElement !== $('fontSize')) $('fontSize').value = Math.round(st.fontSize);
  $('bold').classList.toggle('on', st.fontWeight === 'bold' || +st.fontWeight >= 600);
  $('italic').classList.toggle('on', st.fontStyle === 'italic');
  $('underline').classList.toggle('on', !!st.underline);
  $('strike').classList.toggle('on', !!st.linethrough);
  $('highlight').checked = !!st.textBackgroundColor;
  if (st.textBackgroundColor) $('highlightColor').value = toHex(st.textBackgroundColor, '#fff176');
  $$('[data-align]').forEach((b) => b.classList.toggle('on', b.dataset.align === t.textAlign));
  if (typeof st.fill === 'string') readFillControls(st.fill, t);
  $('textScope').textContent = editingSelection()
    ? 'Changes apply to the selected letters.'
    : t.isEditing ? 'Select some letters to style only those.' : 'Double-click the text and select letters to style only those.';
}

// ---------- Text styles ----------
const TEXT_STYLES = {
  title:    { label: 'Title',    size: 1 / 7,  fontWeight: 'bold',   fontStyle: 'normal', lineHeight: 1.0,  charSpacing: -10 },
  subtitle: { label: 'Subtitle', size: 1 / 14, fontWeight: 'normal', fontStyle: 'normal', lineHeight: 1.1,  charSpacing: 40 },
  heading:  { label: 'Heading',  size: 1 / 18, fontWeight: 'bold',   fontStyle: 'normal', lineHeight: 1.15, charSpacing: 0 },
  body:     { label: 'Body',     size: 1 / 34, fontWeight: 'normal', fontStyle: 'normal', lineHeight: 1.4,  charSpacing: 0 },
  caption:  { label: 'Caption',  size: 1 / 50, fontWeight: 'normal', fontStyle: 'italic', lineHeight: 1.3,  charSpacing: 30 },
};

function textStyleProps(id) {
  const s = TEXT_STYLES[id];
  return {
    fontSize: Math.max(8, Math.round(Math.min(W, H) * s.size)),
    fontWeight: s.fontWeight, fontStyle: s.fontStyle, lineHeight: s.lineHeight, charSpacing: s.charSpacing,
  };
}

function applyTextStyle(id) {
  if (!TEXT_STYLES[id]) return;
  const props = textStyleProps(id);
  selectedLeaves().filter(isText).forEach((o) => {
    ['fontSize', 'fontWeight', 'fontStyle'].forEach((k) => o.removeStyle(k));
    o.set(props);
    o.initDimensions();
  });
  changed();
  updatePanel();
}

const SAMPLE_PARAGRAPH = 'Write your paragraph here. Double-click to edit, then select some words to make them bold, '
  + 'bigger or another color.\nPress Enter for a new paragraph.';

function addParagraph() {
  addObject(new fabric.Textbox(SAMPLE_PARAGRAPH, {
    width: W * 0.7, fontFamily: 'Georgia', fill: '#1e1e2e', textAlign: 'left',
    ...textStyleProps('body'), splitByGrapheme: false,
  }), 'Paragraph');
}

function addTitle() {
  addObject(new fabric.Textbox('YOUR TITLE', {
    width: W * 0.8, fontFamily: 'Arial Black', fill: '#1e1e2e', textAlign: 'center', ...textStyleProps('title'),
  }), 'Title');
}

// ---------- Ranges: the selected letters, or the whole text ----------
function textTargets() {
  const t = editingSelection();
  if (t) return [{ t, s: t.selectionStart, e: t.selectionEnd }];
  return selectedLeaves().filter(isText).map((t) => ({ t, s: 0, e: t.text.length }));
}

function afterTextEdit(t, s, e) {
  t.initDimensions();
  if (t.isEditing) {
    t.selectionStart = s;
    t.selectionEnd = e;
    if (t.hiddenTextarea) t.hiddenTextarea.value = t.text;
    t._updateTextarea && t._updateTextarea();
    keepTyping(t);
  }
  t.setCoords();
}

/** Cycles the case of the letters: UPPER → lower → Title → UPPER… */
function changeCase() {
  const targets = textTargets();
  targets.forEach(({ t, s, e }) => {
    const chars = [...t.text];
    const part = chars.slice(s, e).join('');
    let mode;
    if (part === part.toUpperCase() && part !== part.toLowerCase()) mode = 'lower';
    else if (part === part.toLowerCase()) mode = 'title';
    else mode = 'upper';
    for (let i = s; i < e; i++) {
      const prev = i === 0 ? ' ' : chars[i - 1];
      let c = chars[i];
      const want = mode === 'upper' || (mode === 'title' && /\s/.test(prev)) ? c.toUpperCase() : c.toLowerCase();
      if ([...want].length === 1) chars[i] = want; // keep letters like ß that would change length
    }
    t.set('text', chars.join(''));
    afterTextEdit(t, s, e);
  });
  if (targets.length) changed();
}

/** Adds or removes "• " at the start of the paragraphs (the selected ones while editing). */
function toggleBullets() {
  const BULLET = '• ';
  const targets = textTargets();
  targets.forEach(({ t, s, e }) => {
    const paras = t.text.split('\n');
    let pos = 0;
    const starts = paras.map((p) => { const st = pos; pos += [...p].length + 1; return st; });
    const touched = starts.map((st, i) => i).filter((i) => {
      const end = starts[i] + [...paras[i]].length;
      return end >= s && starts[i] <= Math.max(s, e - 1);
    });
    const all = touched.every((i) => paras[i].startsWith(BULLET));
    let shift = 0;
    for (let n = touched.length - 1; n >= 0; n--) {
      const i = touched[n];
      if (all) { t.removeChars(starts[i], starts[i] + 2); shift -= 2; }
      else if (!paras[i].startsWith(BULLET)) { t.insertChars(BULLET, null, starts[i]); shift += 2; }
    }
    afterTextEdit(t, s, Math.max(s, e + shift));
  });
  if (targets.length) changed();
}

function setHighlight(on) {
  setText({ textBackgroundColor: on ? $('highlightColor').value : '' });
}

function wireRichText() {
  $('strike').onclick = () => {
    const on = !$('strike').classList.contains('on');
    $('strike').classList.toggle('on', on);
    setText({ linethrough: on });
  };
  $('btnCase').onclick = changeCase;
  $('btnBullets').onclick = toggleBullets;
  $('highlight').onchange = () => setHighlight($('highlight').checked);
  $('highlightColor').oninput = () => { $('highlight').checked = true; setHighlight(true); };
  $('textStyle').onchange = () => { applyTextStyle($('textStyle').value); $('textStyle').value = ''; };
  canvas.on('text:selection:changed', syncTextPanel);
  canvas.on('text:editing:entered', syncTextPanel);
  canvas.on('text:editing:exited', () => { updatePanel(); });
  // a whole-panel refresh would steal the typing cursor, so keep the panel's buttons from taking focus
  $('secText').addEventListener('mousedown', (e) => {
    const t = canvas.getActiveObject();
    if (t && t.isEditing && e.target.closest('button')) e.preventDefault();
  });
}

function ensureFontOption(name) {
  if (!name || [...$('fontFamily').options].some((o) => o.value === name)) return;
  const opt = new Option(name, name);
  opt.style.fontFamily = name;
  $('fontFamily').add(opt);
}

async function loadFont(file) {
  const name = file.name.replace(/\.[^.]+$/, '');
  try {
    const face = new FontFace(name, await readFile(file, 'buffer'));
    await face.load();
    document.fonts.add(face);
    ensureFontOption(name);
    $('fontFamily').value = name;
    setText({ fontFamily: name });
    status(`Font "${name}" loaded (load it again next time you open this design).`, 6000);
  } catch (e) {
    status('Could not load that font file.', 5000, 'error');
  }
}
