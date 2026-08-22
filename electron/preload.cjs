const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  launchNasaq: (params) => ipcRenderer.invoke('launch-nasaq', params),
  getNazaqLinkStatus: () => ipcRenderer.invoke('get-nazaq-link-status'),
  browseNazaqPath: () => ipcRenderer.invoke('browse-nazaq-path'),
  saveNazaqPath: (customPath) => ipcRenderer.invoke('save-nazaq-path', customPath),
  toggleFullscreen: () => ipcRenderer.send('toggle-fullscreen'),
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close')
});
