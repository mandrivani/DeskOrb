const path = require('path');
const fs = require('fs/promises');
const { app } = require('electron');

const CATEGORIES = [
  {
    id: 'images',
    label: 'Gambar',
    folder: 'Gambar',
    exts: new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.svg', '.ico', '.tif', '.tiff', '.avif', '.heic'])
  },
  {
    id: 'docs',
    label: 'Dokumen',
    folder: 'Dokumen',
    exts: new Set(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.md', '.csv', '.rtf', '.odt'])
  },
  {
    id: 'media',
    label: 'Media',
    folder: 'Media',
    exts: new Set(['.mp4', '.mkv', '.avi', '.mov', '.webm', '.mp3', '.wav', '.flac', '.m4a', '.ogg'])
  },
  {
    id: 'archives',
    label: 'Arsip',
    folder: 'Arsip',
    exts: new Set(['.zip', '.rar', '.7z', '.tar', '.gz', '.iso'])
  },
  {
    id: 'apps',
    label: 'Aplikasi & Shortcut',
    folder: 'Shortcut',
    exts: new Set(['.lnk', '.url', '.exe', '.msi', '.bat', '.cmd', '.ps1'])
  },
  {
    id: 'folders',
    label: 'Folder',
    folder: null,
    exts: new Set()
  },
  {
    id: 'others',
    label: 'Lainnya',
    folder: 'Lainnya',
    exts: new Set()
  }
];

function getDesktopPath() {
  return app.getPath('desktop');
}

function getUndoFilePath() {
  return path.join(app.getPath('userData'), 'last-sort-undo.json');
}

function classifyEntry(name, isDirectory) {
  if (isDirectory) return 'folders';
  const ext = path.extname(name).toLowerCase();
  for (const cat of CATEGORIES) {
    if (cat.exts.has(ext)) return cat.id;
  }
  return 'others';
}

function getCategoryMeta(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

async function listDirectory(dirPath = null) {
  const desktopPath = getDesktopPath();
  const targetPath = dirPath || desktopPath;
  const entries = await fs.readdir(targetPath, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    const lower = entry.name.toLowerCase();
    if (lower === 'desktop.ini' || lower === 'thumbs.db' || entry.name.startsWith('~$')) {
      continue;
    }
    const fullPath = path.join(targetPath, entry.name);
    let size = 0;
    let mtimeMs = 0;
    try {
      const stat = await fs.stat(fullPath);
      size = stat.size;
      mtimeMs = stat.mtimeMs;
    } catch {
      // skip inaccessible
    }

    const isDirectory = entry.isDirectory();
    const category = classifyEntry(entry.name, isDirectory);
    items.push({
      name: entry.name,
      path: fullPath,
      ext: isDirectory ? '' : path.extname(entry.name).toLowerCase(),
      isDirectory,
      category,
      size,
      mtimeMs
    });
  }

  items.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name, 'id', { sensitivity: 'base' });
  });

  let canUndo = false;
  try {
    await fs.access(getUndoFilePath());
    canUndo = true;
  } catch {
    canUndo = false;
  }

  return {
    desktopPath,
    currentPath: targetPath,
    isRoot: path.resolve(targetPath).toLowerCase() === path.resolve(desktopPath).toLowerCase(),
    categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
    items,
    canUndo
  };
}

async function listDesktopItems() {
  return listDirectory(getDesktopPath());
}

async function getUniqueDestPath(destDir, fileName) {
  const parsed = path.parse(fileName);
  let candidate = path.join(destDir, fileName);
  let counter = 1;
  while (true) {
    try {
      await fs.access(candidate);
      candidate = path.join(destDir, `${parsed.name} (${counter})${parsed.ext}`);
      counter++;
    } catch {
      return candidate;
    }
  }
}

async function autoSortDesktop({ includeShortcuts = false } = {}) {
  const desktopPath = getDesktopPath();
  const entries = await fs.readdir(desktopPath, { withFileTypes: true });
  const moves = [];
  const categoryFolderNames = new Set(
    CATEGORIES.map((c) => c.folder).filter(Boolean).map((n) => n.toLowerCase())
  );

  for (const entry of entries) {
    if (entry.isDirectory()) continue;
    const lower = entry.name.toLowerCase();
    if (lower === 'desktop.ini' || lower === 'thumbs.db' || entry.name.startsWith('~$')) {
      continue;
    }
    if (categoryFolderNames.has(lower)) continue;

    const categoryId = classifyEntry(entry.name, false);
    if (categoryId === 'apps' && !includeShortcuts) {
      continue;
    }

    const meta = getCategoryMeta(categoryId);
    if (!meta.folder) continue;

    const targetDir = path.join(desktopPath, meta.folder);
    await fs.mkdir(targetDir, { recursive: true });
    const srcPath = path.join(desktopPath, entry.name);
    const destPath = await getUniqueDestPath(targetDir, entry.name);

    await fs.rename(srcPath, destPath);
    moves.push({ from: srcPath, to: destPath, category: meta.folder });
  }

  if (moves.length > 0) {
    await fs.writeFile(
      getUndoFilePath(),
      JSON.stringify({ timestamp: Date.now(), moves }, null, 2),
      'utf-8'
    );
  }

  return { movedCount: moves.length, moves };
}

async function undoLastSort() {
  const undoFile = getUndoFilePath();
  const raw = await fs.readFile(undoFile, 'utf-8');
  const data = JSON.parse(raw);
  const moves = Array.isArray(data.moves) ? data.moves : [];
  let restoredCount = 0;

  for (let i = moves.length - 1; i >= 0; i--) {
    const { from, to } = moves[i];
    try {
      await fs.access(to);
      await fs.rename(to, from);
      restoredCount++;
    } catch {
      // ignore if user already moved/deleted it
    }
  }

  await fs.unlink(undoFile).catch(() => {});
  return { restoredCount };
}

module.exports = {
  getDesktopPath,
  listDirectory,
  listDesktopItems,
  autoSortDesktop,
  undoLastSort
};
