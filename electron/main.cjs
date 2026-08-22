const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let mainWindow = null;

function getLinkConfigPath() {
  const appData = app.getPath('appData');
  const mikarshDir = path.join(appData, 'MIKARSH');
  if (!fs.existsSync(mikarshDir)) {
    fs.mkdirSync(mikarshDir, { recursive: true });
  }
  return path.join(mikarshDir, 'miran_nazaq_link.json');
}

function readSavedNasaqPath() {
  try {
    const configPath = getLinkConfigPath();
    if (fs.existsSync(configPath)) {
      const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (data && data.nazaqPath) {
        return data.nazaqPath;
      }
    }
  } catch (e) {
    console.error('Error reading saved NASAQ path:', e);
  }
  return null;
}

function writeSavedNasaqPath(targetPath) {
  try {
    const configPath = getLinkConfigPath();
    fs.writeFileSync(
      configPath,
      JSON.stringify(
        {
          nazaqPath: targetPath,
          linkedAt: new Date().toISOString(),
          linkedBy: 'MIRAN by MIKARSH'
        },
        null,
        2
      ),
      'utf-8'
    );
    return true;
  } catch (e) {
    console.error('Error writing saved NASAQ path:', e);
    return false;
  }
}

function findCandidateNasaqPaths() {
  const desktop = app.getPath('desktop');
  const candidates = [
    'X:\\Projects\\Work\\Ready to Use\\NAZAQ-win32-x64\\NAZAQ.exe',
    'X:\\Projects\\Work\\NAZAQ\\NAZAQ-Windows-v1.0.0\\NAZAQ.exe',
    'X:\\Projects\\Zenith\\Apps\\NAZAQ\\dist-desktop\\NAZAQ-win32-x64\\NAZAQ.exe',
    'X:\\Projects\\MIKARSH\\NAZAQ\\dist-desktop\\NAZAQ-win32-x64\\NAZAQ.exe',
    path.join(desktop, 'MIKARSH_Desktop_Apps/NAZAQ/NAZAQ.exe'),
    path.join(desktop, 'NAZAQ.lnk')
  ];

  return candidates.filter(p => fs.existsSync(p));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'MIRAN by MIKARSH — Mapping Intelligence for Role Architecture and Needs',
    icon: path.join(__dirname, '../nayar.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    },
    show: false,
    backgroundColor: '#0B132B'
  });

  mainWindow.maximize();
  mainWindow.show();

  const distPath = path.join(__dirname, '../dist/index.html');
  mainWindow.loadFile(distPath);

  const template = [
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        ...(!app.isPackaged ? [{ role: 'toggleDevTools' }] : []),
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { role: 'close' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.on('toggle-fullscreen', () => {
    if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });

  ipcMain.on('window-minimize', () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.on('window-maximize', () => {
    if (mainWindow) {
      if (mainWindow.isMaximized()) mainWindow.unmaximize();
      else mainWindow.maximize();
    }
  });

  ipcMain.on('window-close', () => {
    if (mainWindow) mainWindow.close();
  });

  // 1. Get current linked NASAQ Path and validity
  ipcMain.handle('get-nazaq-link-status', async () => {
    const savedPath = readSavedNasaqPath();
    const candidatePaths = findCandidateNasaqPaths();

    if (savedPath) {
      const exists = fs.existsSync(savedPath);
      return {
        isLinked: true,
        path: savedPath,
        isValid: exists,
        isBroken: !exists,
        candidates: candidatePaths
      };
    }

    return {
      isLinked: false,
      path: candidatePaths.length > 0 ? candidatePaths[0] : '',
      isValid: candidatePaths.length > 0,
      isBroken: false,
      candidates: candidatePaths
    };
  });

  // 2. Open Native File Dialog to select NAZAQ.exe
  ipcMain.handle('browse-nazaq-path', async () => {
    try {
      const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Select NAZAQ Studio Executable (NAZAQ.exe)',
        filters: [
          { name: 'NAZAQ Executable', extensions: ['exe', 'lnk'] },
          { name: 'All Files', extensions: ['*'] }
        ],
        properties: ['openFile']
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return { canceled: true };
      }

      const selectedPath = result.filePaths[0];
      const exists = fs.existsSync(selectedPath);

      if (exists) {
        writeSavedNasaqPath(selectedPath);
        return {
          success: true,
          path: selectedPath
        };
      }
      return { success: false, message: 'Selected file does not exist on disk' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // 3. Save / Update NAZAQ Path permanently
  ipcMain.handle('save-nazaq-path', async (_event, customPath) => {
    if (!customPath || typeof customPath !== 'string') {
      return { success: false, message: 'Invalid path provided' };
    }
    const trimmed = customPath.trim();
    if (!fs.existsSync(trimmed)) {
      return { success: false, message: `Executable not found at path: ${trimmed}` };
    }

    const saved = writeSavedNasaqPath(trimmed);
    return { success: saved, path: trimmed };
  });

  // 4. Launch NASAQ Studio with Handshake Dataset
  ipcMain.handle('launch-nasaq', async (_event, { dataset, customPath } = {}) => {
    try {
      const appData = app.getPath('appData');
      const mikarshDir = path.join(appData, 'MIKARSH');
      if (!fs.existsSync(mikarshDir)) {
        fs.mkdirSync(mikarshDir, { recursive: true });
      }

      const sharedPath = path.join(mikarshDir, 'shared_dataset.json');
      if (dataset) {
        fs.writeFileSync(sharedPath, JSON.stringify(dataset, null, 2), 'utf-8');
      }

      // Determine target executable path
      let targetExe = customPath || readSavedNasaqPath();

      if (!targetExe || !fs.existsSync(targetExe)) {
        // Check auto candidate paths
        const candidates = findCandidateNasaqPaths();
        if (candidates.length > 0) {
          targetExe = candidates[0];
          writeSavedNasaqPath(targetExe);
        }
      }

      if (targetExe && fs.existsSync(targetExe)) {
        writeSavedNasaqPath(targetExe);
        spawn(targetExe, [], { detached: true, stdio: 'ignore' }).unref();
        return { success: true, path: targetExe };
      }

      return {
        success: false,
        needsLink: true,
        brokenLink: Boolean(targetExe && !fs.existsSync(targetExe)),
        message: targetExe
          ? `Linked executable at "${targetExe}" was moved or deleted. Please re-link NAZAQ.`
          : 'NAZAQ Studio is not linked yet. Please specify the path to NAZAQ.exe.'
      };
    } catch (err) {
      console.error('Error launching NASAQ:', err);
      return { success: false, error: err.message };
    }
  });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
