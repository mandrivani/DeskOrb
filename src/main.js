const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const {
  app,
  BrowserWindow,
  WebContentsView,
  session,
  globalShortcut,
  Tray,
  Menu,
  ipcMain,
  dialog,
  shell,
  screen,
  nativeImage
} = require('electron');
// Lazy-load heavy converter modules on first use so startup is instant!
let _imageConverter = null;
function getImageConverter() {
  if (!_imageConverter) _imageConverter = require('./converters/imageConverter');
  return _imageConverter;
}
let _docConverter = null;
function getDocConverter() {
  if (!_docConverter) _docConverter = require('./converters/docConverter');
  return _docConverter;
}
let _bgRemover = null;
function getBgRemover() {
  if (!_bgRemover) _bgRemover = require('./converters/bgRemover');
  return _bgRemover;
}
let _gfxTools = null;
function getGfxTools() {
  if (!_gfxTools) _gfxTools = require('./converters/graphicsTools');
  return _gfxTools;
}
const {
  getDesktopPath,
  listDirectory,
  listDesktopItems,
  autoSortDesktop,
  undoLastSort
} = require('./organizer/desktopOrganizer');
const { getToolStatus, fetchPlaylistEntries, YtDownloadManager } = require('./downloader/ytDownloader');

let launcherWindow = null;
let miniConverterWindow = null;
let ytView = null;
let ytVisible = false;
let ytReady = false;
let ytBounds = null;
let tray = null;
let desktopWatcher = null;
let isQuitting = false;
let dlManager = null;

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

const DEFAULT_SETTINGS = {
  language: 'id',
  autoStart: false,
  startFullscreen: false,
  showParticles: true,
  particleStyle: 'cyberterm', // 'stars' | 'snow' | 'fireflies' | 'matrix' | 'cyberterm'
  cursorTrail: true,
  cursorTrailStyle: 'comet', // 'comet' | 'neon' | 'dots' | 'fire' | 'stars'
  hideDesktopIcons: true,
  playAdzan: true,
  adzanVoice: 'madinah', // 'madinah' | 'makkah' | 'alaqsa'
  iconSize: 'medium', // 'small' | 'medium' | 'large'
  monitorIntervalMs: 2500,
  showTemp: false,
  displayId: 'primary'
};

function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(getSettingsPath(), 'utf-8'));
    return { ...DEFAULT_SETTINGS, ...(raw || {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(patch) {
  const next = { ...loadSettings(), ...(patch || {}) };
  try {
    fs.writeFileSync(getSettingsPath(), JSON.stringify(next, null, 2), 'utf-8');
  } catch {
    // ignore
  }
  return next;
}

function createTrayIcon() {
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');
  const img = nativeImage.createFromPath(iconPath);
  return img.isEmpty() ? nativeImage.createEmpty() : img.resize({ width: 32, height: 32 });
}

function getTargetDisplay() {
  const settings = loadSettings();
  const displays = screen.getAllDisplays();
  if (settings.displayId && settings.displayId !== 'primary') {
    const match = displays.find((d) => String(d.id) === String(settings.displayId));
    if (match) return match;
  }
  return screen.getPrimaryDisplay();
}

function computeSafeWorkArea(display) {
  const b = display.bounds;
  const wa = display.workArea;
  // On some Windows 11 14" / 125-150% DPI setups, workArea momentarily equals bounds
  if (wa.height >= b.height && wa.width >= b.width && display.id === screen.getPrimaryDisplay().id) {
    return { x: b.x, y: b.y, width: b.width, height: Math.max(400, b.height - 48) };
  }
  return { x: wa.x, y: wa.y, width: wa.width, height: wa.height };
}

function fitToWorkArea() {
  if (!launcherWindow || launcherWindow.isDestroyed()) return;
  if (launcherWindow.isMaximized()) launcherWindow.unmaximize();
  const apply = () => {
    if (!launcherWindow || launcherWindow.isDestroyed() || launcherWindow.isFullScreen()) return;
    const display = getTargetDisplay();
    const rect = computeSafeWorkArea(display);
    launcherWindow.setBounds(rect);
  };
  apply();
  // Re-apply after Windows 11 settles DPI scaling on cross-monitor / 14" display switches
  setTimeout(apply, 160);
}

function moveLauncherToTargetDisplay() {
  if (!launcherWindow || launcherWindow.isDestroyed()) return;
  const wasFull = launcherWindow.isFullScreen();
  const display = getTargetDisplay();
  if (wasFull) {
    launcherWindow.setFullScreen(false);
    launcherWindow.setBounds(display.bounds);
    launcherWindow.setFullScreen(true);
  } else {
    fitToWorkArea();
  }
}

function createLauncherWindow() {
  const display = getTargetDisplay();
  const settings = loadSettings();
  const startFull = settings.startFullscreen !== false;
  const rect = startFull ? display.bounds : display.workArea;

  launcherWindow = new BrowserWindow({
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    title: 'DeskOrb Launcher',
    frame: false,
    transparent: false,
    backgroundColor: '#070b14',
    thickFrame: false,
    hasShadow: false,
    roundedCorners: false,
    resizable: true,
    movable: false,
    minimizable: true,
    maximizable: true,
    fullscreenable: true,
    fullscreen: startFull,
    skipTaskbar: false,
    alwaysOnTop: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  launcherWindow.removeMenu();
  launcherWindow.setMenu(null);
  launcherWindow.setMenuBarVisibility(false);
  launcherWindow.loadFile(path.join(__dirname, 'renderer', 'launcher.html'));

  launcherWindow.once('ready-to-show', () => {
    const s = loadSettings();
    const target = getTargetDisplay();
    if (s.startFullscreen !== false) {
      launcherWindow.setBounds(target.bounds);
      launcherWindow.show();
      launcherWindow.setFullScreen(true);
      // Guard against Windows 11 DPI scaling clamping initial window size to 1280x720
      setTimeout(() => {
        if (launcherWindow && !launcherWindow.isDestroyed()) {
          const cur = getTargetDisplay();
          launcherWindow.setBounds(cur.bounds);
          launcherWindow.setFullScreen(true);
        }
      }, 150);
    } else {
      fitToWorkArea();
      launcherWindow.show();
    }
  });

  launcherWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      launcherWindow.hide();
    }
  });

  screen.on('display-metrics-changed', () => {
    if (launcherWindow && !launcherWindow.isDestroyed() && !launcherWindow.isFullScreen()) {
      fitToWorkArea();
    }
  });
  screen.on('display-removed', () => {
    if (launcherWindow && !launcherWindow.isDestroyed()) {
      moveLauncherToTargetDisplay();
    }
  });
}

function sendYtNavState() {
  if (!ytView || ytView.webContents.isDestroyed() || !launcherWindow || launcherWindow.isDestroyed()) return;
  const wc = ytView.webContents;
  const history = wc.navigationHistory;
  launcherWindow.webContents.send('yt:nav-state', {
    url: wc.getURL() || 'https://www.youtube.com',
    title: wc.getTitle() || 'YouTube',
    canGoBack: history ? history.canGoBack() : wc.canGoBack(),
    canGoForward: history ? history.canGoForward() : wc.canGoForward()
  });
}

function ensureYtView() {
  if (ytView) return ytView;
  if (!launcherWindow || launcherWindow.isDestroyed()) return null;

  ytView = new WebContentsView({
    webPreferences: {
      partition: 'persist:youtube',
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  ytView.setBackgroundColor('#0f0f0f');
  ytView.setVisible(false);
  launcherWindow.contentView.addChildView(ytView);

  const wc = ytView.webContents;
  wc.on('did-finish-load', () => {
    ytReady = true;
    sendYtNavState();
  });
  wc.on('did-navigate', () => sendYtNavState());
  wc.on('did-navigate-in-page', () => sendYtNavState());
  wc.on('page-title-updated', () => sendYtNavState());
  wc.setWindowOpenHandler(({ url }) => {
    if (url && /^https?:\/\/(www\.|m\.)?youtube\.com|youtu\.be/i.test(url)) {
      wc.loadURL(url);
    } else if (url) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  wc.loadURL('https://www.youtube.com');
  return ytView;
}

function setYtBounds(bounds) {
  if (!bounds) return;
  ytBounds = {
    x: Math.round(bounds.x),
    y: Math.round(bounds.y),
    width: Math.max(320, Math.round(bounds.width)),
    height: Math.max(200, Math.round(bounds.height))
  };
  if (ytView) {
    ytView.setBounds(ytBounds);
  }
}

function setYtVisible(visible, bounds = null) {
  if (visible) ensureYtView();
  ytVisible = !!visible;
  if (bounds) setYtBounds(bounds);
  if (ytView) {
    ytView.setVisible(ytVisible);
    if (ytVisible && ytBounds) {
      ytView.setBounds(ytBounds);
    }
    if (ytVisible) sendYtNavState();
  }
  return { open: ytVisible };
}

function toggleYtWindow() {
  if (launcherWindow && !launcherWindow.isDestroyed()) {
    launcherWindow.webContents.send('yt:toggle-ui');
  }
  return { open: !ytVisible };
}

function runYtControl(payload) {
  ensureYtView();
  if (!ytView) return { ok: false };
  const wc = ytView.webContents;
  const action = typeof payload === 'string' ? payload : payload?.action;
  if (action === 'back') {
    const h = wc.navigationHistory;
    if (h ? h.canGoBack() : wc.canGoBack()) wc.goBack();
    return { ok: true };
  }
  if (action === 'forward') {
    const h = wc.navigationHistory;
    if (h ? h.canGoForward() : wc.canGoForward()) wc.goForward();
    return { ok: true };
  }
  if (action === 'reload') {
    wc.reload();
    return { ok: true };
  }
  if (action === 'home') {
    wc.loadURL('https://www.youtube.com');
    return { ok: true };
  }
  if (action === 'search') {
    const q = String(payload?.query || '').trim();
    if (!q) return { ok: false };
    if (/^https?:\/\//i.test(q)) {
      wc.loadURL(q);
    } else if (/^(www\.)?(youtube\.com|youtu\.be)\//i.test(q)) {
      wc.loadURL(`https://${q}`);
    } else {
      wc.loadURL(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`);
    }
    return { ok: true };
  }
  if (action === 'open_external') {
    const cur = wc.getURL() || 'https://www.youtube.com';
    shell.openExternal(cur);
    return { ok: true };
  }
  if (action === 'get_url') {
    return { ok: true, url: wc.getURL() || '' };
  }
  return { ok: false };
}

function showLauncher(section = null) {
  if (!launcherWindow || launcherWindow.isDestroyed()) {
    createLauncherWindow();
  }
  if (launcherWindow.isMinimized()) launcherWindow.restore();
  launcherWindow.show();
  launcherWindow.focus();
  if (section) {
    launcherWindow.webContents.send('launcher:focus-section', section);
  }
}

function setupDesktopWatcher() {
  try {
    const desktopPath = getDesktopPath();
    let timer = null;
    desktopWatcher = fs.watch(desktopPath, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (launcherWindow && !launcherWindow.isDestroyed() && launcherWindow.isVisible()) {
          launcherWindow.webContents.send('desktop:updated');
        }
      }, 350);
    });
  } catch {
    // ignore
  }
}

async function setupTray() {
  const icon = await createTrayIcon();
  tray = new Tray(icon);
  tray.setToolTip('DeskOrb Launcher');

  const buildMenu = () =>
    Menu.buildFromTemplate([
      {
        label: 'Tampilkan DeskOrb Launcher',
        click: () => showLauncher()
      },
      {
        label: 'Image Converter Studio',
        click: () => showLauncher('images')
      },
      {
        label: 'Document Converter Studio',
        click: () => showLauncher('docs')
      },
      {
        label: 'Mini Converter (Ctrl+Shift+C)',
        click: () => toggleMiniConverterWindow()
      },
      {
        label: 'YouTube',
        click: () => toggleYtWindow()
      },
      { type: 'separator' },
      {
        label: 'Auto-Sort Desktop Sekarang',
        click: async () => {
          await autoSortDesktop({ includeShortcuts: false });
          if (launcherWindow && !launcherWindow.isDestroyed()) {
            launcherWindow.webContents.send('desktop:updated');
          }
        }
      },
      {
        label: 'Toggle Fullscreen',
        click: () => {
          if (!launcherWindow || launcherWindow.isDestroyed()) return;
          const next = !launcherWindow.isFullScreen();
          launcherWindow.setFullScreen(next);
          if (!next) fitToWorkArea();
        }
      },
      { type: 'separator' },
      {
        label: 'Keluar',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]);

  tray.setContextMenu(buildMenu());
  tray.on('click', () => {
    if (!launcherWindow) return;
    if (launcherWindow.isVisible() && !launcherWindow.isMinimized()) {
      launcherWindow.hide();
    } else {
      showLauncher();
    }
  });
}

function applyMiniShape(mode = 'idle') {
  if (!miniConverterWindow || miniConverterWindow.isDestroyed()) return;
  if (typeof miniConverterWindow.setShape !== 'function') return;
  if (mode === 'open') {
    miniConverterWindow.setShape([{ x: 0, y: 0, width: 280, height: 304 }]);
    return;
  }
  // Carve away empty top/side whitespace at the OS level so Windows 11 DWM
  // cannot paint any white bar or block clicks to apps underneath!
  const rects = [
    { x: 60, y: 50, width: 162, height: 152 }, // Orb + close dot with clean margin
    { x: 24, y: 248, width: 232, height: 46 }  // Destination pill
  ];
  if (mode === 'toast') {
    rects.push({ x: 8, y: 2, width: 264, height: 30 });
  }
  miniConverterWindow.setShape(rects);
}

function createMiniConverterWindow() {
  const display = getTargetDisplay();
  const w = 280;
  const h = 304;
  const x = display.workArea.x + display.workArea.width - w - 24;
  const y = display.workArea.y + display.workArea.height - h - 24;

  miniConverterWindow = new BrowserWindow({
    width: w,
    height: h,
    useContentSize: true,
    x,
    y,
    title: '',
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    backgroundMaterial: 'none',
    thickFrame: false,
    roundedCorners: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    focusable: false,
    alwaysOnTop: true,
    hasShadow: false,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  miniConverterWindow.removeMenu();
  miniConverterWindow.setMenu(null);
  miniConverterWindow.setMenuBarVisibility(false);
  miniConverterWindow.setBackgroundColor('#00000000');
  miniConverterWindow.setAlwaysOnTop(true, 'floating');
  miniConverterWindow.on('page-title-updated', (e) => e.preventDefault());
  miniConverterWindow.loadFile(path.join(__dirname, 'renderer', 'mini-converter.html'));

  miniConverterWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      miniConverterWindow.hide();
    }
  });

  miniConverterWindow.once('ready-to-show', () => {
    applyMiniShape('idle');
    miniConverterWindow.show();
  });
}

function toggleMiniConverterWindow() {
  if (!miniConverterWindow || miniConverterWindow.isDestroyed()) {
    createMiniConverterWindow();
    return { open: true };
  }
  if (miniConverterWindow.isVisible()) {
    miniConverterWindow.hide();
    return { open: false };
  }
  miniConverterWindow.show();
  miniConverterWindow.focus();
  return { open: true };
}

function registerIpc() {
  ipcMain.handle('window:hide-launcher', () => {
    if (launcherWindow && !launcherWindow.isDestroyed()) launcherWindow.hide();
    return { visible: false };
  });

  ipcMain.handle('window:minimize-launcher', () => {
    if (launcherWindow && !launcherWindow.isDestroyed()) launcherWindow.minimize();
    return { minimized: true };
  });

  ipcMain.handle('window:toggle-fullscreen', () => {
    if (!launcherWindow || launcherWindow.isDestroyed()) return { fullscreen: false };
    const next = !launcherWindow.isFullScreen();
    launcherWindow.setFullScreen(next);
    if (!next) fitToWorkArea();
    return { fullscreen: next };
  });

  ipcMain.handle('sys:toggle-win-taskbar', () => {
    // Clean, AV-friendly escape to real Windows Taskbar / Start (exits fullscreen or minimizes)
    if (!launcherWindow || launcherWindow.isDestroyed()) return { ok: false };
    if (launcherWindow.isFullScreen()) {
      launcherWindow.setFullScreen(false);
      fitToWorkArea();
      return { mode: 'workarea' };
    }
    launcherWindow.minimize();
    return { mode: 'minimized' };
  });

  ipcMain.handle('window:toggle-yt', () => toggleYtWindow());
  ipcMain.handle('window:toggle-mini-converter', () => toggleMiniConverterWindow());
  ipcMain.on('window:move-mini-by', (_e, { dx, dy }) => {
    if (!miniConverterWindow || miniConverterWindow.isDestroyed()) return;
    const [x, y] = miniConverterWindow.getPosition();
    miniConverterWindow.setPosition(Math.round(x + dx), Math.round(y + dy));
  });
  ipcMain.on('window:set-mini-shape', (_e, mode) => applyMiniShape(mode));
  ipcMain.handle('yt:set-visible', (_e, { visible, bounds }) => setYtVisible(visible, bounds));
  ipcMain.on('yt:set-bounds', (_e, bounds) => setYtBounds(bounds));
  ipcMain.handle('yt:control', (_e, payload) => runYtControl(payload));

  // Offline Local Music Player pickers (zero PowerShell, 100% AV-safe!)
  const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.aac', '.wma', '.opus', '.webm']);
  ipcMain.handle('music:pick-files', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Lagu dari Penyimpanan Lokal',
      defaultPath: app.getPath('music'),
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav', 'm4a', 'flac', 'ogg', 'aac', 'wma', 'opus', 'webm'] }]
    });
    if (res.canceled) return [];
    return res.filePaths.map((p) => ({
      path: p,
      name: path.basename(p).replace(/\.[^.]+$/, '')
    }));
  });

  ipcMain.handle('music:pick-folder', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Folder Playlist Musik',
      defaultPath: app.getPath('music'),
      properties: ['openDirectory']
    });
    if (res.canceled || !res.filePaths[0]) return [];
    const rootDir = res.filePaths[0];
    const tracks = [];
    const scan = (dir, depth = 0) => {
      if (depth > 2) return;
      try {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) scan(full, depth + 1);
          else if (AUDIO_EXTS.has(path.extname(ent.name).toLowerCase())) {
            tracks.push({ path: full, name: ent.name.replace(/\.[^.]+$/, '') });
          }
        }
      } catch {}
    };
    scan(rootDir, 0);
    tracks.sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
    return { folderName: path.basename(rootDir), tracks };
  });

  // Offline Local Movie / Video Player pickers
  const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mkv', '.mov', '.avi', '.m4v', '.ogv']);
  ipcMain.handle('movie:pick-files', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Video dari Penyimpanan Lokal',
      defaultPath: app.getPath('videos'),
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Video Files', extensions: ['mp4', 'webm', 'mkv', 'mov', 'avi', 'm4v', 'ogv'] }]
    });
    if (res.canceled) return [];
    return res.filePaths.map((p) => ({
      path: p,
      name: path.basename(p).replace(/\.[^.]+$/, '')
    }));
  });

  ipcMain.handle('movie:pick-folder', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Folder Koleksi Video',
      defaultPath: app.getPath('videos'),
      properties: ['openDirectory']
    });
    if (res.canceled || !res.filePaths[0]) return { folderName: '', videos: [] };
    const rootDir = res.filePaths[0];
    const videos = [];
    const scan = (dir, depth = 0) => {
      if (depth > 2) return;
      try {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) scan(full, depth + 1);
          else if (VIDEO_EXTS.has(path.extname(ent.name).toLowerCase())) {
            videos.push({ path: full, name: ent.name.replace(/\.[^.]+$/, '') });
          }
        }
      } catch {}
    };
    scan(rootDir, 0);
    videos.sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
    return { folderName: path.basename(rootDir), videos };
  });

  ipcMain.handle('app:quit', () => {
    isQuitting = true;
    app.quit();
  });

  ipcMain.handle('app:version', () => app.getVersion());

  ipcMain.handle('app:check-update', async () => {
    const current = app.getVersion();
    const parseVer = (v) => String(v || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const isNewer = (latest, cur) => {
      const a = parseVer(latest);
      const b = parseVer(cur);
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if ((a[i] || 0) > (b[i] || 0)) return true;
        if ((a[i] || 0) < (b[i] || 0)) return false;
      }
      return false;
    };
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch('https://api.github.com/repos/mandrivani/DeskOrb/releases/latest', {
        headers: { 'User-Agent': `DeskOrb/${current}` },
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return { ok: false, current, error: `HTTP ${res.status}` };
      const data = await res.json();
      const latestTag = data.tag_name || current;
      const hasUpdate = isNewer(latestTag, current);
      return {
        ok: true,
        current,
        latest: latestTag.replace(/^v/i, ''),
        hasUpdate,
        url: data.html_url || 'https://github.com/mandrivani/DeskOrb/releases/latest'
      };
    } catch (err) {
      return { ok: false, current, error: err.message };
    }
  });

  ipcMain.handle('dialog:pick-images', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Gambar untuk Dikonversi',
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Gambar',
          extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tiff', 'tif', 'avif', 'svg']
        }
      ]
    });
    return res.canceled ? [] : res.filePaths;
  });

  ipcMain.handle('dialog:pick-documents', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Dokumen atau Gambar',
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Dokumen & Gambar',
          extensions: [
            'pdf', 'docx', 'md', 'markdown', 'txt', 'html', 'htm', 'csv', 'json', 'log',
            'png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif', 'tiff', 'avif'
          ]
        }
      ]
    });
    return res.canceled ? [] : res.filePaths;
  });

  ipcMain.handle('dialog:pick-folder', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Folder Tujuan Hasil Konversi',
      properties: ['openDirectory', 'createDirectory']
    });
    return res.canceled ? null : res.filePaths[0] || null;
  });

  ipcMain.handle('dialog:pick-app', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Aplikasi (.exe) atau Shortcut (.lnk)',
      defaultPath: 'C:\\Program Files',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Aplikasi & Shortcut', extensions: ['exe', 'lnk', 'bat', 'cmd', 'url'] },
        { name: 'Semua File', extensions: ['*'] }
      ]
    });
    return res.canceled ? [] : res.filePaths;
  });

  const getOfficeAppMap = () => {
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const localApp = process.env.LOCALAPPDATA || '';
    const versions = ['root\\Office16', 'Office16', 'Office15', 'Office14', 'Office12'];
    const officeDirs = [];
    for (const base of [pf, pf86]) {
      for (const v of versions) {
        officeDirs.push(path.join(base, 'Microsoft Office', v));
      }
    }
    return {
      word: { candidates: officeDirs.map((d) => path.join(d, 'WINWORD.EXE')), lnkRe: /^(microsoft\s+)?word(\s+\d{4})?\.lnk$/i, uri: 'ms-word:' },
      excel: { candidates: officeDirs.map((d) => path.join(d, 'EXCEL.EXE')), lnkRe: /^(microsoft\s+)?excel(\s+\d{4})?\.lnk$/i, uri: 'ms-excel:' },
      powerpoint: { candidates: officeDirs.map((d) => path.join(d, 'POWERPNT.EXE')), lnkRe: /^(microsoft\s+)?powerpoint(\s+\d{4})?\.lnk$/i, uri: 'ms-powerpoint:' },
      outlook: { candidates: officeDirs.map((d) => path.join(d, 'OUTLOOK.EXE')), lnkRe: /^(microsoft\s+)?outlook(\s+\d{4})?\.lnk$/i, uri: 'outlookmail:' },
      publisher: { candidates: officeDirs.map((d) => path.join(d, 'MSPUB.EXE')), lnkRe: /^(microsoft\s+)?publisher(\s+\d{4})?\.lnk$/i, uri: null },
      access: { candidates: officeDirs.map((d) => path.join(d, 'MSACCESS.EXE')), lnkRe: /^(microsoft\s+)?access(\s+\d{4})?\.lnk$/i, uri: null },
      onedrive: {
        candidates: [
          path.join(localApp, 'Microsoft', 'OneDrive', 'OneDrive.exe'),
          path.join(pf, 'Microsoft OneDrive', 'OneDrive.exe'),
          path.join(pf86, 'Microsoft OneDrive', 'OneDrive.exe')
        ],
        lnkRe: /^(microsoft\s+)?onedrive\.lnk$/i,
        uri: 'odopen://'
      }
    };
  };

  function findOfficeStartMenuShortcut(lnkRe) {
    if (!lnkRe) return null;
    const roots = [
      path.join(process.env.ProgramData || 'C:\\ProgramData', 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
      path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs')
    ];
    const scan = (dir, depth = 0) => {
      if (!dir || depth > 2) return null;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const ent of entries) {
          if (ent.isFile() && lnkRe.test(ent.name)) {
            return path.join(dir, ent.name);
          }
        }
        for (const ent of entries) {
          if (ent.isDirectory()) {
            const hit = scan(path.join(dir, ent.name), depth + 1);
            if (hit) return hit;
          }
        }
      } catch {
        // ignore inaccessible
      }
      return null;
    };
    for (const r of roots) {
      const hit = scan(r, 0);
      if (hit) return hit;
    }
    return null;
  }

  function resolveOfficeExe(appKey) {
    const map = getOfficeAppMap();
    const entry = map[String(appKey || '').toLowerCase()];
    if (!entry) return { entry: null, exe: null };
    for (const full of entry.candidates) {
      try {
        if (full && fs.existsSync(full)) return { entry, exe: full };
      } catch {
        // skip
      }
    }
    return { entry, exe: null };
  }

  let officeIconsCache = null;
  ipcMain.handle('office:icons', async () => {
    if (officeIconsCache) return officeIconsCache;
    const keys = ['word', 'excel', 'powerpoint', 'outlook', 'onedrive', 'publisher', 'access'];
    const LOGO_PREFIX = {
      word: 'WinWordLogo',
      excel: 'ExcelLogo',
      powerpoint: 'PowerPntLogo',
      outlook: 'OutlookLogo',
      publisher: 'PubLogo',
      access: 'MsAccessLogo',
      onedrive: 'OneDriveLogo'
    };
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const logoDirs = [
      path.join(pf, 'Microsoft Office', 'root', 'Office16', 'LogoImages'),
      path.join(pf86, 'Microsoft Office', 'root', 'Office16', 'LogoImages'),
      path.join(pf, 'Microsoft Office', 'Office16', 'LogoImages'),
      path.join(pf86, 'Microsoft Office', 'Office16', 'LogoImages')
    ];

    const out = {};
    for (const k of keys) {
      // 1. Prefer official crisp high-res PNG from Microsoft Office LogoImages folder
      const prefix = LOGO_PREFIX[k];
      let foundPng = null;
      if (prefix) {
        for (const dir of logoDirs) {
          for (const suffix of ['.scale-180.png', '.scale-140.png', '.scale-100.png', 'Small.scale-180.png']) {
            const p = path.join(dir, `${prefix}${suffix}`);
            try {
              if (fs.existsSync(p)) { foundPng = p; break; }
            } catch {}
          }
          if (foundPng) break;
        }
      }
      if (foundPng) {
        try {
          const buf = fs.readFileSync(foundPng);
          out[k] = `data:image/png;base64,${buf.toString('base64')}`;
          continue;
        } catch {}
      }

      // 2. Fallback: OneDrive / installed app exe icon via Electron native API
      const { exe } = resolveOfficeExe(k);
      if (exe) {
        try {
          const img = await app.getFileIcon(exe, { size: 'large' });
          if (img && !img.isEmpty()) out[k] = img.toDataURL();
        } catch {}
      }
    }
    officeIconsCache = out;
    return out;
  });

  ipcMain.handle('office:launch', async (_e, appKey) => {
    const { entry, exe } = resolveOfficeExe(appKey);
    if (!entry) return { ok: false, error: 'Aplikasi Office tidak dikenal.' };

    if (exe) {
      try {
        const child = spawn(exe, [], { detached: true, stdio: 'ignore' });
        child.unref();
        return { ok: true, launched: exe };
      } catch {
        // try Start Menu shortcut fallback
      }
    }

    const shortcut = findOfficeStartMenuShortcut(entry.lnkRe);
    if (shortcut) {
      const err = await shell.openPath(shortcut);
      if (!err) return { ok: true, launched: shortcut };
    }

    if (entry.uri) {
      try {
        await shell.openExternal(entry.uri);
        return { ok: true, launched: entry.uri };
      } catch {
        // fallback below
      }
    }

    return { ok: false, error: `${appKey} belum terpasang di komputer ini.` };
  });

  // Fast Windows Installed App Scanner (Start Menu + Desktop — 100% pure Node fs, zero PowerShell!)
  let appsListCache = { ts: 0, list: [] };
  ipcMain.handle('apps:list', () => {
    const now = Date.now();
    if (appsListCache.list.length > 0 && now - appsListCache.ts < 60000) {
      return appsListCache.list;
    }

    const roots = [
      { dir: path.join(process.env.ProgramData || 'C:\\ProgramData', 'Microsoft', 'Windows', 'Start Menu', 'Programs'), source: 'Start Menu' },
      { dir: path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs'), source: 'Start Menu' },
      { dir: getDesktopPath(), source: 'Desktop' }
    ];
    const skipRe = /uninstall|readme|help|manual|website|changelog|documentation|release notes|license|faq|reset\s+settings|safe\s+mode/i;
    const seen = new Set();
    const out = [];

    const scan = (dir, source, depth = 0) => {
      if (!dir || depth > 3) return;
      try {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) {
            scan(full, source, depth + 1);
          } else {
            const ext = path.extname(ent.name).toLowerCase();
            if (ext !== '.lnk' && ext !== '.exe' && ext !== '.url') continue;
            const cleanName = ent.name.replace(/\.(lnk|exe|url)$/i, '').trim();
            if (!cleanName || skipRe.test(cleanName)) continue;
            const key = cleanName.toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ name: cleanName, path: full, source });
          }
        }
      } catch {
        // ignore inaccessible dirs
      }
    };

    for (const r of roots) scan(r.dir, r.source, 0);
    out.sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
    appsListCache = { ts: now, list: out };
    return out;
  });

  ipcMain.handle('image:convert', async (_e, { filePaths, targetFormat, outputDir }) => {
    return getImageConverter().convertImages(filePaths, targetFormat, outputDir);
  });

  // Offline AI Image Background Remover (ONNX neural segmentation, lazy-loaded!)
  ipcMain.handle('bgrm:remove', async (_e, { filePath, model }) => {
    return getBgRemover().removeBgFromFile(filePath, {
      model: model || 'medium',
      onProgress: (pct, msg) => {
        if (launcherWindow && !launcherWindow.isDestroyed()) {
          launcherWindow.webContents.send('bgrm:progress', { pct, msg });
        }
      }
    });
  });

  ipcMain.handle('bgrm:save', async (_e, payload) => {
    return getBgRemover().saveBgRemovedImage(payload);
  });

  // Graphics Studio: Compress, Resize/Crop, QR Code Generator (lazy-loaded!)
  ipcMain.handle('gfx:compress', (_e, payload) => getGfxTools().compressImages(payload));
  ipcMain.handle('gfx:resize', (_e, payload) => getGfxTools().resizeImages(payload));
  ipcMain.handle('gfx:qr-gen', (_e, payload) => getGfxTools().generateQrDataUrl(payload));
  ipcMain.handle('gfx:qr-save', (_e, payload) => getGfxTools().saveQrPng(payload));

  // Utility Studio: System Info & Quick Safe Windows Actions (zero PowerShell!)
  ipcMain.handle('util:sys-info', () => {
    const cpus = os.cpus() || [];
    const totalGb = os.totalmem() / (1024 ** 3);
    const freeGb = os.freemem() / (1024 ** 3);
    const usedGb = totalGb - freeGb;
    const nets = os.networkInterfaces();
    let localIp = 'Offline / -';
    for (const name of Object.keys(nets)) {
      for (const iface of nets[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal) {
          localIp = iface.address;
          break;
        }
      }
      if (localIp !== 'Offline / -') break;
    }
    const model = cpus[0]?.model?.trim() || 'Unknown CPU';
    const threads = cpus.length;
    // Detect real physical cores cleanly without spawning PowerShell/wmic (removed in Win 11 24H2+)
    let physicalCores = null;
    if (/ryzen\s+[3579]\b|threadripper|epyc/i.test(model) && threads >= 4 && threads % 2 === 0) {
      physicalCores = threads / 2;
    } else if (/intel.*core.*i[3579]-([1-9]\d{3}|1[01]\d{3})/i.test(model) && !/i5-9|i5-8|i3-[67]/i.test(model) && threads >= 4 && threads % 2 === 0) {
      physicalCores = threads / 2;
    }
    return {
      hostname: os.hostname(),
      platform: `Windows ${os.release()} (${os.arch()})`,
      cpuModel: model,
      cpuCores: physicalCores || threads,
      cpuIsPhysical: physicalCores !== null,
      cpuThreads: threads,
      ramUsedGb: usedGb.toFixed(1),
      ramTotalGb: totalGb.toFixed(1),
      uptimeSec: os.uptime(),
      localIp
    };
  });

  ipcMain.handle('util:power-action', (_e, action) => {
    const a = String(action || '').toLowerCase();
    try {
      if (a === 'shutdown') spawn('shutdown', ['/s', '/t', '0'], { detached: true, stdio: 'ignore' }).unref();
      else if (a === 'restart') spawn('shutdown', ['/r', '/t', '0'], { detached: true, stdio: 'ignore' }).unref();
      else if (a === 'lock') spawn('rundll32.exe', ['user32.dll,LockWorkStation'], { detached: true, stdio: 'ignore' }).unref();
      else if (a === 'sleep') spawn('rundll32.exe', ['powrprof.dll,SetSuspendState', '0,1,0'], { detached: true, stdio: 'ignore' }).unref();
      else return { ok: false, error: 'Aksi tidak dikenal.' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('util:quick-tool', (_e, tool) => {
    const t = String(tool || '').toLowerCase();
    return new Promise((resolve) => {
      if (t === 'flushdns') {
        const proc = spawn('ipconfig', ['/flushdns'], { windowsHide: true });
        proc.on('close', (code) => resolve({ ok: code === 0, msg: code === 0 ? 'DNS Cache berhasil dibersihkan!' : `Gagal (kode ${code})` }));
        proc.on('error', (e) => resolve({ ok: false, msg: e.message }));
      } else if (t === 'taskmgr') {
        spawn('taskmgr.exe', [], { detached: true, stdio: 'ignore' }).unref();
        resolve({ ok: true, msg: 'Membuka Task Manager...' });
      } else if (t === 'recycle') {
        spawn('explorer.exe', ['shell:RecycleBinFolder'], { detached: true, stdio: 'ignore' }).unref();
        resolve({ ok: true, msg: 'Membuka Recycle Bin...' });
      } else if (t === 'winsettings') {
        shell.openExternal('ms-settings:').then(() => resolve({ ok: true, msg: 'Membuka Pengaturan Windows...' }));
      } else {
        resolve({ ok: false, msg: 'Tool tidak dikenal.' });
      }
    });
  });

  // Video Split / Cut Studio with optional Audio Fade In / Fade Out (via local ffmpeg)
  ipcMain.handle('media:cut-video', (_e, { inputPath, startSec, endSec, fadeInSec = 0, fadeOutSec = 0, precise = true, outputDir = null }) => {
    return new Promise((resolve, reject) => {
      const { ffmpegPath } = getToolStatus();
      if (!ffmpegPath) return reject(new Error('ffmpeg belum terpasang. Install: winget install yt-dlp.FFmpeg'));
      if (!inputPath || !fs.existsSync(inputPath)) return reject(new Error('File video tidak ditemukan.'));

      const start = Math.max(0, Number(startSec) || 0);
      const end = Number(endSec);
      if (!Number.isFinite(end) || end <= start) {
        return reject(new Error('Waktu selesai harus lebih besar dari waktu mulai.'));
      }
      const duration = end - start;
      const fIn = Math.max(0, Math.min(duration / 2, Number(fadeInSec) || 0));
      const fOut = Math.max(0, Math.min(duration / 2, Number(fadeOutSec) || 0));
      const needAudioFade = fIn > 0 || fOut > 0;
      const useReencode = precise || needAudioFade;

      const destDir = outputDir || path.dirname(inputPath);
      const base = path.basename(inputPath, path.extname(inputPath));
      let outPath = path.join(destDir, `${base}-cut.mp4`);
      let idx = 1;
      while (fs.existsSync(outPath)) {
        outPath = path.join(destDir, `${base}-cut-${idx}.mp4`);
        idx++;
      }

      const args = ['-y', '-ss', String(start), '-i', inputPath, '-t', String(duration)];
      if (useReencode) {
        args.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p');
        if (needAudioFade) {
          const af = [];
          if (fIn > 0) af.push(`afade=t=in:st=0:d=${fIn.toFixed(2)}`);
          if (fOut > 0) af.push(`afade=t=out:st=${Math.max(0, duration - fOut).toFixed(2)}:d=${fOut.toFixed(2)}`);
          args.push('-af', af.join(','));
        }
        args.push('-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart');
      } else {
        args.push('-c', 'copy', '-movflags', '+faststart');
      }
      args.push(outPath);

      const proc = spawn(ffmpegPath, args, { windowsHide: true });
      let lastErr = '';
      proc.stderr.on('data', (c) => {
        const s = c.toString('utf-8').trim();
        if (s) lastErr = s.split(/\r?\n/).pop();
      });
      proc.on('close', (code) => {
        if (code === 0 && fs.existsSync(outPath)) {
          resolve({ outPath, duration });
        } else {
          reject(new Error(lastErr || `ffmpeg gagal (kode ${code})`));
        }
      });
      proc.on('error', (err) => reject(err));
    });
  });

  ipcMain.handle('doc:images-to-pdf', async (_e, { filePaths, outputDir }) => {
    return getDocConverter().imagesToPdf(filePaths, outputDir || null);
  });

  ipcMain.handle('doc:merge-pdfs', async (_e, { filePaths, outputDir }) => {
    return getDocConverter().mergePdfs(filePaths, outputDir || null);
  });

  ipcMain.handle('doc:split-pdf', async (_e, { filePath, outputDir }) => {
    return getDocConverter().splitPdf(filePath, outputDir || null);
  });

  ipcMain.handle('doc:pdf-to-docx', async (_e, { filePath, outputDir }) => {
    return getDocConverter().pdfToDocx(filePath, outputDir || null);
  });

  ipcMain.handle('doc:pdf-to-txt', async (_e, { filePath, outputDir }) => {
    return getDocConverter().pdfToTxt(filePath, outputDir || null);
  });

  ipcMain.handle('doc:pdf-to-xlsx', async (_e, { filePath, outputDir }) => {
    return getDocConverter().pdfToXlsx(filePath, outputDir || null);
  });

  ipcMain.handle('doc:convert', async (_e, { filePath, targetFormat, outputDir }) => {
    return getDocConverter().convertDocument(filePath, targetFormat, outputDir || null);
  });

  ipcMain.handle('desktop:list', async () => {
    return listDesktopItems();
  });

  ipcMain.handle('desktop:list-dir', async (_e, dirPath) => {
    return listDirectory(dirPath);
  });

  ipcMain.handle('desktop:auto-sort', async (_e, options) => {
    return autoSortDesktop(options || {});
  });

  ipcMain.handle('desktop:undo-sort', async () => {
    return undoLastSort();
  });

  const iconCacheFile = path.join(app.getPath('userData'), 'icon-cache.json');
  const iconCache = new Map();
  let saveCacheTimer = null;

  // Load persistent icon cache from disk on startup
  try {
    const raw = JSON.parse(fs.readFileSync(iconCacheFile, 'utf-8'));
    for (const [k, v] of Object.entries(raw || {})) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        iconCache.set(k, v);
      }
    }
  } catch {
    // no cache yet
  }

  function scheduleSaveIconCache() {
    clearTimeout(saveCacheTimer);
    saveCacheTimer = setTimeout(() => {
      try {
        const obj = {};
        for (const [k, v] of iconCache.entries()) obj[k] = v;
        fs.writeFileSync(iconCacheFile, JSON.stringify(obj), 'utf-8');
      } catch {
        // ignore write error
      }
    }, 500);
  }

  function expandWinEnv(p) {
    if (!p) return '';
    return p.replace(/%([^%]+)%/g, (_, name) => process.env[name] || `%${name}%`).trim();
  }

  function stripIconIndex(p) {
    if (!p) return '';
    return p.replace(/,\s*-?\d+$/, '').trim();
  }

  function resolveShortcutIconPath(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.lnk') {
      try {
        const info = shell.readShortcutLink(filePath);
        const iconPath = stripIconIndex(expandWinEnv(info.icon));
        const targetPath = expandWinEnv(info.target);

        if (iconPath && path.extname(iconPath).toLowerCase() === '.ico' && fs.existsSync(iconPath)) {
          return iconPath;
        }
        if (targetPath && fs.existsSync(targetPath)) {
          return targetPath;
        }
        if (iconPath && fs.existsSync(iconPath)) {
          return iconPath;
        }
      } catch {
        // fallback to original path
      }
    } else if (ext === '.url') {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const match = content.match(/^IconFile=(.+)$/im);
        if (match) {
          const icoPath = stripIconIndex(expandWinEnv(match[1]));
          if (icoPath && fs.existsSync(icoPath)) return icoPath;
        }
      } catch {
        // fallback
      }
    }
    return filePath;
  }

  function getCacheKey(filePath) {
    try {
      const stat = fs.statSync(filePath);
      return `v2|${filePath}|${Math.floor(stat.mtimeMs)}`;
    } catch {
      return `v2|${filePath}`;
    }
  }

  // Pure in-process icon extraction (NO powershell.exe, NO base64, AV-friendly!)
  async function fetchIconDataUrl(filePath) {
    const key = getCacheKey(filePath);
    if (iconCache.has(key)) return iconCache.get(key);

    try {
      const resolved = resolveShortcutIconPath(filePath);
      let dataUrl = null;

      if (path.extname(resolved).toLowerCase() === '.ico' && fs.existsSync(resolved)) {
        const img = nativeImage.createFromPath(resolved);
        if (!img.isEmpty()) dataUrl = img.toDataURL();
      }

      if (!dataUrl && fs.existsSync(resolved)) {
        const icon = await app.getFileIcon(resolved, { size: 'large' });
        if (icon && !icon.isEmpty()) dataUrl = icon.toDataURL();
      }

      // Final fallback to the original path itself
      if (!dataUrl && resolved !== filePath && fs.existsSync(filePath)) {
        const icon = await app.getFileIcon(filePath, { size: 'large' });
        if (icon && !icon.isEmpty()) dataUrl = icon.toDataURL();
      }

      if (dataUrl) {
        iconCache.set(key, dataUrl);
        scheduleSaveIconCache();
      }
      return dataUrl;
    } catch {
      return null;
    }
  }

  ipcMain.handle('desktop:get-file-icons-batch', async (_e, filePaths) => {
    const result = {};
    const list = (filePaths || []).filter(Boolean);
    for (const filePath of list) {
      const dataUrl = await fetchIconDataUrl(filePath);
      if (dataUrl) result[filePath] = dataUrl;
    }
    return result;
  });

  ipcMain.handle('desktop:get-file-icon', async (_e, filePath) => {
    if (!filePath) return null;
    return fetchIconDataUrl(filePath);
  });

  ipcMain.handle('shell:open-path', async (_e, targetPath) => {
    const err = await shell.openPath(targetPath);
    return { ok: !err, error: err || null };
  });

  ipcMain.handle('shell:show-in-folder', (_e, targetPath) => {
    shell.showItemInFolder(targetPath);
    return { ok: true };
  });

  ipcMain.handle('shell:open-desktop-folder', async () => {
    const err = await shell.openPath(getDesktopPath());
    return { ok: !err, error: err || null };
  });

  ipcMain.handle('fs:props', async (_e, targetPath) => {
    const stat = await fs.promises.stat(targetPath);
    const parsed = path.parse(targetPath);
    return {
      name: parsed.base,
      path: targetPath,
      dir: parsed.dir,
      ext: stat.isDirectory() ? 'Folder' : (parsed.ext || 'File'),
      isDirectory: stat.isDirectory(),
      size: stat.size,
      createdMs: stat.birthtimeMs,
      modifiedMs: stat.mtimeMs
    };
  });

  ipcMain.handle('fs:delete', async (_e, targetPath) => {
    await shell.trashItem(targetPath);
    return { ok: true };
  });

  async function getUniquePastePath(destDir, baseName) {
    const parsed = path.parse(baseName);
    let candidate = path.join(destDir, baseName);
    let counter = 1;
    while (fs.existsSync(candidate)) {
      candidate = path.join(destDir, `${parsed.name} (${counter})${parsed.ext}`);
      counter++;
    }
    return candidate;
  }

  ipcMain.handle('fs:paste', async (_e, { mode, srcPath, destDir }) => {
    if (!srcPath || !destDir) throw new Error('Path tidak valid.');
    if (!fs.existsSync(srcPath)) throw new Error('File sumber sudah tidak ditemukan.');

    const baseName = path.basename(srcPath);
    const targetPath = await getUniquePastePath(destDir, baseName);

    if (mode === 'copy') {
      await fs.promises.cp(srcPath, targetPath, { recursive: true });
      return { ok: true, targetPath, mode: 'copy' };
    }

    if (mode === 'cut') {
      const sameLocation = path.resolve(path.dirname(srcPath)).toLowerCase() === path.resolve(destDir).toLowerCase();
      if (sameLocation) return { ok: true, targetPath: srcPath, mode: 'cut', skipped: true };
      try {
        await fs.promises.rename(srcPath, targetPath);
      } catch {
        // Cross-drive fallback
        await fs.promises.cp(srcPath, targetPath, { recursive: true });
        await fs.promises.rm(srcPath, { recursive: true, force: true });
      }
      return { ok: true, targetPath, mode: 'cut' };
    }

    throw new Error('Mode paste tidak valid.');
  });

  // Rename file/folder
  ipcMain.handle('fs:rename', async (_e, { targetPath, newName }) => {
    const clean = String(newName || '').trim();
    if (!clean) throw new Error('Nama tidak boleh kosong.');
    if (/[<>:"/\\|?*]/.test(clean)) throw new Error('Nama mengandung karakter tidak valid.');
    const dir = path.dirname(targetPath);
    const dest = path.join(dir, clean);
    if (path.resolve(dest).toLowerCase() === path.resolve(targetPath).toLowerCase()) {
      return { ok: true, newPath: targetPath };
    }
    if (fs.existsSync(dest)) throw new Error('Nama tersebut sudah digunakan di folder ini.');
    await fs.promises.rename(targetPath, dest);
    return { ok: true, newPath: dest };
  });

  // Create new folder
  ipcMain.handle('fs:mkdir', async (_e, { parentDir, folderName }) => {
    const clean = String(folderName || '').trim();
    if (!clean) throw new Error('Nama folder tidak boleh kosong.');
    if (/[<>:"/\\|?*]/.test(clean)) throw new Error('Nama folder mengandung karakter tidak valid.');
    const target = await getUniquePastePath(parentDir, clean);
    await fs.promises.mkdir(target, { recursive: true });
    return { ok: true, folderPath: target };
  });

  // Custom wallpaper picker
  ipcMain.handle('dialog:pick-wallpaper', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Gambar Wallpaper',
      properties: ['openFile'],
      filters: [
        { name: 'Gambar', extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif', 'avif'] }
      ]
    });
    return res.canceled ? null : res.filePaths[0] || null;
  });

  // Lightweight pure Node.js CPU & RAM monitor (AV-friendly)
  let prevCpuSnapshot = getCpuSnapshot();
  function getCpuSnapshot() {
    let idle = 0;
    let total = 0;
    for (const cpu of os.cpus()) {
      for (const type of Object.keys(cpu.times)) total += cpu.times[type];
      idle += cpu.times.idle;
    }
    return { idle, total };
  }

  ipcMain.handle('sys:stats', () => {
    const curr = getCpuSnapshot();
    const idleDiff = curr.idle - prevCpuSnapshot.idle;
    const totalDiff = curr.total - prevCpuSnapshot.total;
    prevCpuSnapshot = curr;
    const cpuPct = totalDiff > 0 ? Math.round((1 - idleDiff / totalDiff) * 100) : 0;

    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const ramPct = Math.round((usedMem / totalMem) * 100);
    const usedGb = (usedMem / (1024 ** 3)).toFixed(1);
    const totalGb = (totalMem / (1024 ** 3)).toFixed(0);

    return {
      cpuPct: Math.max(0, Math.min(100, cpuPct)),
      ramPct: Math.max(0, Math.min(100, ramPct)),
      ramUsedGb: usedGb,
      ramTotalGb: totalGb
    };
  });

  // Safe temperature reader (checks optional local LibreHardwareMonitor JSON API on :8085 — zero PowerShell/AV triggers!)
  ipcMain.handle('sys:temp', async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 800);
      const res = await fetch('http://127.0.0.1:8085/data.json', { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) return { tempC: null, source: null };
      const data = await res.json();

      function findCpuTemp(node) {
        if (!node) return null;
        if (
          typeof node.Text === 'string' &&
          /cpu package|core average|cpu core|package/i.test(node.Text) &&
          typeof node.Value === 'string' &&
          node.Value.includes('°C')
        ) {
          const num = parseFloat(node.Value.replace(',', '.'));
          if (Number.isFinite(num)) return Math.round(num);
        }
        if (Array.isArray(node.Children)) {
          for (const child of node.Children) {
            const found = findCpuTemp(child);
            if (found !== null) return found;
          }
        }
        return null;
      }

      const tempC = findCpuTemp(data);
      return { tempC, source: tempC !== null ? 'LibreHardwareMonitor' : null };
    } catch {
      return { tempC: null, source: null };
    }
  });

  // Settings / Config IPC
  ipcMain.handle('settings:get', () => {
    const s = loadSettings();
    try {
      const login = app.getLoginItemSettings();
      s.autoStart = !!login.openAtLogin;
    } catch {
      // keep saved value
    }
    return s;
  });

  ipcMain.handle('display:list', () => {
    const primary = screen.getPrimaryDisplay();
    return screen.getAllDisplays().map((d, idx) => ({
      id: String(d.id),
      index: idx + 1,
      width: d.bounds.width,
      height: d.bounds.height,
      isPrimary: d.id === primary.id,
      label: d.label || `Monitor ${idx + 1}`
    }));
  });

  ipcMain.handle('settings:set', (_e, patch) => {
    const next = saveSettings(patch);
    if (typeof patch?.autoStart === 'boolean') {
      try {
        app.setLoginItemSettings({
          openAtLogin: patch.autoStart,
          path: process.execPath,
          args: app.isPackaged ? [] : [app.getAppPath()]
        });
      } catch {
        // ignore if OS denies
      }
    }
    if (patch?.displayId !== undefined) {
      moveLauncherToTargetDisplay();
    }
    return next;
  });

  ipcMain.handle('icon:clear-cache', () => {
    iconCache.clear();
    try {
      if (fs.existsSync(iconCacheFile)) fs.unlinkSync(iconCacheFile);
    } catch {
      // ignore
    }
    return { ok: true };
  });

  // Detect common installed browsers (pure fs.existsSync, zero PowerShell)
  function detectBrowsers() {
    const localAppData = process.env.LOCALAPPDATA || '';
    const progFiles = process.env.ProgramFiles || 'C:\\Program Files';
    const progFiles86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';

    const candidates = [
      { id: 'chrome', name: 'Chrome', paths: [path.join(progFiles, 'Google/Chrome/Application/chrome.exe'), path.join(progFiles86, 'Google/Chrome/Application/chrome.exe'), path.join(localAppData, 'Google/Chrome/Application/chrome.exe')] },
      { id: 'edge', name: 'Edge', paths: [path.join(progFiles86, 'Microsoft/Edge/Application/msedge.exe'), path.join(progFiles, 'Microsoft/Edge/Application/msedge.exe')] },
      { id: 'firefox', name: 'Firefox', paths: [path.join(progFiles, 'Mozilla Firefox/firefox.exe'), path.join(progFiles86, 'Mozilla Firefox/firefox.exe'), path.join(getDesktopPath(), 'Firefox.exe'), path.join(getDesktopPath(), 'Shortcut/Firefox.exe')] },
      { id: 'brave', name: 'Brave', paths: [path.join(progFiles, 'BraveSoftware/Brave-Browser/Application/brave.exe'), path.join(progFiles86, 'BraveSoftware/Brave-Browser/Application/brave.exe'), path.join(localAppData, 'BraveSoftware/Brave-Browser/Application/brave.exe')] }
    ];

    const found = [];
    for (const c of candidates) {
      const exe = c.paths.find((p) => p && fs.existsSync(p));
      if (exe) found.push({ id: c.id, name: c.name, path: exe });
    }
    return found;
  }

  ipcMain.handle('browser:list', () => detectBrowsers());

  ipcMain.handle('browser:pick', async () => {
    const res = await dialog.showOpenDialog(launcherWindow, {
      title: 'Pilih Aplikasi Browser (.exe)',
      properties: ['openFile'],
      filters: [{ name: 'Executable', extensions: ['exe'] }]
    });
    return res.canceled ? null : res.filePaths[0] || null;
  });

  ipcMain.handle('browser:open-url', async (_e, { url, browserPath }) => {
    let targetUrl = String(url || '').trim();
    if (!targetUrl) throw new Error('URL kosong.');
    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = `https://${targetUrl}`;

    if (browserPath && fs.existsSync(browserPath)) {
      const child = spawn(browserPath, [targetUrl], {
        detached: true,
        stdio: 'ignore'
      });
      child.unref();
      return { ok: true, url: targetUrl };
    }

    await shell.openExternal(targetUrl);
    return { ok: true, url: targetUrl };
  });

  // YouTube Downloader Queue Manager
  dlManager = new YtDownloadManager((queue) => {
    if (launcherWindow && !launcherWindow.isDestroyed()) {
      launcherWindow.webContents.send('ytdl:queue-updated', queue);
    }
  });

  ipcMain.handle('ytdl:status', () => getToolStatus());
  ipcMain.handle('ytdl:inspect', (_e, url) => fetchPlaylistEntries(url));
  ipcMain.handle('ytdl:queue', () => dlManager.getPublicQueue());
  ipcMain.handle('ytdl:default-dir', () => app.getPath('downloads'));
  ipcMain.handle('ytdl:enqueue', (_e, payload) => dlManager.enqueue(payload));
  ipcMain.handle('ytdl:cancel', (_e, jobId) => dlManager.cancelJob(jobId));
  ipcMain.handle('ytdl:pause', (_e, jobId) => dlManager.pauseJob(jobId));
  ipcMain.handle('ytdl:resume', (_e, jobId) => dlManager.resumeJob(jobId));
  ipcMain.handle('ytdl:redownload', (_e, jobId) => dlManager.redownloadJob(jobId));
  ipcMain.handle('ytdl:remove', (_e, jobId) => dlManager.removeJob(jobId));
  ipcMain.handle('ytdl:clear-finished', () => dlManager.clearFinished());

  // Weather (Open-Meteo) & Prayer Times (AlAdhan KEMENAG RI method=20) — zero API key!
  async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  ipcMain.handle('info:autolocate', async () => {
    try {
      const d = await fetchJsonWithTimeout('https://ipwho.is/', 6000);
      if (d && d.success !== false && Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude))) {
        return {
          name: d.city || d.region || 'Jakarta',
          admin: d.region && d.region !== d.city ? d.region : (d.country || 'Indonesia'),
          lat: Number(d.latitude),
          lon: Number(d.longitude),
          auto: true
        };
      }
    } catch {
      // fallback below
    }
    return { name: 'Jakarta', admin: 'DKI Jakarta', lat: -6.2088, lon: 106.8456, auto: true };
  });

  ipcMain.handle('info:search-city', async (_e, query) => {
    const q = String(query || '').trim();
    if (q.length < 2) return [];
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=id&format=json`;
      const d = await fetchJsonWithTimeout(url, 7000);
      return (d?.results || []).map((r) => ({
        name: r.name,
        admin: [r.admin1, r.country].filter(Boolean).join(', '),
        lat: r.latitude,
        lon: r.longitude
      }));
    } catch {
      return [];
    }
  });

  ipcMain.handle('info:weather-prayer', async (_e, { lat, lon }) => {
    const la = Number(lat);
    const lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) {
      throw new Error('Koordinat tidak valid.');
    }

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
    const prayerUrl = `https://api.aladhan.com/v1/timings?latitude=${la}&longitude=${lo}&method=20`;

    const [wRes, pRes] = await Promise.allSettled([
      fetchJsonWithTimeout(weatherUrl, 8000),
      fetchJsonWithTimeout(prayerUrl, 8000)
    ]);

    return {
      weather: wRes.status === 'fulfilled' ? wRes.value : null,
      prayer: pRes.status === 'fulfilled' ? pRes.value?.data || null : null
    };
  });
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => showLauncher());

  app.whenReady().then(async () => {
    registerIpc();
    createLauncherWindow();
    await setupTray();
    setupDesktopWatcher();

    // Global shortcut to summon standalone Mini Converter from any app!
    globalShortcut.register('CommandOrControl+Shift+C', () => {
      toggleMiniConverterWindow();
    });
  });

  app.on('before-quit', () => {
    isQuitting = true;
    globalShortcut.unregisterAll();
    if (desktopWatcher) desktopWatcher.close();
  });

  app.on('window-all-closed', (e) => {
    if (!isQuitting) e.preventDefault();
  });
}
