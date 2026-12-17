// The layers list.

const ICON = {
  eye: '<svg viewBox="0 0 16 16"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z" fill="#fff" stroke="#000" shape-rendering="geometricPrecision"/><circle cx="8" cy="8" r="2.2" fill="#000080" stroke="none"/></svg>',
  eyeOff: '<svg viewBox="0 0 16 16"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z" fill="#c0c0c0" stroke="#808080" shape-rendering="geometricPrecision"/><path d="M2 14L14 2" stroke="#cc0000" stroke-width="1.6" shape-rendering="geometricPrecision"/></svg>',
  lock: '<svg viewBox="0 0 16 16"><path d="M5.5 7.5v-2a2.5 2.5 0 015 0v2" stroke="#000" fill="none" shape-rendering="geometricPrecision"/><rect x="3.5" y="7.5" width="9" height="7" fill="#ffd700" stroke="#000"/></svg>',
  unlock: '<svg viewBox="0 0 16 16"><path d="M10.5 7.5v-2a2.5 2.5 0 015 0v1" stroke="#808080" fill="none" shape-rendering="geometricPrecision"/><rect x="2.5" y="7.5" width="9" height="7" fill="#fff" stroke="#808080"/></svg>',
};

function refreshLayers() {
  const list = $('layers');
  list.innerHTML = '';
  const objs = canvas.getObjects();
  const active = canvas.getActiveObjects();
  if (!objs.length) {
    list.innerHTML = '<li class="empty">No elements yet</li>';
    return;
  }
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    const li = document.createElement('li');
    li.className = [
      active.includes(o) ? 'selected' : '',
      o.visible === false ? 'hidden' : '',
      o.locked ? 'locked' : '',
    ].join(' ');

    const eye = document.createElement('button');
    eye.innerHTML = o.visible === false ? ICON.eyeOff : ICON.eye;
    eye.title = o.visible === false ? 'Show' : 'Hide';
    eye.onclick = (e) => {
      e.stopPropagation();
      o.visible = o.visible === false;
      if (!o.visible && active.includes(o)) canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers();
      scheduleSave();
    };

    const lock = document.createElement('button');
    lock.innerHTML = o.locked ? ICON.lock : ICON.unlock;
    lock.title = o.locked ? 'Unlock' : 'Lock';
    lock.onclick = (e) => {
      e.stopPropagation();
      o.locked = !o.locked;
      o.set({ selectable: !o.locked, evented: !o.locked });
      if (o.locked && active.includes(o)) canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers();
      scheduleSave();
    };

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = o.name || TYPE_NAMES[o.type] || o.type;
    name.title = 'Double-click to rename';
    name.ondblclick = (e) => {
      e.stopPropagation();
      const v = prompt('Layer name', name.textContent);
      if (v && v.trim()) { o.name = v.trim(); refreshLayers(); updatePanel(); scheduleSave(); }
    };

    const type = document.createElement('span');
    type.className = 'type';
    type.textContent = TYPE_NAMES[o.type] || '';

    li.onclick = () => {
      if (o.locked || o.visible === false) return;
      setMode('select');
      canvas.setActiveObject(o);
      canvas.requestRenderAll();
    };

    li.append(eye, lock, name, type);
    list.append(li);
  }
}
