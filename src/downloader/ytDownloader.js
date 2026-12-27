const path = require('path');
const fs = require('fs');
const { spawn, execFileSync } = require('child_process');
const { app } = require('electron');

let idCounter = 1;

function findExecutable(name) {
  const exeName = `${name}.exe`;

  // 1. Check local app bin/ folder first
  const localBin = path.join(app.getAppPath(), 'bin', exeName);
  if (fs.existsSync(localBin)) return localBin;

  // 2. Check common WinGet links directories (works even before Windows PATH refresh!)
  const wingetDirs = [
    'C:\\Program Files\\WinGet\\Links',
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links')
  ];
  for (const dir of wingetDirs) {
    const candidate = path.join(dir, exeName);
    if (fs.existsSync(candidate)) return candidate;
  }

  // 3. Search WinGet Packages folders for yt-dlp / FFmpeg / Gyan.FFmpeg
  const pkgRoots = [
    'C:\\Program Files\\WinGet\\Packages',
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages')
  ];
  for (const root of pkgRoots) {
    if (!fs.existsSync(root)) continue;
    try {
      const entries = fs.readdirSync(root);
      for (const entry of entries) {
        if (!entry.toLowerCase().includes(name.toLowerCase()) && !(name === 'ffmpeg' && entry.toLowerCase().includes('ffmpeg'))) {
          continue;
        }
        const pkgDir = path.join(root, entry);
        // Check direct
        const direct = path.join(pkgDir, exeName);
        if (fs.existsSync(direct)) return direct;
        // Check 1-2 levels deep (e.g. ffmpeg-.../bin/ffmpeg.exe)
        const subEntries = fs.readdirSync(pkgDir, { withFileTypes: true });
        for (const sub of subEntries) {
          if (!sub.isDirectory()) continue;
          const p1 = path.join(pkgDir, sub.name, exeName);
          if (fs.existsSync(p1)) return p1;
          const p2 = path.join(pkgDir, sub.name, 'bin', exeName);
          if (fs.existsSync(p2)) return p2;
        }
      }
    } catch {
      // ignore permission errors
    }
  }

  // 4. Check PATH via Windows 'where'
  try {
    const out = execFileSync('where', [name], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
    const first = out.split(/\r?\n/).map((l) => l.trim()).find(Boolean);
    if (first && fs.existsSync(first)) return first;
  } catch {
    // not found on PATH
  }
  return null;
}

function getToolStatus() {
  const ytdlp = findExecutable('yt-dlp');
  const ffmpeg = findExecutable('ffmpeg');
  return {
    ytdlpPath: ytdlp,
    ffmpegPath: ffmpeg,
    ready: !!ytdlp,
    hasFfmpeg: !!ffmpeg
  };
}

function buildFormatArgs(quality, fps = 'best') {
  if (quality === 'mp3') {
    return ['-x', '--audio-format', 'mp3', '--audio-quality', '0'];
  }
  if (quality === 'm4a') {
    return ['-f', 'bestaudio[acodec^=mp4a]/bestaudio[ext=m4a]/bestaudio/best'];
  }

  const height = Number(quality) || 1080;
  const fpsFilter = fps === '30' ? '[fps<=30]' : fps === '60' ? '[fps<=60]' : '';
  // Universal Car Android / Head Unit / TV compatible: H.264 (avc1) + AAC (mp4a) + faststart MP4
  const fmt = [
    `bestvideo[vcodec^=avc1][height<=${height}]${fpsFilter}+bestaudio[acodec^=mp4a]`,
    `bestvideo[vcodec^=avc1][height<=${height}]${fpsFilter}+bestaudio[ext=m4a]`,
    `bestvideo[vcodec^=avc1][height<=${height}]+bestaudio[acodec^=mp4a]`,
    `best[vcodec^=avc1][height<=${height}]`,
    `bestvideo[height<=${height}]${fpsFilter}+bestaudio`,
    `best[height<=${height}]/best`
  ].join('/');
  return [
    '-f',
    fmt,
    '--merge-output-format',
    'mp4',
    '--postprocessor-args',
    'Merger+ffmpeg:-movflags +faststart'
  ];
}

function fetchPlaylistEntries(url) {
  return new Promise((resolve, reject) => {
    const status = getToolStatus();
    if (!status.ytdlpPath) {
      return reject(new Error('yt-dlp belum terpasang.'));
    }
    const cleanUrl = String(url || '').trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      return reject(new Error('URL tidak valid.'));
    }

    const args = ['--flat-playlist', '--dump-single-json', '--no-warnings', cleanUrl];
    const proc = spawn(status.ytdlpPath, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (c) => { stdout += c.toString('utf-8'); });
    proc.stderr.on('data', (c) => { stderr += c.toString('utf-8'); });
    proc.on('close', (code) => {
      if (code !== 0 || !stdout.trim()) {
        return reject(new Error(stderr.trim().split(/\r?\n/).pop() || 'Gagal membaca daftar playlist.'));
      }
      try {
        const data = JSON.parse(stdout);
        const entries = Array.isArray(data.entries) && data.entries.length > 0
          ? data.entries
              .filter((e) => e && (e.id || e.url))
              .map((e, idx) => ({
                index: idx + 1,
                id: e.id || String(idx),
                title: e.title || `Video ${idx + 1}`,
                url: e.url && /^https?:\/\//i.test(e.url)
                  ? e.url
                  : `https://www.youtube.com/watch?v=${e.id}`,
                duration: e.duration_string || (e.duration ? `${Math.floor(e.duration / 60)}:${String(Math.floor(e.duration % 60)).padStart(2, '0')}` : '')
              }))
          : [{
              index: 1,
              id: data.id || '1',
              title: data.title || cleanUrl,
              url: data.webpage_url || cleanUrl,
              duration: data.duration_string || ''
            }];
        resolve({
          playlistTitle: data.title || 'Playlist',
          isPlaylist: Array.isArray(data.entries) && data.entries.length > 1,
          entries
        });
      } catch (err) {
        reject(new Error(`Gagal mem-parse data playlist: ${err.message}`));
      }
    });
  });
}

class YtDownloadManager {
  constructor(onUpdate) {
    this.onUpdate = onUpdate || (() => {});
    this.queue = [];
    this.activeProc = null;
    this.activeJobId = null;
  }

  getPublicQueue() {
    return this.queue.map(({ _proc, ...rest }) => rest);
  }

  emit() {
    this.onUpdate(this.getPublicQueue());
  }

  enqueue({ url, title = null, quality = '1080', fps = '60', outputDir = null, playlist = false }) {
    const cleanUrl = String(url || '').trim();
    if (!cleanUrl) throw new Error('URL tidak boleh kosong.');
    if (!/^https?:\/\//i.test(cleanUrl)) throw new Error('URL harus diawali http:// atau https://');

    const dest = outputDir || app.getPath('downloads');
    fs.mkdirSync(dest, { recursive: true });

    const job = {
      id: `dl_${Date.now()}_${idCounter++}`,
      url: cleanUrl,
      title: title || cleanUrl,
      quality,
      fps,
      playlist: !!playlist,
      outputDir: dest,
      status: 'queued', // queued | downloading | merging | done | error | canceled
      progress: 0,
      speed: '',
      eta: '',
      error: null,
      itemInfo: ''
    };

    this.queue.push(job);
    this.emit();
    this.processNext();
    return job;
  }

  pauseJob(jobId) {
    const job = this.queue.find((j) => j.id === jobId);
    if (!job) return { ok: false };

    if (job.status === 'queued') {
      job.status = 'paused';
      job.speed = '';
      job.eta = '';
      this.emit();
      return { ok: true };
    }

    if (this.activeJobId === jobId && this.activeProc) {
      job.status = 'paused';
      job.speed = '';
      job.eta = '';
      try {
        this.activeProc.kill('SIGTERM');
      } catch {
        // ignore
      }
      this.emit();
      return { ok: true };
    }
    return { ok: false };
  }

  resumeJob(jobId) {
    const job = this.queue.find((j) => j.id === jobId);
    if (!job) return { ok: false };
    if (!['paused', 'error', 'canceled'].includes(job.status)) return { ok: false };

    job.status = 'queued';
    job.error = null;
    job.speed = '';
    job.eta = '';
    this.emit();
    this.processNext();
    return { ok: true };
  }

  redownloadJob(jobId) {
    const job = this.queue.find((j) => j.id === jobId);
    if (!job) return { ok: false };
    if (this.activeJobId === jobId && this.activeProc) return { ok: false };

    job.status = 'queued';
    job.progress = 0;
    job.error = null;
    job.speed = '';
    job.eta = '';
    job._forceRestart = true;
    this.emit();
    this.processNext();
    return { ok: true };
  }

  cancelJob(jobId) {
    const job = this.queue.find((j) => j.id === jobId);
    if (!job) return { ok: false };

    if (job.status === 'queued') {
      job.status = 'canceled';
      this.emit();
      return { ok: true };
    }

    if (this.activeJobId === jobId && this.activeProc) {
      job.status = 'canceled';
      try {
        this.activeProc.kill('SIGTERM');
      } catch {
        // ignore
      }
      this.emit();
      return { ok: true };
    }
    return { ok: false };
  }

  removeJob(jobId) {
    const idx = this.queue.findIndex((j) => j.id === jobId);
    if (idx === -1) return { ok: false };
    const job = this.queue[idx];
    if (job.id === this.activeJobId) {
      this.cancelJob(jobId);
    }
    this.queue.splice(idx, 1);
    this.emit();
    return { ok: true };
  }

  clearFinished() {
    this.queue = this.queue.filter((j) => j.status === 'queued' || j.status === 'downloading' || j.status === 'merging');
    this.emit();
    return { ok: true };
  }

  processNext() {
    if (this.activeProc) return;
    const job = this.queue.find((j) => j.status === 'queued');
    if (!job) return;

    const status = getToolStatus();
    if (!status.ytdlpPath) {
      job.status = 'error';
      job.error = 'yt-dlp belum terpasang. Install dengan: winget install yt-dlp.yt-dlp';
      this.emit();
      this.processNext();
      return;
    }

    job.status = 'downloading';
    job.progress = 0;
    job.error = null;
    this.activeJobId = job.id;
    this.emit();

    const args = [
      '--newline',
      '--no-colors',
      job._forceRestart ? '--no-continue' : '--continue',
      job.playlist ? '--yes-playlist' : '--no-playlist',
      '-o', path.join(job.outputDir, job.playlist ? '%(playlist_index)02d - %(title)s.%(ext)s' : '%(title)s.%(ext)s'),
      ...buildFormatArgs(job.quality, job.fps)
    ];

    if (status.ffmpegPath) {
      args.push('--ffmpeg-location', path.dirname(status.ffmpegPath));
    }

    args.push(job.url);

    job._forceRestart = false;
    let proc;
    try {
      proc = spawn(status.ytdlpPath, args, { windowsHide: true });
    } catch (err) {
      job.status = 'error';
      job.error = err.message;
      this.activeProc = null;
      this.activeJobId = null;
      this.emit();
      this.processNext();
      return;
    }

    this.activeProc = proc;

    // Throttle progress UI emissions to max ~4 updates/sec (prevents flicker!)
    let lastProgressEmit = 0;
    const parseLine = (line) => {
      const txt = line.trim();
      if (!txt) return;

      // Playlist item indicator
      const itemMatch = txt.match(/Downloading item\s+(\d+)\s+of\s+(\d+)/i);
      if (itemMatch) {
        job.itemInfo = `${itemMatch[1]}/${itemMatch[2]}`;
        this.emit();
        return;
      }

      // Title from Destination
      const destMatch = txt.match(/\[download\] Destination:\s*(.+)$/);
      if (destMatch) {
        job.title = path.basename(destMatch[1]);
        this.emit();
        return;
      }

      // Progress percentage
      const progMatch = txt.match(/\[download\]\s+(\d+(?:\.\d+)?)%\s+of\s+[^\s]+(?:\s+at\s+([^\s]+))?(?:\s+ETA\s+([^\s]+))?/i);
      if (progMatch) {
        job.status = 'downloading';
        job.progress = Math.min(100, parseFloat(progMatch[1]));
        job.speed = progMatch[2] || '';
        job.eta = progMatch[3] || '';
        const now = Date.now();
        if (now - lastProgressEmit >= 220 || job.progress >= 100) {
          lastProgressEmit = now;
          this.emit();
        }
        return;
      }

      if (/\[Merger\]|\[ExtractAudio\]|\[VideoConvertor\]/i.test(txt)) {
        job.status = 'merging';
        job.progress = 99;
        this.emit();
        return;
      }
    };

    let lastErr = '';
    proc.stdout.on('data', (chunk) => {
      chunk.toString('utf-8').split(/\r?\n/).forEach(parseLine);
    });
    proc.stderr.on('data', (chunk) => {
      const s = chunk.toString('utf-8').trim();
      if (s) lastErr = s.split(/\r?\n/).pop();
    });

    proc.on('close', (code) => {
      if (job.status !== 'canceled' && job.status !== 'paused') {
        if (code === 0) {
          job.status = 'done';
          job.progress = 100;
          job.speed = '';
          job.eta = '';
        } else {
          job.status = 'error';
          job.error = lastErr || `Keluar dengan kode ${code}`;
        }
      }
      this.activeProc = null;
      this.activeJobId = null;
      this.emit();
      this.processNext();
    });
  }
}

module.exports = {
  getToolStatus,
  fetchPlaylistEntries,
  YtDownloadManager
};
