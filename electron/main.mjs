import { app, BrowserWindow, Menu, shell, globalShortcut, ipcMain, screen } from 'electron';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApiRequest, setCacheDir } from '../server/officialApi.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(APP_ROOT, 'dist');
const ICON_PATH = path.join(APP_ROOT, 'build', 'icon.ico');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

let mainWindow = null;
let localServer = null;
let isOverlayMode = false;
let savedNormalBounds = { width: 1340, height: 860 };

function startLocalServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      if (!req.url) return;
      if (req.url.startsWith('/api/')) {
        const handled = await handleApiRequest(req, res);
        if (handled) return;
      }

      try {
        const urlPath = new URL(req.url, 'http://127.0.0.1').pathname;
        let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
        try {
          const stat = await fs.stat(filePath);
          if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
        } catch {
          filePath = path.join(DIST_DIR, 'index.html');
        }
        const ext = path.extname(filePath);
        const content = await fs.readFile(filePath);
        res.statusCode = 200;
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        res.end(content);
      } catch {
        res.statusCode = 404;
        res.end('Not Found');
      }
    });

    const preferredPort = 17513;
    const onListening = () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : preferredPort;
      resolve({ server, port });
    };

    server.once('error', () => {
      // Fallback to random available port if 17513 is busy
      server.once('error', reject);
      server.listen(0, '0.0.0.0', onListening);
    });
    server.listen(preferredPort, '0.0.0.0', onListening);
  });
}

function applyOverlayMode(enabled) {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  isOverlayMode = Boolean(enabled);

  if (isOverlayMode) {
    if (!mainWindow.isMaximized() && !mainWindow.isFullScreen()) {
      savedNormalBounds = mainWindow.getBounds();
    } else {
      mainWindow.unmaximize();
    }
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const workArea = display.workArea;
    const width = 410;
    const height = Math.min(760, Math.max(580, workArea.height - 60));
    const x = workArea.x + workArea.width - width - 16;
    const y = workArea.y + Math.round((workArea.height - height) / 2);

    mainWindow.setMinimumSize(360, 500);
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    mainWindow.setBounds({ x, y, width, height }, true);
    mainWindow.setOpacity(0.94);
  } else {
    mainWindow.setAlwaysOnTop(false);
    mainWindow.setOpacity(1.0);
    mainWindow.setMinimumSize(960, 640);
    const w = Math.max(960, savedNormalBounds.width || 1340);
    const h = Math.max(640, savedNormalBounds.height || 860);
    mainWindow.setSize(w, h, true);
    mainWindow.center();
  }

  mainWindow.webContents.send('window:overlay-state', {
    overlay: isOverlayMode,
    alwaysOnTop: mainWindow.isAlwaysOnTop(),
  });
  return isOverlayMode;
}

async function createWindow(port) {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 1340,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: '峡谷出装圣典 · LOLM 英雄联盟手游出装与符文大乱斗助手',
    backgroundColor: '#070B12',
    icon: ICON_PATH,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r')) {
      mainWindow?.reload();
      event.preventDefault();
    } else if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
      mainWindow?.webContents.toggleDevTools();
      event.preventDefault();
    } else if (input.key === 'F11') {
      mainWindow?.setFullScreen(!mainWindow.isFullScreen());
      event.preventDefault();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const devUrl = process.env.ELECTRON_DEV_URL;
  await mainWindow.loadURL(devUrl || `http://127.0.0.1:${port}/`);
}

function registerIpcAndShortcuts() {
  ipcMain.handle('window:set-overlay', (_e, enabled) => applyOverlayMode(enabled));
  ipcMain.handle('window:set-ontop', (_e, flag) => {
    if (!mainWindow || mainWindow.isDestroyed()) return false;
    mainWindow.setAlwaysOnTop(Boolean(flag), flag ? 'screen-saver' : 'normal');
    return mainWindow.isAlwaysOnTop();
  });
  ipcMain.handle('window:set-opacity', (_e, val) => {
    if (!mainWindow || mainWindow.isDestroyed()) return 1;
    const clamped = Math.max(0.45, Math.min(1, Number(val) || 1));
    mainWindow.setOpacity(clamped);
    return clamped;
  });

  // Alt+Q: 一键呼出 / 隐藏游戏伴侣悬浮窗
  globalShortcut.register('Alt+Q', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isVisible() && mainWindow.isFocused()) {
      mainWindow.hide();
    } else {
      if (!isOverlayMode) applyOverlayMode(true);
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // Alt+W: 在迷你游戏浮窗与完整主界面间一键切换
  globalShortcut.register('Alt+W', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (!mainWindow.isVisible()) mainWindow.show();
    applyOverlayMode(!isOverlayMode);
    mainWindow.focus();
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    setCacheDir(path.join(app.getPath('userData'), 'official-cache'));

    const { server, port } = await startLocalServer();
    localServer = server;

    await createWindow(port);
    registerIpcAndShortcuts();

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await createWindow(port);
      }
    });
  });

  app.on('window-all-closed', () => {
    globalShortcut.unregisterAll();
    if (localServer) {
      localServer.close();
      localServer = null;
    }
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
