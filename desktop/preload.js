// Gives the editor page a small, safe bridge to the desktop app.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('raquiaDesktop', {
  // names of every font family installed on this computer
  listFonts: () => ipcRenderer.invoke('list-fonts'),
});
