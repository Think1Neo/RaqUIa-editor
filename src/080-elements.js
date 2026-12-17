// Creating texts, shapes, lines, curves and images.

function addObject(obj, name) {
  obj.set({ name });
  centerOnPage(obj);
  setMode('select');
  canvas.add(obj);
  canvas.setActiveObject(obj);
  canvas.requestRenderAll();
}

function starPoints(outer, inner, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push({ x: r * Math.cos(a) + outer, y: r * Math.sin(a) + outer });
  }
  return pts;
}

const adders = {
  text() {
    addObject(new fabric.Textbox('Double-click to edit', {
      width: W * 0.6,
      fontSize: Math.round(Math.min(W, H) / 14),
      fontFamily: 'Arial',
      fill: '#1e1e2e',
      textAlign: 'center',
    }), 'Text');
  },
  rect() {
    const s = base();
    addObject(new fabric.Rect({ width: s * 1.3, height: s, fill: '#7c5cff', strokeUniform: true }), 'Rectangle');
  },
  circle() {
    addObject(new fabric.Circle({ radius: base() / 2, fill: '#ff6b9d', strokeUniform: true }), 'Circle');
  },
  triangle() {
    const s = base();
    addObject(new fabric.Triangle({ width: s, height: s * 0.9, fill: '#ffb547', strokeUniform: true }), 'Triangle');
  },
  star() {
    const s = base();
    addObject(new fabric.Polygon(starPoints(s / 2, s / 4.6), {
      fill: '#3ecf8e', strokeUniform: true, strokeLineJoin: 'round',
    }), 'Star');
  },
  hexagon() {
    const s = base() / 2;
    const pts = [...Array(6)].map((_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return { x: s * Math.cos(a) + s, y: s * Math.sin(a) + s };
    });
    addObject(new fabric.Polygon(pts, { fill: '#7b6cf6', strokeUniform: true, strokeLineJoin: 'round' }), 'Hexagon');
  },
  heart() {
    addShapePath('M50 88 C20 66 0 48 0 26 C0 10 12 0 27 0 C38 0 46 6 50 15 C54 6 62 0 73 0 C88 0 100 10 100 26 C100 48 80 66 50 88 Z', '#ff4d6d', 'Heart');
  },
  arrow() {
    addShapePath('M0 22 L62 22 L62 0 L100 32 L62 64 L62 42 L0 42 Z', '#2d8cf0', 'Arrow');
  },
  bubble() {
    addShapePath('M12 0 L88 0 Q100 0 100 12 L100 56 Q100 68 88 68 L42 68 L20 88 L24 68 L12 68 Q0 68 0 56 L0 12 Q0 0 12 0 Z', '#ffffff', 'Speech bubble', '#1e1e2e');
  },
  // lines and curves are editable paths (see 085-lines.js): drag the ends, drag the middle to bend
  line() {
    const s = base();
    addObject(makeLine(0, 0, s * 1.5, 0), 'Line');
  },
  curve() {
    const s = base();
    addObject(makeLine(0, 0, s * 1.6, 0, -s * 0.45), 'Curve');
  },
  paragraph() { addParagraph(); },
  title() { addTitle(); },
  image() { $('imageInput').click(); },
};

/** Adds a shape described by an absolute 100-unit path, scaled to the page. */
function addShapePath(d, fill, name, stroke) {
  const k = (base() * 1.2) / 100;
  const scaled = d.replace(/-?\d+(\.\d+)?/g, (n) => (+n * k).toFixed(2));
  const p = new fabric.Path(scaled, {
    fill, kind: 'shape', strokeUniform: true, strokeLineJoin: 'round',
    stroke: stroke || null, strokeWidth: stroke ? Math.max(2, Math.round(base() / 60)) : 0,
  });
  addObject(p, name);
}

function downscale(url, type) {
  return new Promise((resolve) => {
    if (type === 'image/svg+xml' || type === 'image/gif') { resolve(url); return; }
    const im = new Image();
    im.onload = () => {
      const big = Math.max(im.naturalWidth, im.naturalHeight);
      const max = +settings.maxImage;
      if (!max || big <= max) { resolve(url); return; }
      const k = max / big;
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k);
      c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      resolve(type === 'image/jpeg' ? c.toDataURL('image/jpeg', 0.92) : c.toDataURL('image/png'));
    };
    im.onerror = () => resolve(url);
    im.src = url;
  });
}

async function addImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const url = await downscale(await readFile(file), file.type);
  fabric.Image.fromURL(url, (img) => {
    if (!img || !img.width) { status('Could not open that image.'); return; }
    img.scale(Math.min((W * 0.8) / img.width, (H * 0.8) / img.height, 1));
    const name = (file.name || 'Image').replace(/\.[^.]+$/, '');
    addObject(img, name === 'image' ? 'Pasted image' : name);
  });
}
