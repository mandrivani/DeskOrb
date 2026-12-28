const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('deskorb', {
  getPathForFile: (file) => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return file.path || '';
    }
  },

  // Launcher window controls
  hideLauncher: () => ipcRenderer.invoke('window:hide-launcher'),
  minimizeLauncher: () => ipcRenderer.invoke('window:minimize-launcher'),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
  toggleWinTaskbar: () => ipcRenderer.invoke('sys:toggle-win-taskbar'),
  toggleYt: () => ipcRenderer.invoke('window:toggle-yt'),
  toggleMiniConverter: () => ipcRenderer.invoke('window:toggle-mini-converter'),
  moveMiniBy: (dx, dy) => ipcRenderer.send('window:move-mini-by', { dx, dy }),
  setMiniShape: (mode) => ipcRenderer.send('window:set-mini-shape', mode),
  pickMusicFiles: () => ipcRenderer.invoke('music:pick-files'),
  pickMusicFolder: () => ipcRenderer.invoke('music:pick-folder'),
  pickMovieFiles: () => ipcRenderer.invoke('movie:pick-files'),
  pickMovieFolder: () => ipcRenderer.invoke('movie:pick-folder'),
  cutVideo: (payload) => ipcRenderer.invoke('media:cut-video', payload),
  ytSetVisible: (visible, bounds) => ipcRenderer.invoke('yt:set-visible', { visible, bounds }),
  ytSetBounds: (bounds) => ipcRenderer.send('yt:set-bounds', bounds),
  ytControl: (payload) => ipcRenderer.invoke('yt:control', payload),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  checkUpdate: () => ipcRenderer.invoke('app:check-update'),

  // Image converter
  convertImages: (filePaths, targetFormat, outputDir) =>
    ipcRenderer.invoke('image:convert', { filePaths, targetFormat, outputDir }),
  bgrmRemove: (filePath, model) =>
    ipcRenderer.invoke('bgrm:remove', { filePath, model }),
  bgrmSave: (payload) =>
    ipcRenderer.invoke('bgrm:save', payload),
  gfxCompress: (payload) => ipcRenderer.invoke('gfx:compress', payload),
  gfxResize: (payload) => ipcRenderer.invoke('gfx:resize', payload),
  gfxQrGen: (payload) => ipcRenderer.invoke('gfx:qr-gen', payload),
  gfxQrSave: (payload) => ipcRenderer.invoke('gfx:qr-save', payload),
  utilSysInfo: () => ipcRenderer.invoke('util:sys-info'),
  utilPowerAction: (action) => ipcRenderer.invoke('util:power-action', action),
  utilQuickTool: (tool) => ipcRenderer.invoke('util:quick-tool', tool),
  pickImages: () => ipcRenderer.invoke('dialog:pick-images'),
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  pickApp: () => ipcRenderer.invoke('dialog:pick-app'),
  launchOffice: (appKey) => ipcRenderer.invoke('office:launch', appKey),
  listApps: () => ipcRenderer.invoke('apps:list'),
  getOfficeIcons: () => ipcRenderer.invoke('office:icons'),

  // Document converter
  pickDocuments: () => ipcRenderer.invoke('dialog:pick-documents'),
  imagesToPdf: (filePaths, outputDir) => ipcRenderer.invoke('doc:images-to-pdf', { filePaths, outputDir }),
  mergePdfs: (filePaths, outputDir) => ipcRenderer.invoke('doc:merge-pdfs', { filePaths, outputDir }),
  splitPdf: (filePath, outputDir) => ipcRenderer.invoke('doc:split-pdf', { filePath, outputDir }),
  pdfToDocx: (filePath, outputDir) => ipcRenderer.invoke('doc:pdf-to-docx', { filePath, outputDir }),
  pdfToTxt: (filePath, outputDir) => ipcRenderer.invoke('doc:pdf-to-txt', { filePath, outputDir }),
  pdfToXlsx: (filePath, outputDir) => ipcRenderer.invoke('doc:pdf-to-xlsx', { filePath, outputDir }),
  convertDocument: (filePath, targetFormat, outputDir) =>
    ipcRenderer.invoke('doc:convert', { filePath, targetFormat, outputDir }),

  // Desktop Organizer
  listDesktop: () => ipcRenderer.invoke('desktop:list'),
  listDir: (dirPath) => ipcRenderer.invoke('desktop:list-dir', dirPath),
  getFileIcon: (filePath) => ipcRenderer.invoke('desktop:get-file-icon', filePath),
  getFileIconsBatch: (filePaths) => ipcRenderer.invoke('desktop:get-file-icons-batch', filePaths),
  autoSortDesktop: (options) => ipcRenderer.invoke('desktop:auto-sort', options),
  undoSortDesktop: () => ipcRenderer.invoke('desktop:undo-sort'),
  openPath: (targetPath) => ipcRenderer.invoke('shell:open-path', targetPath),
  showInFolder: (targetPath) => ipcRenderer.invoke('shell:show-in-folder', targetPath),
  openDesktopFolder: () => ipcRenderer.invoke('shell:open-desktop-folder'),
  getFileProps: (targetPath) => ipcRenderer.invoke('fs:props', targetPath),
  deleteToTrash: (targetPath) => ipcRenderer.invoke('fs:delete', targetPath),
  pasteItem: (mode, srcPath, destDir) => ipcRenderer.invoke('fs:paste', { mode, srcPath, destDir }),
  renameItem: (targetPath, newName) => ipcRenderer.invoke('fs:rename', { targetPath, newName }),
  createFolder: (parentDir, folderName) => ipcRenderer.invoke('fs:mkdir', { parentDir, folderName }),
  pickWallpaper: () => ipcRenderer.invoke('dialog:pick-wallpaper'),
  getSysStats: () => ipcRenderer.invoke('sys:stats'),
  getCpuTemp: () => ipcRenderer.invoke('sys:temp'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  listDisplays: () => ipcRenderer.invoke('display:list'),
  clearIconCache: () => ipcRenderer.invoke('icon:clear-cache'),
  listBrowsers: () => ipcRenderer.invoke('browser:list'),
  pickBrowser: () => ipcRenderer.invoke('browser:pick'),
  openUrlInBrowser: (url, browserPath) => ipcRenderer.invoke('browser:open-url', { url, browserPath }),

  // YouTube Downloader
  ytdlStatus: () => ipcRenderer.invoke('ytdl:status'),
  ytdlInspect: (url) => ipcRenderer.invoke('ytdl:inspect', url),
  ytdlQueue: () => ipcRenderer.invoke('ytdl:queue'),
  ytdlDefaultDir: () => ipcRenderer.invoke('ytdl:default-dir'),
  ytdlEnqueue: (payload) => ipcRenderer.invoke('ytdl:enqueue', payload),
  ytdlCancel: (jobId) => ipcRenderer.invoke('ytdl:cancel', jobId),
  ytdlPause: (jobId) => ipcRenderer.invoke('ytdl:pause', jobId),
  ytdlResume: (jobId) => ipcRenderer.invoke('ytdl:resume', jobId),
  ytdlRedownload: (jobId) => ipcRenderer.invoke('ytdl:redownload', jobId),
  ytdlRemove: (jobId) => ipcRenderer.invoke('ytdl:remove', jobId),
  ytdlClearFinished: () => ipcRenderer.invoke('ytdl:clear-finished'),

  // Weather & Prayer Times
  infoAutoLocate: () => ipcRenderer.invoke('info:autolocate'),
  infoSearchCity: (query) => ipcRenderer.invoke('info:search-city', query),
  infoWeatherPrayer: (lat, lon) => ipcRenderer.invoke('info:weather-prayer', { lat, lon }),

  // Events
  onYtdlUpdated: (callback) => {
    ipcRenderer.on('ytdl:queue-updated', (_e, queue) => callback(queue));
  },
  onYtNavState: (callback) => {
    ipcRenderer.on('yt:nav-state', (_e, state) => callback(state));
  },
  onBgrmProgress: (callback) => {
    ipcRenderer.on('bgrm:progress', (_e, data) => callback(data));
  },
  onYtToggleUi: (callback) => {
    ipcRenderer.on('yt:toggle-ui', () => callback());
  },
  onDesktopUpdated: (callback) => {
    ipcRenderer.on('desktop:updated', () => callback());
  },
  onFocusSection: (callback) => {
    ipcRenderer.on('launcher:focus-section', (_e, section) => callback(section));
  }
});
