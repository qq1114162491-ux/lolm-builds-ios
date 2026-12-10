const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronEnv', {
  isDesktop: true,
  platform: process.platform,
  setOverlayMode: (enabled) => ipcRenderer.invoke('window:set-overlay', Boolean(enabled)),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('window:set-ontop', Boolean(flag)),
  setOpacity: (opacity) => ipcRenderer.invoke('window:set-opacity', Number(opacity)),
  onOverlayChanged: (cb) => {
    const handler = (_event, state) => cb(state);
    ipcRenderer.on('window:overlay-state', handler);
    return () => ipcRenderer.removeListener('window:overlay-state', handler);
  },
});
