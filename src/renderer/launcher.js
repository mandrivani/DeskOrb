const CAT_STYLE = {
  images: { icon: '🖼️', bg: 'linear-gradient(145deg, rgba(56,189,248,0.34), rgba(14,165,233,0.16))' },
  docs: { icon: '📄', bg: 'linear-gradient(145deg, rgba(167,139,250,0.36), rgba(124,58,237,0.16))' },
  media: { icon: '🎵', bg: 'linear-gradient(145deg, rgba(244,114,182,0.34), rgba(219,39,119,0.16))' },
  archives: { icon: '📦', bg: 'linear-gradient(145deg, rgba(251,191,36,0.34), rgba(217,119,6,0.16))' },
  apps: { icon: '🚀', bg: 'linear-gradient(145deg, rgba(52,211,153,0.34), rgba(5,150,105,0.16))' },
  folders: { icon: '📁', bg: 'linear-gradient(145deg, rgba(96,165,250,0.38), rgba(37,99,235,0.18))' },
  others: { icon: '📎', bg: 'linear-gradient(145deg, rgba(148,163,184,0.3), rgba(71,85,105,0.16))' }
};

const IMG_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif', '.tiff', '.tif', '.avif']);
const IMG_EXTS_ALL = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif', '.tiff', '.tif', '.avif', '.svg', '.heic', '.heif']);
const DOC_EXTS = new Set(['.docx', '.md', '.markdown', '.txt', '.html', '.htm', '.csv', '.json', '.log']);

// Ambient Particle Canvas (5 styles: stars | snow | fireflies | matrix | cyberterm)
let currentParticleStyle = 'cyberterm';
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const dots = [];
  const count = 48;

  // Matrix rain state
  const glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEF#$%';
  const fontSize = 15;
  let cols = 0;
  let drops = [];
  let matrixFrame = 0;

  // Cyber Terminal (purely fictional Hollywood sci-fi telemetry animation — RFC 5737 mock IPs)
  const termLines = [
    '# [SIMULATION] DESKORB CYBER-HUD TELEMETRY v4.2',
    'import asyncio, hashlib, random',
    'from core.hud import GeoTracer, VaultReader, SignalLock',
    '',
    'TARGET_CLUSTER = "198.51.100.42"  # mock RFC-5737 address',
    'NODE_ALIAS = "KRONOS-SECTOR-09"',
    '',
    'class CyberHUD:',
    '    def __init__(self, target=TARGET_CLUSTER):',
    '        self.target = target',
    '        self.trace_hops = ["192.0.2.11", "203.0.113.8", "198.51.100.42"]',
    '        print(f"[TRACE] Initializing signal lock -> {self.target}")',
    '',
    '    async def triangulate_node(self):',
    '        for i, hop in enumerate(self.trace_hops, 1):',
    '            lat = round(random.uniform(1.2, 8.9), 2)',
    '            print(f"[HOP {i}/3] relay={hop} rtt={lat}ms status=LOCKED")',
    '            await asyncio.sleep(0.05)',
    '        print("[GEO] Origin locked: LAT 03.1415 | LON 106.8456")',
    '',
    '    def scan_mock_vault(self, table="archive_records"):',
    '        print(f"[DB] Connecting to sandbox://{NODE_ALIAS}/{table}")',
    '        for row in range(1, 5):',
    '            digest = hashlib.sha256(f"{table}:{row}".encode()).hexdigest()[:14]',
    '            print(f"[READ] row#{row:04d} hash=0x{digest} ... OK")',
    '        print("[DB] Snapshot cached: 4,096 synthetic records")',
    '',
    '    def simulate_override(self):',
    '        print("[FIREWALL] Shield layer 1/3 ... BYPASS (SIM)")',
    '        print("[FIREWALL] Shield layer 2/3 ... BYPASS (SIM)")',
    '        print("[ALERT] Visual theme override -> NEON_MODE")',
    '        print("[STATUS] ACCESS GRANTED // DESKORB COMMAND ONLINE")',
    '',
    'hud = CyberHUD(target=TARGET_CLUSTER)',
    'asyncio.run(hud.triangulate_node())',
    'hud.scan_mock_vault("core_telemetry")',
    'hud.simulate_override()',
    '# --- end of simulation cycle ---'
  ];
  let termHistory = [];
  let termLineIdx = 0;
  let termCharIdx = 0;
  let termTick = 0;

  function initMatrix() {
    cols = Math.max(1, Math.floor(w / fontSize));
    drops = Array.from({ length: cols }, () => ({
      y: Math.random() * -50,
      speed: 0.35 + Math.random() * 0.65,
      len: 8 + Math.floor(Math.random() * 14)
    }));
  }

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    initMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < count; i++) {
    dots.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: Math.random() * 0.35 + 0.1,
      phase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.55 + 0.2,
      hue: Math.random() > 0.4 ? '56, 189, 248' : '253, 224, 71'
    });
  }

  function colorizeTermLine(line) {
    if (line.startsWith('#')) return 'rgba(100, 116, 139, 0.52)';
    if (line.includes('[ALERT]') || line.includes('ACCESS GRANTED')) return 'rgba(248, 113, 113, 0.62)';
    if (line.includes('[FIREWALL]') || line.includes('[LOCKED]') || line.includes('LOCKED')) return 'rgba(251, 191, 36, 0.58)';
    if (line.includes('[READ]') || line.includes('[OK]') || line.includes('OK')) return 'rgba(52, 211, 153, 0.58)';
    if (line.includes('[TRACE]') || line.includes('[HOP') || line.includes('[GEO]') || line.includes('[DB]')) return 'rgba(56, 189, 248, 0.58)';
    if (/^(import|from|class|def|return|async|await)\b/.test(line.trim())) return 'rgba(167, 139, 250, 0.54)';
    return 'rgba(34, 197, 94, 0.46)';
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);

    if (currentParticleStyle === 'cyberterm') {
      termTick++;
      const tFs = 13;
      const lineH = 20;
      const maxLines = Math.max(8, Math.floor((h - 90) / lineH));

      // Advance typewriter (fast pro hacker burst speed)
      const active = termLines[termLineIdx] || '';
      const speed = /^\s*(\[\+\]|\[!\]|\[\*\]|>>>)/.test(active) ? 5 : 3;
      termCharIdx += speed;
      if (termCharIdx > active.length + 1) {
        termHistory.push(active);
        if (termHistory.length > maxLines) termHistory.shift();
        termLineIdx = (termLineIdx + 1) % termLines.length;
        termCharIdx = 0;
      }

      ctx.font = `500 ${tFs}px "Cascadia Code", Consolas, monospace`;
      ctx.textBaseline = 'top';
      const padX = 28;
      const startY = 36;

      termHistory.forEach((ln, idx) => {
        const fade = Math.min(1, (idx + 2) / Math.max(6, termHistory.length * 0.45));
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = colorizeTermLine(ln);
        ctx.fillText(ln, padX, startY + idx * lineH);
        ctx.restore();
      });

      const curFull = termLines[termLineIdx] || '';
      const curTyped = curFull.slice(0, termCharIdx);
      const curY = startY + termHistory.length * lineH;
      ctx.fillStyle = 'rgba(186, 255, 214, 0.72)';
      ctx.fillText(curTyped, padX, curY);

      // Blinking block cursor
      if (Math.floor(termTick / 20) % 2 === 0) {
        const cw = ctx.measureText(curTyped).width;
        ctx.fillStyle = 'rgba(52, 211, 153, 0.8)';
        ctx.fillRect(padX + cw + 2, curY + 2, 8, tFs - 2);
      }

      requestAnimationFrame(tick);
      return;
    }

    if (currentParticleStyle === 'matrix') {
      matrixFrame++;
      ctx.font = `600 ${fontSize}px "Cascadia Code", Consolas, monospace`;
      ctx.textBaseline = 'top';
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.speed * 0.42;
        const x = i * fontSize;

        for (let k = 0; k < d.len; k++) {
          const y = (d.y - k) * fontSize;
          if (y < -fontSize || y > h + fontSize) continue;
          const charIdx = Math.abs(Math.floor(i * 13 + Math.floor(d.y) * 7 - k * 3 + Math.floor(matrixFrame / 6))) % glyphs.length;
          const ch = glyphs[charIdx];
          if (k === 0) {
            ctx.fillStyle = 'rgba(220, 255, 232, 0.92)';
          } else {
            const fade = (1 - k / d.len) * 0.55;
            ctx.fillStyle = `rgba(34, 197, 94, ${fade})`;
          }
          ctx.fillText(ch, x, y);
        }

        if ((d.y - d.len) * fontSize > h + 40) {
          d.y = Math.random() * -28;
          d.speed = 0.35 + Math.random() * 0.65;
          d.len = 8 + Math.floor(Math.random() * 14);
        }
      }
      requestAnimationFrame(tick);
      return;
    }

    const t = Date.now() * 0.0015;
    for (const d of dots) {
      if (currentParticleStyle === 'snow') {
        d.x += Math.sin(t + d.phase) * 0.32;
        d.y += d.vy * 1.45;
        if (d.y > h + 10) { d.y = -10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r + 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, d.a + 0.2)})`;
        ctx.fill();
      } else if (currentParticleStyle === 'fireflies') {
        d.x += Math.sin(t * 0.7 + d.phase) * 0.42 + d.vx * 0.35;
        d.y += Math.cos(t * 0.6 + d.phase) * 0.36;
        if (d.y < -15) d.y = h + 15;
        if (d.y > h + 15) d.y = -15;
        if (d.x < -15) d.x = w + 15;
        if (d.x > w + 15) d.x = -15;

        const glow = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(t * 1.8 + d.phase));
        const rad = d.r * 2.8;
        const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, rad * 2.4);
        grad.addColorStop(0, `rgba(${d.hue}, ${glow})`);
        grad.addColorStop(1, `rgba(${d.hue}, 0)`);
        ctx.beginPath();
        ctx.arc(d.x, d.y, rad * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      } else {
        // stars (default)
        d.x += d.vx * 0.6;
        d.y -= d.vy * 0.65;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${d.a})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

// Refs
const clockTime = document.getElementById('clockTime');
const greetingText = document.getElementById('greetingText');
const dateText = document.getElementById('dateText');
const statFiles = document.getElementById('statFiles');
const searchInput = document.getElementById('searchInput');
const filterRow = document.getElementById('filterRow');
const breadcrumbBar = document.getElementById('breadcrumbBar');
const iconGrid = document.getElementById('iconGrid');
const undoSortBtn = document.getElementById('undoSortBtn');
const toastEl = document.getElementById('toast');
const ctxMenu = document.getElementById('ctxMenu');
const propsBackdrop = document.getElementById('propsBackdrop');
const propsTitle = document.getElementById('propsTitle');
const propsRows = document.getElementById('propsRows');
const propsCloseBtn = document.getElementById('propsCloseBtn');
const propsOkBtn = document.getElementById('propsOkBtn');
const propsOpenFolderBtn = document.getElementById('propsOpenFolderBtn');
const canvasScroll = document.querySelector('.canvas-scroll');

const dockDesktop = document.getElementById('dockDesktop');
const dockImages = document.getElementById('dockImages');
const dockDocs = document.getElementById('dockDocs');
const dockNotes = document.getElementById('dockNotes');
const dockSound = document.getElementById('dockSound');
const dockTimer = document.getElementById('dockTimer');
const dockYtm = document.getElementById('dockYtm');
const dockYt = document.getElementById('dockYt');
const dockDl = document.getElementById('dockDl');
const dockSort = document.getElementById('dockSort');

// Offline Local Music Player refs
const musicWidget = document.getElementById('musicWidget');
const musicHead = document.getElementById('musicHead');
const musicCloseBtn = document.getElementById('musicCloseBtn');
const mpEq = document.getElementById('mpEq');
const mpTrackTitle = document.getElementById('mpTrackTitle');
const mpTrackSub = document.getElementById('mpTrackSub');
const mpVizCanvas = document.getElementById('mpVizCanvas');
const mpSeek = document.getElementById('mpSeek');
const mpCurTime = document.getElementById('mpCurTime');
const mpDurTime = document.getElementById('mpDurTime');
const mpShuffleBtn = document.getElementById('mpShuffleBtn');
const mpPrevBtn = document.getElementById('mpPrevBtn');
const mpPlayBtn = document.getElementById('mpPlayBtn');
const mpNextBtn = document.getElementById('mpNextBtn');
const mpRepeatBtn = document.getElementById('mpRepeatBtn');
const mpVol = document.getElementById('mpVol');
const mpVolVal = document.getElementById('mpVolVal');
const mpPlSelect = document.getElementById('mpPlSelect');
const mpAddFileBtn = document.getElementById('mpAddFileBtn');
const mpAddFolderBtn = document.getElementById('mpAddFolderBtn');
const mpNewPlBtn = document.getElementById('mpNewPlBtn');
const mpDelPlBtn = document.getElementById('mpDelPlBtn');
const mpTrackList = document.getElementById('mpTrackList');

// Internal YouTube popup refs
const ytWidget = document.getElementById('ytWidget');
const ytHead = document.getElementById('ytHead');
const ytViewSlot = document.getElementById('ytViewSlot');
const ytTitleLabel = document.getElementById('ytTitleLabel');
const ytBackBtn = document.getElementById('ytBackBtn');
const ytFwdBtn = document.getElementById('ytFwdBtn');
const ytHomeBtn = document.getElementById('ytHomeBtn');
const ytReloadBtn = document.getElementById('ytReloadBtn');
const ytSearchInput = document.getElementById('ytSearchInput');
const ytGoBtn = document.getElementById('ytGoBtn');
const ytExternalBtn = document.getElementById('ytExternalBtn');
const ytExpandBtn = document.getElementById('ytExpandBtn');
const ytCloseBtn = document.getElementById('ytCloseBtn');

const dlWidget = document.getElementById('dlWidget');
const dlHead = document.getElementById('dlHead');
const dlCloseBtn = document.getElementById('dlCloseBtn');
const dlStatusPill = document.getElementById('dlStatusPill');
const dlMissingNote = document.getElementById('dlMissingNote');
const dlUrlInput = document.getElementById('dlUrlInput');
const dlInspectBtn = document.getElementById('dlInspectBtn');
const dlQualitySelect = document.getElementById('dlQualitySelect');
const dlFpsSelect = document.getElementById('dlFpsSelect');
const dlPlaylistChk = document.getElementById('dlPlaylistChk');
const dlPicker = document.getElementById('dlPicker');
const dlPickerTitle = document.getElementById('dlPickerTitle');
const dlPickerList = document.getElementById('dlPickerList');
const dlPickAllBtn = document.getElementById('dlPickAllBtn');
const dlPickNoneBtn = document.getElementById('dlPickNoneBtn');
const dlPickCloseBtn = document.getElementById('dlPickCloseBtn');
const dlQueueSelectedBtn = document.getElementById('dlQueueSelectedBtn');
const dlDetectStatus = document.getElementById('dlDetectStatus');
const dlDetectText = document.getElementById('dlDetectText');
const dlDetectElapsed = document.getElementById('dlDetectElapsed');
const dlDetectBar = document.getElementById('dlDetectBar');
const dlDestText = document.getElementById('dlDestText');
const dlPickDirBtn = document.getElementById('dlPickDirBtn');
const dlAddBtn = document.getElementById('dlAddBtn');
const dlClearBtn = document.getElementById('dlClearBtn');
const dlQueueList = document.getElementById('dlQueueList');

const soundWidget = document.getElementById('soundWidget');
const soundHead = document.getElementById('soundHead');
const soundCloseBtn = document.getElementById('soundCloseBtn');
const soundEq = document.getElementById('soundEq');
const soundVolSlider = document.getElementById('soundVolSlider');
const soundVolVal = document.getElementById('soundVolVal');

const timerWidget = document.getElementById('timerWidget');
const timerHead = document.getElementById('timerHead');
const timerCloseBtn = document.getElementById('timerCloseBtn');
const pomoProg = document.getElementById('pomoProg');
const pomoTime = document.getElementById('pomoTime');
const pomoLbl = document.getElementById('pomoLbl');
const pomoStartBtn = document.getElementById('pomoStartBtn');
const pomoResetBtn = document.getElementById('pomoResetBtn');
const pomoCustomMin = document.getElementById('pomoCustomMin');
const pomoCustomSetBtn = document.getElementById('pomoCustomSetBtn');
const dockPinsEl = document.getElementById('dockPins');
const dockPinSep = document.getElementById('dockPinSep');

// New feature refs
const statCpu = document.getElementById('statCpu');
const barCpu = document.getElementById('barCpu');
const statRam = document.getElementById('statRam');
const barRam = document.getElementById('barRam');
const statBattWrap = document.getElementById('statBattWrap');
const statBatt = document.getElementById('statBatt');
const statBattLbl = document.getElementById('statBattLbl');
const barBatt = document.getElementById('barBatt');
const statTempWrap = document.getElementById('statTempWrap');
const statTemp = document.getElementById('statTemp');
const barTemp = document.getElementById('barTemp');
const particlesCanvas = document.getElementById('particles');

const dockSettings = document.getElementById('dockSettings');
const settingsBackdrop = document.getElementById('settingsBackdrop');
const settingsCloseBtn = document.getElementById('settingsCloseBtn');
const settingsOkBtn = document.getElementById('settingsOkBtn');
const setLanguage = document.getElementById('setLanguage');
const setAutoStart = document.getElementById('setAutoStart');
const setStartFull = document.getElementById('setStartFull');
const setParticles = document.getElementById('setParticles');
const setParticleStyle = document.getElementById('setParticleStyle');
const setCursorTrail = document.getElementById('setCursorTrail');
const setCursorTrailStyle = document.getElementById('setCursorTrailStyle');
const setShowTemp = document.getElementById('setShowTemp');
const setHideIcons = document.getElementById('setHideIcons');
const setPlayAdzan = document.getElementById('setPlayAdzan');
const setAdzanVoice = document.getElementById('setAdzanVoice');
const setIconSize = document.getElementById('setIconSize');
const setMonitorInterval = document.getElementById('setMonitorInterval');
const setDisplaySelect = document.getElementById('setDisplaySelect');
const setDisplayHint = document.getElementById('setDisplayHint');
const btnClearIconCache = document.getElementById('btnClearIconCache');

// Bookmarks refs
const bmWrap = document.getElementById('bmWrap');
const bmPopover = document.getElementById('bmPopover');
const bmToggleBtn = document.getElementById('bmToggleBtn');
const bmCountBadge = document.getElementById('bmCountBadge');
const bmAddBtn = document.getElementById('bmAddBtn');
const bmListEl = document.getElementById('bmList');
const bmModalBackdrop = document.getElementById('bmModalBackdrop');
const bmModalCloseBtn = document.getElementById('bmModalCloseBtn');
const bmCancelBtn = document.getElementById('bmCancelBtn');
const bmSaveBtn = document.getElementById('bmSaveBtn');
const bmNameInput = document.getElementById('bmNameInput');
const bmUrlInput = document.getElementById('bmUrlInput');
const bmBrowserSelect = document.getElementById('bmBrowserSelect');
const bmPickBrowserBtn = document.getElementById('bmPickBrowserBtn');
const bmBrowserHint = document.getElementById('bmBrowserHint');

const customWpLayer = document.getElementById('customWpLayer');
const customWpDim = document.getElementById('customWpDim');
const wpSettingsBtn = document.getElementById('wpSettingsBtn');
const wpPopover = document.getElementById('wpPopover');
const wpCloseBtn = document.getElementById('wpCloseBtn');
const wpPickBtn = document.getElementById('wpPickBtn');
const wpResetBtn = document.getElementById('wpResetBtn');
const wpBlurSlider = document.getElementById('wpBlurSlider');
const wpBlurVal = document.getElementById('wpBlurVal');
const wpDimSlider = document.getElementById('wpDimSlider');
const wpDimVal = document.getElementById('wpDimVal');

const notesWidget = document.getElementById('notesWidget');
const notesHead = document.getElementById('notesHead');
const notesCloseBtn = document.getElementById('notesCloseBtn');
const tabNoteBtn = document.getElementById('tabNoteBtn');
const tabTodoBtn = document.getElementById('tabTodoBtn');
const paneNote = document.getElementById('paneNote');
const paneTodo = document.getElementById('paneTodo');
const notesArea = document.getElementById('notesArea');
const todoInput = document.getElementById('todoInput');
const todoAddBtn = document.getElementById('todoAddBtn');
const todoListEl = document.getElementById('todoList');

const inputBackdrop = document.getElementById('inputBackdrop');
const inputModalTitle = document.getElementById('inputModalTitle');
const inputModalField = document.getElementById('inputModalField');
const inputCloseBtn = document.getElementById('inputCloseBtn');
const inputCancelBtn = document.getElementById('inputCancelBtn');
const inputSaveBtn = document.getElementById('inputSaveBtn');

// Floating Radial Orb refs
const radialOrbWrap = document.getElementById('radialOrbWrap');
const radialStage = document.getElementById('radialStage');
const orbCore = document.getElementById('orbCore');
const orbThumbBg = document.getElementById('orbThumbBg');
const orbIco = document.getElementById('orbIco');
const orbTitle = document.getElementById('orbTitle');
const orbSub = document.getElementById('orbSub');
const orbChips = document.getElementById('orbChips');
const orbCloseBtn = document.getElementById('orbCloseBtn');
const orbClearBtn = document.getElementById('orbClearBtn');
const orbDestText = document.getElementById('orbDestText');
const orbDestDesktop = document.getElementById('orbDestDesktop');
const orbDestPick = document.getElementById('orbDestPick');
const orbDestReset = document.getElementById('orbDestReset');

// State
let desktopData = { desktopPath: '', currentPath: '', isRoot: true, items: [], categories: [], canUndo: false };
let currentDirPath = null;
let activeFilter = 'all';
let orbFiles = [];
let orbMode = 'auto'; // 'images' | 'docs' | 'auto'
let orbOutputDir = null;
let draggedTilePath = null;
let toastTimer = null;
const fileIconCache = new Map();
let clipboardItem = null; // { mode: 'copy' | 'cut', path, name }
let activePropsPath = null;
let hoveredItem = null;
let inputCallback = null;
let pinnedItems = [];
try { pinnedItems = JSON.parse(localStorage.getItem('deskorb-pins') || '[]'); } catch { pinnedItems = []; }

function showToast(msg, type = 'ok', outputPath = null) {
  toastEl.innerHTML = '';
  const txt = document.createElement('span');
  txt.textContent = msg;
  toastEl.appendChild(txt);

  if (outputPath) {
    const bOpen = document.createElement('button');
    bOpen.className = 't-btn';
    bOpen.textContent = 'Buka';
    bOpen.addEventListener('click', () => window.deskorb.openPath(outputPath));
    const bDir = document.createElement('button');
    bDir.className = 't-btn';
    bDir.textContent = '📁';
    bDir.addEventListener('click', () => window.deskorb.showInFolder(outputPath));
    toastEl.appendChild(bOpen);
    toastEl.appendChild(bDir);
  }

  toastEl.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), outputPath ? 5200 : 3200);
}

function getExt(p) {
  const i = p.lastIndexOf('.');
  return i >= 0 ? p.slice(i).toLowerCase() : '';
}

function getBaseName(p) {
  return p.split(/[\\/]/).pop();
}

function toFileUrl(p) {
  const norm = p.replace(/\\/g, '/');
  return encodeURI(`file:///${norm.replace(/^\/+/, '')}`).replace(/#/g, '%23');
}

// Theme mood persistence
const savedTheme = localStorage.getItem('deskorb-theme') || 'aurora';
document.body.dataset.theme = savedTheme;
document.querySelectorAll('.mood-dot').forEach((dot) => {
  dot.classList.toggle('active', dot.dataset.t === savedTheme);
  dot.addEventListener('click', () => {
    const t = dot.dataset.t;
    document.body.dataset.theme = t;
    localStorage.setItem('deskorb-theme', t);
    document.querySelectorAll('.mood-dot').forEach((d) => d.classList.toggle('active', d === dot));
  });
});

// Clock & Greeting
var currentLang = 'id';
function t(key) {
  return window.DeskOrbI18n ? window.DeskOrbI18n.t(key, currentLang) : key;
}

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  let greet = t('greet_night');
  if (h >= 4 && h < 11) greet = t('greet_morning');
  else if (h >= 11 && h < 15) greet = t('greet_afternoon');
  else if (h >= 15 && h < 18) greet = t('greet_evening');

  const locale = t('locale');
  clockTime.textContent = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  greetingText.textContent = greet;
  dateText.textContent = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
updateClock();
setInterval(updateClock, 10000);

// ========================
// FLOATING RADIAL ORB
// ========================
function openOrb(mode = 'auto') {
  orbMode = mode;
  radialOrbWrap.classList.add('open');
  dockDesktop.classList.remove('active');
  dockImages.classList.toggle('active', mode === 'images');
  dockDocs.classList.toggle('active', mode === 'docs');
  renderOrb();
}

function closeOrb() {
  radialOrbWrap.classList.remove('open');
  dockDesktop.classList.add('active');
  dockImages.classList.remove('active');
  dockDocs.classList.remove('active');
}

function clearOrb() {
  orbFiles = [];
  renderOrb();
}

function setOrbFiles(paths) {
  const existing = new Set(orbFiles);
  for (const p of paths) {
    if (p && !existing.has(p)) {
      orbFiles.push(p);
      existing.add(p);
    }
  }
  renderOrb();
}

function getOrbActions(files) {
  const imgs = files.filter((p) => IMG_EXTS_ALL.has(getExt(p)));
  const pdfs = files.filter((p) => getExt(p) === '.pdf');
  const docs = files.filter((p) => DOC_EXTS.has(getExt(p)));

  const actions = [];
  if (imgs.length > 0 && pdfs.length === 0 && docs.length === 0) {
    ['png', 'jpg', 'webp', 'ico', 'avif', 'gif'].forEach((fmt) => {
      actions.push({
        label: fmt.toUpperCase(),
        run: async () => {
          const res = await window.deskorb.convertImages(imgs, fmt, orbOutputDir);
          if (res.results?.length) {
            return { msg: `✓ ${res.results.length} → ${fmt.toUpperCase()}`, out: res.results[0].outputPath };
          }
          throw new Error(res.errors?.[0]?.error || 'Konversi gagal');
        }
      });
    });
    actions.push({
      label: 'PDF',
      run: async () => {
        const res = await window.deskorb.imagesToPdf(imgs, orbOutputDir);
        return { msg: `✓ ${getBaseName(res.outputPath)}`, out: res.outputPath };
      }
    });
    return actions;
  }

  if (pdfs.length > 0) {
    actions.push({
      label: 'WORD',
      run: async () => {
        let last = null;
        for (const f of pdfs) last = await window.deskorb.pdfToDocx(f, orbOutputDir);
        return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
      }
    });
    actions.push({
      label: 'EXCEL',
      run: async () => {
        let last = null;
        for (const f of pdfs) last = await window.deskorb.pdfToXlsx(f, orbOutputDir);
        return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
      }
    });
    actions.push({
      label: 'TXT',
      run: async () => {
        let last = null;
        for (const f of pdfs) last = await window.deskorb.pdfToTxt(f, orbOutputDir);
        return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
      }
    });
    if (pdfs.length === 1) {
      actions.push({
        label: 'SPLIT',
        run: async () => {
          const res = await window.deskorb.splitPdf(pdfs[0], orbOutputDir);
          return { msg: `✓ ${res.pageCount} halaman dipisah`, out: res.outputDir };
        }
      });
    } else {
      actions.push({
        label: 'MERGE',
        run: async () => {
          const res = await window.deskorb.mergePdfs(pdfs, orbOutputDir);
          return { msg: `✓ ${res.pageCount} hal. digabung`, out: res.outputPath };
        }
      });
    }
    return actions;
  }

  if (docs.length > 0) {
    actions.push({
      label: 'PDF',
      run: async () => {
        let last = null;
        for (const f of docs) last = await window.deskorb.convertDocument(f, 'pdf', orbOutputDir);
        return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
      }
    });
    if (docs.some((p) => getExt(p) !== '.html' && getExt(p) !== '.htm')) {
      actions.push({
        label: 'HTML',
        run: async () => {
          let last = null;
          for (const f of docs) last = await window.deskorb.convertDocument(f, 'html', orbOutputDir);
          return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
        }
      });
    }
    if (docs.some((p) => getExt(p) !== '.txt')) {
      actions.push({
        label: 'TXT',
        run: async () => {
          let last = null;
          for (const f of docs) last = await window.deskorb.convertDocument(f, 'txt', orbOutputDir);
          return { msg: `✓ ${getBaseName(last.outputPath)}`, out: last.outputPath };
        }
      });
    }
    return actions;
  }

  if (imgs.length > 0) {
    actions.push({
      label: 'PDF',
      run: async () => {
        const res = await window.deskorb.imagesToPdf(imgs, orbOutputDir);
        return { msg: `✓ ${getBaseName(res.outputPath)}`, out: res.outputPath };
      }
    });
  }

  return actions;
}

function renderOrb() {
  orbChips.innerHTML = '';

  if (orbFiles.length === 0) {
    radialStage.classList.remove('has-files');
    orbThumbBg.style.display = 'none';
    orbIco.textContent = orbMode === 'images' ? '🖼️' : orbMode === 'docs' ? '📄' : '⊕';
    orbTitle.textContent = orbMode === 'images' ? 'Drop Gambar' : orbMode === 'docs' ? 'Drop Dokumen' : 'Drop File';
    orbSub.textContent = 'ke tengah';
    return;
  }

  const first = orbFiles[0];
  const isImg = IMG_EXTS_ALL.has(getExt(first));
  if (isImg) {
    orbThumbBg.src = toFileUrl(first);
    orbThumbBg.style.display = 'block';
    orbIco.textContent = orbFiles.length > 1 ? `${orbFiles.length}` : '🖼️';
  } else {
    orbThumbBg.style.display = 'none';
    orbIco.textContent = getExt(first) === '.pdf' ? '📕' : '📄';
  }

  orbTitle.textContent = orbFiles.length > 1 ? `${orbFiles.length} file` : getBaseName(first);
  const actions = getOrbActions(orbFiles);
  orbSub.textContent = actions.length > 0 ? 'pilih format ↻' : 'tidak didukung';

  // Position chips evenly around a 102px radius circle
  const radius = 102;
  const count = actions.length;
  actions.forEach((act, idx) => {
    const angleRad = ((idx / Math.max(count, 1)) * Math.PI * 2) - Math.PI / 2;
    const tx = Math.round(Math.cos(angleRad) * radius);
    const ty = Math.round(Math.sin(angleRad) * radius);

    const btn = document.createElement('button');
    btn.className = 'orb-chip';
    btn.textContent = act.label;
    btn.style.setProperty('--tx', `${tx}px`);
    btn.style.setProperty('--ty', `${ty}px`);
    btn.style.transitionDelay = `${idx * 0.032}s`;
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      orbCore.classList.add('busy');
      orbSub.textContent = `${act.label}...`;
      try {
        const res = await act.run();
        orbCore.classList.remove('busy');
        orbCore.classList.add('success');
        orbSub.textContent = 'Selesai!';
        showToast(res.msg, 'ok', res.out);
        await loadDesktop(currentDirPath);
        setTimeout(() => {
          orbCore.classList.remove('success');
          orbSub.textContent = 'pilih format ↻';
        }, 1400);
      } catch (err) {
        orbCore.classList.remove('busy');
        orbCore.classList.add('error');
        orbSub.textContent = 'Gagal';
        showToast(`✕ ${err.message}`, 'err');
        setTimeout(() => {
          orbCore.classList.remove('error');
          orbSub.textContent = 'pilih format ↻';
        }, 1600);
      }
    });
    orbChips.appendChild(btn);
  });

  // Trigger smooth radial bloom on next frame
  requestAnimationFrame(() => {
    radialStage.classList.add('has-files');
  });
}

// Destination pill inside orb
function updateOrbDestUI() {
  orbDestText.textContent = orbOutputDir ? getBaseName(orbOutputDir) : 'Folder asal';
  orbDestText.title = orbOutputDir || 'Disimpan di folder yang sama dengan file asal';
  orbDestReset.style.display = orbOutputDir ? 'inline-flex' : 'none';
}
orbDestDesktop.addEventListener('click', () => { orbOutputDir = desktopData.desktopPath || null; updateOrbDestUI(); });
orbDestPick.addEventListener('click', async () => { const d = await window.deskorb.pickFolder(); if (d) { orbOutputDir = d; updateOrbDestUI(); } });
orbDestReset.addEventListener('click', () => { orbOutputDir = null; updateOrbDestUI(); });

orbCloseBtn.addEventListener('click', closeOrb);
orbClearBtn.addEventListener('click', clearOrb);

// Drag orb around screen freely + click core to pick file
let isDraggingOrb = false;
let orbMoved = false;
let startMX = 0, startMY = 0, startLeft = 0, startTop = 0;

orbCore.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  isDraggingOrb = true;
  orbMoved = false;
  const rect = radialOrbWrap.getBoundingClientRect();
  startMX = e.clientX;
  startMY = e.clientY;
  startLeft = rect.left;
  startTop = rect.top;
});

window.addEventListener('mousemove', (e) => {
  if (!isDraggingOrb) return;
  const dx = e.clientX - startMX;
  const dy = e.clientY - startMY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) orbMoved = true;
  if (orbMoved) {
    const nx = Math.max(8, Math.min(window.innerWidth - 288, startLeft + dx));
    const ny = Math.max(8, Math.min(window.innerHeight - 318, startTop + dy));
    radialOrbWrap.style.right = 'auto';
    radialOrbWrap.style.bottom = 'auto';
    radialOrbWrap.style.left = `${nx}px`;
    radialOrbWrap.style.top = `${ny}px`;
  }
});

window.addEventListener('mouseup', async () => {
  if (!isDraggingOrb) return;
  isDraggingOrb = false;
  if (!orbMoved) {
    const picked = orbMode === 'images'
      ? await window.deskorb.pickImages()
      : await window.deskorb.pickDocuments();
    if (picked?.length) setOrbFiles(picked);
  }
});

// Drop anywhere on radial stage (internal tile OR Explorer file!)
function extractPaths(e) {
  const internal = e.dataTransfer?.getData('text/x-deskorb-path') || draggedTilePath;
  const external = Array.from(e.dataTransfer?.files || [])
    .map((f) => window.deskorb.getPathForFile(f))
    .filter(Boolean);
  if (external.length > 0) return external;
  return internal ? [internal] : [];
}

['dragenter', 'dragover'].forEach((evt) => {
  radialStage.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    radialStage.classList.add('drag-over');
  });
});
radialStage.addEventListener('dragleave', (e) => {
  if (!radialStage.contains(e.relatedTarget)) {
    radialStage.classList.remove('drag-over');
  }
});
radialStage.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  radialStage.classList.remove('drag-over');
  const paths = extractPaths(e);
  if (paths.length) {
    openOrb(IMG_EXTS_ALL.has(getExt(paths[0])) ? 'images' : 'docs');
    setOrbFiles(paths);
  }
  draggedTilePath = null;
});

// Also support dragging files from Explorer anywhere onto the desktop to pop open the orb!
window.addEventListener('dragenter', (e) => {
  if (e.dataTransfer?.types?.includes('Files') && !radialOrbWrap.classList.contains('open')) {
    openOrb('auto');
  }
});

// Window Controls
document.getElementById('miniConvBtn').addEventListener('click', () => window.deskorb.toggleMiniConverter());
document.getElementById('fullBtn').addEventListener('click', () => window.deskorb.toggleFullscreen());
document.getElementById('minBtn').addEventListener('click', () => window.deskorb.minimizeLauncher());
document.getElementById('hideBtn').addEventListener('click', () => window.deskorb.hideLauncher());
document.getElementById('quitBtn').addEventListener('click', () => window.deskorb.quitApp());

// Dock actions
dockDesktop.addEventListener('click', () => {
  closeOrb();
  activeFilter = 'all';
  loadDesktop(null);
});
dockImages.addEventListener('click', () => openOrb('images'));
dockDocs.addEventListener('click', () => openOrb('docs'));
document.getElementById('dockFolder').addEventListener('click', () => window.deskorb.openDesktopFolder());
document.getElementById('dockRefresh').addEventListener('click', () => {
  loadDesktop(currentDirPath);
  showToast('Desktop disegarkan');
});
dockSort.addEventListener('click', async () => {
  if (!desktopData.isRoot) {
    showToast('Kembali ke Desktop dulu untuk Auto-Sort', 'err');
    return;
  }
  try {
    const res = await window.deskorb.autoSortDesktop({ includeShortcuts: false });
    await loadDesktop(null);
    showToast(res.movedCount > 0 ? `✨ ${res.movedCount} file dirapikan!` : 'Desktop sudah rapi ✨');
  } catch (err) {
    showToast(`Gagal Auto-Sort: ${err.message}`, 'err');
  }
});

undoSortBtn.addEventListener('click', async () => {
  try {
    const res = await window.deskorb.undoSortDesktop();
    await loadDesktop(null);
    showToast(`↩ ${res.restoredCount} file dikembalikan`);
  } catch (err) {
    showToast(`Gagal Undo: ${err.message}`, 'err');
  }
});

// Dock drop targets
[dockImages, dockDocs].forEach((el) => {
  const mode = el === dockImages ? 'images' : 'docs';
  ['dragenter', 'dragover'].forEach((evt) => {
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      el.classList.add('drop-target-active');
    });
  });
  el.addEventListener('dragleave', () => el.classList.remove('drop-target-active'));
  el.addEventListener('drop', (e) => {
    e.preventDefault();
    el.classList.remove('drop-target-active');
    const paths = extractPaths(e);
    if (paths.length) {
      openOrb(mode);
      setOrbFiles(paths);
    }
    draggedTilePath = null;
  });
});

window.deskorb.onFocusSection((section) => {
  if (section === 'images') openOrb('images');
  else if (section === 'docs') openOrb('docs');
  else closeOrb();
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (ctxMenu.classList.contains('open')) hideCtxMenu();
    else if (bmModalBackdrop.classList.contains('open')) closeBmModal();
    else if (settingsBackdrop.classList.contains('open')) closeSettings();
    else if (propsBackdrop.classList.contains('open')) closeProps();
    else if (radialOrbWrap.classList.contains('open')) closeOrb();
    else if (document.activeElement === searchInput) {
      searchInput.value = '';
      searchInput.blur();
      renderDesktop();
    }
  } else if (e.key === '/' && !studioOverlayOpen() && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === 'F11') {
    e.preventDefault();
    window.deskorb.toggleFullscreen();
  }
});

function studioOverlayOpen() {
  return (
    radialOrbWrap.classList.contains('open') ||
    propsBackdrop.classList.contains('open') ||
    inputBackdrop.classList.contains('open') ||
    settingsBackdrop.classList.contains('open') ||
    bmModalBackdrop.classList.contains('open')
  );
}

// ========================
// CUSTOM BROWSER BOOKMARKS (Bottom-Left)
// ========================
let bookmarks = [];
let availableBrowsers = [];
let customBrowserPath = '';
try { bookmarks = JSON.parse(localStorage.getItem('deskorb-bookmarks') || '[]'); } catch { bookmarks = []; }

function saveBookmarks() {
  localStorage.setItem('deskorb-bookmarks', JSON.stringify(bookmarks));
}

function getBrowserLabel(browserPath) {
  if (!browserPath) return 'Default';
  const match = availableBrowsers.find((b) => b.path.toLowerCase() === browserPath.toLowerCase());
  if (match) return match.name;
  return getBaseName(browserPath).replace(/\.exe$/i, '');
}

async function populateBrowserSelect(selectedPath = '') {
  try {
    availableBrowsers = await window.deskorb.listBrowsers();
  } catch {
    availableBrowsers = [];
  }
  bmBrowserSelect.innerHTML = '';
  const defOpt = document.createElement('option');
  defOpt.value = '';
  defOpt.textContent = 'Default Windows';
  bmBrowserSelect.appendChild(defOpt);

  for (const b of availableBrowsers) {
    const opt = document.createElement('option');
    opt.value = b.path;
    opt.textContent = b.name;
    bmBrowserSelect.appendChild(opt);
  }

  if (selectedPath && !availableBrowsers.some((b) => b.path.toLowerCase() === selectedPath.toLowerCase())) {
    const cOpt = document.createElement('option');
    cOpt.value = selectedPath;
    cOpt.textContent = getBaseName(selectedPath).replace(/\.exe$/i, '');
    bmBrowserSelect.appendChild(cOpt);
  }

  bmBrowserSelect.value = selectedPath || '';
  bmBrowserHint.textContent = selectedPath ? getBaseName(selectedPath) : 'Pilih browser untuk membuka link';
}

function renderBookmarks() {
  bmCountBadge.textContent = String(bookmarks.length);
  bmListEl.innerHTML = '';

  if (bookmarks.length === 0) {
    bmListEl.innerHTML = '<div class="bm-empty">Belum ada bookmark.<br>Klik <b>+ Tambah</b> untuk mengisi link & browser.</div>';
    return;
  }

  bookmarks.forEach((bm, idx) => {
    const row = document.createElement('div');
    row.className = 'bm-item';
    row.title = `${bm.url}\nBrowser: ${getBrowserLabel(bm.browserPath)}`;

    const ico = document.createElement('div');
    ico.className = 'bm-ico';
    ico.textContent = '🌐';

    const info = document.createElement('div');
    info.className = 'bm-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'bm-name';
    nameEl.textContent = bm.name;
    const subEl = document.createElement('div');
    subEl.className = 'bm-sub';
    subEl.textContent = bm.url.replace(/^https?:\/\//i, '');
    info.appendChild(nameEl);
    info.appendChild(subEl);

    const badge = document.createElement('span');
    badge.className = 'bm-browser-badge';
    badge.textContent = getBrowserLabel(bm.browserPath);

    const del = document.createElement('button');
    del.className = 'bm-del';
    del.textContent = '✕';
    del.title = 'Hapus bookmark';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      bookmarks.splice(idx, 1);
      saveBookmarks();
      renderBookmarks();
      showToast('Bookmark dihapus');
    });

    row.addEventListener('click', async () => {
      try {
        await window.deskorb.openUrlInBrowser(bm.url, bm.browserPath);
        showToast(`↗ Membuka ${bm.name} (${getBrowserLabel(bm.browserPath)})`);
      } catch (err) {
        showToast(`Gagal membuka link: ${err.message}`, 'err');
      }
    });

    row.appendChild(ico);
    row.appendChild(info);
    row.appendChild(badge);
    row.appendChild(del);
    bmListEl.appendChild(row);
  });
}

function openBmModal() {
  bmNameInput.value = '';
  bmUrlInput.value = '';
  customBrowserPath = '';
  populateBrowserSelect('');
  bmModalBackdrop.classList.add('open');
  setTimeout(() => bmNameInput.focus(), 40);
}

function closeBmModal() {
  bmModalBackdrop.classList.remove('open');
}

bmToggleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const willOpen = !bmPopover.classList.contains('open');
  bmPopover.classList.toggle('open', willOpen);
  bmToggleBtn.classList.toggle('open', willOpen);
});
bmAddBtn.addEventListener('click', openBmModal);
bmModalCloseBtn.addEventListener('click', closeBmModal);
bmCancelBtn.addEventListener('click', closeBmModal);
bmModalBackdrop.addEventListener('click', (e) => {
  if (e.target === bmModalBackdrop) closeBmModal();
});
bmBrowserSelect.addEventListener('change', () => {
  customBrowserPath = bmBrowserSelect.value;
  bmBrowserHint.textContent = customBrowserPath ? getBaseName(customBrowserPath) : 'Browser default Windows';
});
bmPickBrowserBtn.addEventListener('click', async () => {
  const exe = await window.deskorb.pickBrowser();
  if (exe) {
    customBrowserPath = exe;
    await populateBrowserSelect(exe);
  }
});
bmSaveBtn.addEventListener('click', () => {
  const name = bmNameInput.value.trim();
  let url = bmUrlInput.value.trim();
  if (!name || !url) {
    showToast('Nama dan Link wajib diisi', 'err');
    return;
  }
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  bookmarks.push({
    name,
    url,
    browserPath: customBrowserPath || bmBrowserSelect.value || ''
  });
  saveBookmarks();
  renderBookmarks();
  closeBmModal();
  bmPopover.classList.add('open');
  bmToggleBtn.classList.add('open');
  showToast(`🔖 "${name}" ditambahkan!`);
});
bmUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') bmSaveBtn.click(); });

window.deskorb.listBrowsers().then((list) => {
  availableBrowsers = list || [];
  renderBookmarks();
}).catch(() => renderBookmarks());

// ========================
// SETTINGS / CONFIG
// ========================
let currentSettings = {
  language: 'id',
  autoStart: false,
  startFullscreen: false,
  showParticles: true,
  particleStyle: 'cyberterm',
  cursorTrail: true,
  cursorTrailStyle: 'comet',
  hideDesktopIcons: true,
  playAdzan: true,
  adzanVoice: 'madinah',
  iconSize: 'medium',
  monitorIntervalMs: 2500,
  showTemp: false,
  displayId: 'primary'
};
let sysTimer = null;

function applySettingsToUI(s) {
  currentSettings = { ...currentSettings, ...s };
  document.body.dataset.iconSize = currentSettings.iconSize || 'medium';
  particlesCanvas.style.display = currentSettings.showParticles ? 'block' : 'none';
  currentParticleStyle = currentSettings.particleStyle || 'cyberterm';
  statTempWrap.style.display = currentSettings.showTemp ? 'flex' : 'none';

  currentLang = currentSettings.language || 'id';
  setLanguage.value = currentLang;
  setAutoStart.checked = !!currentSettings.autoStart;
  setStartFull.checked = !!currentSettings.startFullscreen;
  setParticles.checked = currentSettings.showParticles !== false;
  setParticleStyle.value = currentParticleStyle;
  if (setCursorTrail) setCursorTrail.checked = currentSettings.cursorTrail !== false;
  if (setCursorTrailStyle) setCursorTrailStyle.value = currentSettings.cursorTrailStyle || 'comet';
  const trailCanvas = document.getElementById('cursorTrail');
  if (trailCanvas) trailCanvas.style.display = currentSettings.cursorTrail !== false ? 'block' : 'none';
  setShowTemp.checked = !!currentSettings.showTemp;
  const shouldHideIcons = currentSettings.hideDesktopIcons !== false;
  iconsHidden = shouldHideIcons;
  document.body.classList.toggle('icons-hidden', iconsHidden);
  localStorage.setItem('deskorb-hide-icons', String(iconsHidden));
  if (setHideIcons) setHideIcons.checked = iconsHidden;
  if (setPlayAdzan) setPlayAdzan.checked = currentSettings.playAdzan !== false;
  if (setAdzanVoice) setAdzanVoice.value = currentSettings.adzanVoice || 'madinah';
  setIconSize.value = currentSettings.iconSize || 'medium';
  setMonitorInterval.value = String(currentSettings.monitorIntervalMs || 2500);

  if (window.DeskOrbI18n) window.DeskOrbI18n.applyDom(currentLang);
  updateClock();
  if (typeof renderPrayerGrid === 'function') renderPrayerGrid();
  if (typeof tickPrayerCountdown === 'function') tickPrayerCountdown();

  startSysMonitorLoop();
}

async function updateSetting(patch) {
  const next = await window.deskorb.saveSettings(patch);
  applySettingsToUI(next);
}

async function populateDisplays() {
  try {
    const displays = await window.deskorb.listDisplays();
    setDisplaySelect.innerHTML = '';

    const primOpt = document.createElement('option');
    primOpt.value = 'primary';
    primOpt.textContent = 'Monitor Utama';
    setDisplaySelect.appendChild(primOpt);

    for (const d of displays) {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `Monitor ${d.index}${d.isPrimary ? ' (Utama)' : ''} — ${d.width}×${d.height}`;
      setDisplaySelect.appendChild(opt);
    }

    setDisplaySelect.value = currentSettings.displayId || 'primary';
    if (!setDisplaySelect.value) setDisplaySelect.value = 'primary';
    setDisplayHint.textContent = displays.length > 1
      ? `${displays.length} monitor terdeteksi`
      : '1 monitor terdeteksi';
  } catch {
    setDisplayHint.textContent = 'Monitor utama aktif';
  }
}

function openSettings() {
  populateDisplays();
  settingsBackdrop.classList.add('open');
}
function closeSettings() {
  settingsBackdrop.classList.remove('open');
}

dockSettings.addEventListener('click', openSettings);
settingsCloseBtn.addEventListener('click', closeSettings);
settingsOkBtn.addEventListener('click', closeSettings);
settingsBackdrop.addEventListener('click', (e) => {
  if (e.target === settingsBackdrop) closeSettings();
});

setLanguage.addEventListener('change', async () => {
  await updateSetting({ language: setLanguage.value });
  if (typeof lastWeatherData !== 'undefined' && lastWeatherData) applyWeatherUI(lastWeatherData);
  showToast(t('toast_lang'));
});
setAutoStart.addEventListener('change', async () => {
  await updateSetting({ autoStart: setAutoStart.checked });
  showToast(setAutoStart.checked ? '✓ Autostart Windows diaktifkan' : 'Autostart Windows dimatikan');
});
setStartFull.addEventListener('change', () => updateSetting({ startFullscreen: setStartFull.checked }));
setParticles.addEventListener('change', () => updateSetting({ showParticles: setParticles.checked }));
setParticleStyle.addEventListener('change', () => updateSetting({ particleStyle: setParticleStyle.value, showParticles: true }));
if (setCursorTrail) setCursorTrail.addEventListener('change', () => updateSetting({ cursorTrail: setCursorTrail.checked }));
if (setCursorTrailStyle) setCursorTrailStyle.addEventListener('change', () => updateSetting({ cursorTrailStyle: setCursorTrailStyle.value, cursorTrail: true }));
setShowTemp.addEventListener('change', () => {
  updateSetting({ showTemp: setShowTemp.checked });
  if (setShowTemp.checked) refreshSysStats();
});
if (setHideIcons) {
  setHideIcons.addEventListener('change', () => {
    updateSetting({ hideDesktopIcons: setHideIcons.checked });
    showToast(setHideIcons.checked ? '👁 File & shortcut disembunyikan' : '👁 File & shortcut ditampilkan');
  });
}
if (setPlayAdzan) {
  setPlayAdzan.addEventListener('change', () => {
    updateSetting({ playAdzan: setPlayAdzan.checked });
    if (!setPlayAdzan.checked && typeof stopAdzanAudio === 'function') stopAdzanAudio();
    showToast(setPlayAdzan.checked ? '🕌 Adzan aktif saat masuk waktu sholat' : 'Suara adzan dimatikan');
  });
}
if (setAdzanVoice) {
  setAdzanVoice.addEventListener('change', () => {
    updateSetting({ adzanVoice: setAdzanVoice.value });
    if (typeof stopAdzanAudio === 'function') stopAdzanAudio();
    showToast(`🕌 Melodi adzan diubah: ${setAdzanVoice.value}`);
  });
}
setIconSize.addEventListener('change', () => updateSetting({ iconSize: setIconSize.value }));
setDisplaySelect.addEventListener('change', async () => {
  await updateSetting({ displayId: setDisplaySelect.value });
  setTimeout(clampAllWidgets, 180);
  showToast('🖥 DeskOrb dipindahkan ke layar pilihan');
});
setMonitorInterval.addEventListener('change', () => updateSetting({ monitorIntervalMs: Number(setMonitorInterval.value) }));
btnClearIconCache.addEventListener('click', async () => {
  await window.deskorb.clearIconCache();
  fileIconCache.clear();
  renderDockPins();
  await loadDesktop(currentDirPath);
  showToast('✓ Cache ikon dibersihkan & dimuat ulang');
});

// ========================
// SYSTEM MONITOR (CPU / RAM / TEMP / BAT)
// ========================
async function refreshSysStats() {
  try {
    const s = await window.deskorb.getSysStats();
    statCpu.textContent = `${s.cpuPct}%`;
    barCpu.style.width = `${s.cpuPct}%`;
    statRam.textContent = `${s.ramPct}%`;
    barRam.style.width = `${s.ramPct}%`;
    barRam.parentElement.parentElement.title = `RAM: ${s.ramUsedGb} / ${s.ramTotalGb} GB`;

    if (currentSettings.showTemp) {
      const t = await window.deskorb.getCpuTemp();
      if (t && t.tempC !== null) {
        statTemp.textContent = `${t.tempC}°C`;
        barTemp.style.width = `${Math.min(100, Math.max(0, t.tempC))}%`;
        statTempWrap.title = `Suhu CPU: ${t.tempC}°C (${t.source})`;
      } else {
        statTemp.textContent = 'N/A';
        barTemp.style.width = '0%';
        statTempWrap.title = 'Jalankan LibreHardwareMonitor (Remote Web Server :8085) untuk membaca suhu CPU';
      }
    }
  } catch {
    // ignore
  }
}

function startSysMonitorLoop() {
  clearInterval(sysTimer);
  refreshSysStats();
  sysTimer = setInterval(refreshSysStats, currentSettings.monitorIntervalMs || 2500);
}

window.deskorb.getSettings().then(applySettingsToUI).catch(() => startSysMonitorLoop());

if (navigator.getBattery) {
  navigator.getBattery().then((batt) => {
    const updateBatt = () => {
      statBattWrap.style.display = 'flex';
      const pct = Math.round(batt.level * 100);
      statBatt.textContent = `${pct}%`;
      statBattLbl.textContent = batt.charging ? '⚡ CHG' : 'BAT';
      barBatt.style.width = `${pct}%`;
    };
    updateBatt();
    batt.addEventListener('levelchange', updateBatt);
    batt.addEventListener('chargingchange', updateBatt);
  }).catch(() => {});
}

// ========================
// CUSTOM WALLPAPER
// ========================
function applyCustomWallpaper() {
  const savedWp = localStorage.getItem('deskorb-wp-path');
  const wpPath = savedWp === '__none__' ? '' : (savedWp || '');
  const blur = Number(localStorage.getItem('deskorb-wp-blur') ?? 0);
  const dim = Number(localStorage.getItem('deskorb-wp-dim') ?? 43);

  wpBlurSlider.value = String(blur);
  wpBlurVal.textContent = `${blur}px`;
  wpDimSlider.value = String(dim);
  wpDimVal.textContent = `${dim}%`;

  const imgSrc = savedWp === '__none__'
    ? ''
    : (wpPath ? toFileUrl(wpPath) : '../../assets/default-wallpaper.jpg');

  if (imgSrc) {
    customWpLayer.style.backgroundImage = `url("${imgSrc}")`;
    customWpLayer.style.filter = blur > 0 ? `blur(${blur}px)` : 'none';
    customWpLayer.style.transform = blur > 0 ? 'scale(1.06)' : 'none';
    customWpLayer.classList.add('active');
    customWpDim.style.background = `rgba(3, 7, 18, ${dim / 100})`;
    customWpDim.classList.add('active');
  } else {
    customWpLayer.classList.remove('active');
    customWpDim.classList.remove('active');
    customWpLayer.style.backgroundImage = '';
  }
}
applyCustomWallpaper();

wpSettingsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  wpPopover.classList.toggle('open');
});
wpCloseBtn.addEventListener('click', () => wpPopover.classList.remove('open'));
wpPickBtn.addEventListener('click', async () => {
  const picked = await window.deskorb.pickWallpaper();
  if (picked) {
    localStorage.setItem('deskorb-wp-path', picked);
    applyCustomWallpaper();
    showToast('🖼 Wallpaper diperbarui!');
  }
});
wpResetBtn.addEventListener('click', () => {
  localStorage.setItem('deskorb-wp-path', '__none__');
  applyCustomWallpaper();
  showToast('Kembali ke live wallpaper Aurora');
});
wpBlurSlider.addEventListener('input', () => {
  localStorage.setItem('deskorb-wp-blur', wpBlurSlider.value);
  applyCustomWallpaper();
});
wpDimSlider.addEventListener('input', () => {
  localStorage.setItem('deskorb-wp-dim', wpDimSlider.value);
  applyCustomWallpaper();
});

// ========================
// QUICK NOTES & TODO WIDGET
// ========================
let todos = [];
try { todos = JSON.parse(localStorage.getItem('deskorb-todos') || '[]'); } catch { todos = []; }
notesArea.value = localStorage.getItem('deskorb-notes') || '';

function saveTodos() { localStorage.setItem('deskorb-todos', JSON.stringify(todos)); }
function renderTodos() {
  todoListEl.innerHTML = '';
  todos.forEach((t, idx) => {
    const row = document.createElement('div');
    row.className = `todo-item${t.done ? ' done' : ''}`;
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = !!t.done;
    chk.addEventListener('change', () => { t.done = chk.checked; saveTodos(); renderTodos(); });
    const txt = document.createElement('span');
    txt.textContent = t.text;
    const del = document.createElement('button');
    del.className = 'todo-del';
    del.textContent = '✕';
    del.addEventListener('click', () => { todos.splice(idx, 1); saveTodos(); renderTodos(); });
    row.appendChild(chk);
    row.appendChild(txt);
    row.appendChild(del);
    todoListEl.appendChild(row);
  });
}
renderTodos();

notesArea.addEventListener('input', () => localStorage.setItem('deskorb-notes', notesArea.value));

function addTodo() {
  const val = todoInput.value.trim();
  if (!val) return;
  todos.unshift({ text: val, done: false });
  todoInput.value = '';
  saveTodos();
  renderTodos();
}
todoAddBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });

tabNoteBtn.addEventListener('click', () => {
  tabNoteBtn.classList.add('active');
  tabTodoBtn.classList.remove('active');
  paneNote.style.display = 'block';
  paneTodo.style.display = 'none';
});
tabTodoBtn.addEventListener('click', () => {
  tabTodoBtn.classList.add('active');
  tabNoteBtn.classList.remove('active');
  paneNote.style.display = 'none';
  paneTodo.style.display = 'flex';
});

dockNotes.addEventListener('click', () => {
  const willOpen = !notesWidget.classList.contains('open');
  notesWidget.classList.toggle('open', willOpen);
  dockNotes.classList.toggle('active', willOpen);
});
notesCloseBtn.addEventListener('click', () => {
  notesWidget.classList.remove('open');
  dockNotes.classList.remove('active');
});

// Make Notes widget draggable
let dragNote = false, nSX = 0, nSY = 0, nSL = 0, nST = 0;
notesHead.addEventListener('mousedown', (e) => {
  if (e.target.closest('button')) return;
  dragNote = true;
  const r = notesWidget.getBoundingClientRect();
  nSX = e.clientX; nSY = e.clientY; nSL = r.left; nST = r.top;
});
window.addEventListener('mousemove', (e) => {
  if (!dragNote) return;
  notesWidget.style.right = 'auto';
  notesWidget.style.left = `${Math.max(8, Math.min(window.innerWidth - 296, nSL + e.clientX - nSX))}px`;
  notesWidget.style.top = `${Math.max(8, Math.min(window.innerHeight - 120, nST + e.clientY - nSY))}px`;
});
window.addEventListener('mouseup', () => { dragNote = false; });

// Generic draggable helper for mini widgets
function makeDraggable(widgetEl, handleEl) {
  let dragging = false, sx = 0, sy = 0, sl = 0, st = 0;
  handleEl.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    widgetEl.classList.add('dragging-active');
    const r = widgetEl.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    widgetEl.style.right = 'auto';
    widgetEl.style.left = `${Math.max(8, Math.min(window.innerWidth - widgetEl.offsetWidth - 8, sl + e.clientX - sx))}px`;
    widgetEl.style.top = `${Math.max(8, Math.min(window.innerHeight - 100, st + e.clientY - sy))}px`;
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    widgetEl.classList.remove('dragging-active');
  });
}

function clampWidgetToViewport(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const maxLeft = Math.max(8, window.innerWidth - r.width - 8);
  const maxTop = Math.max(8, window.innerHeight - Math.min(r.height, window.innerHeight - 16) - 8);

  if (el.style.left && el.style.left !== 'auto') {
    const curL = parseFloat(el.style.left) || r.left;
    el.style.left = `${Math.max(8, Math.min(maxLeft, curL))}px`;
  }
  if (el.style.top && el.style.top !== 'auto') {
    const curT = parseFloat(el.style.top) || r.top;
    el.style.top = `${Math.max(8, Math.min(maxTop, curT))}px`;
  }
}

function clampAllWidgets() {
  [musicWidget, movieWidget, videoCutWidget, bgRmWidget, gfxStudioWidget, utilStudioWidget, ytWidget, dlWidget, soundWidget, timerWidget, notesWidget, infoWidget, gameWidget, officeOrbWrap, catHubWrap, radialOrbWrap].forEach(clampWidgetToViewport);
  syncYtViewBounds();
}

window.addEventListener('resize', () => {
  requestAnimationFrame(clampAllWidgets);
});

makeDraggable(soundWidget, soundHead);
makeDraggable(timerWidget, timerHead);
makeDraggable(dlWidget, dlHead);

makeDraggable(musicWidget, musicHead);

// ========================
// OFFLINE LOCAL MUSIC PLAYER (Playlists + Vinyl + Live FFT Visualizer)
// ========================
(function initOfflineMusicPlayer() {
  if (!musicWidget) return;
  const STORE_KEY = 'deskorb-music-playlists';
  let playlists = [];
  try { playlists = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch { playlists = []; }
  if (!Array.isArray(playlists) || playlists.length === 0) {
    playlists = [{ id: 'fav', name: 'Favorit', tracks: [] }];
  }
  let activePlId = localStorage.getItem('deskorb-music-active-pl') || playlists[0].id;
  if (!playlists.some((p) => p.id === activePlId)) activePlId = playlists[0].id;
  let currentTrackIdx = -1;
  let shuffle = localStorage.getItem('deskorb-music-shuffle') === 'true';
  let repeat = localStorage.getItem('deskorb-music-repeat') === 'true';
  let vol = Number(localStorage.getItem('deskorb-music-vol') ?? 80);

  const audio = new Audio();
  audio.volume = Math.max(0, Math.min(1, vol / 100));
  mpVol.value = String(vol);
  mpVolVal.textContent = `${vol}%`;
  mpShuffleBtn.classList.toggle('active', shuffle);
  mpRepeatBtn.classList.toggle('active', repeat);

  // Real-time Web Audio FFT Spectrum Visualizer
  let audioCtx = null, analyser = null, dataArr = null, vizRaf = null;
  function ensureAnalyser() {
    if (audioCtx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
      const src = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      dataArr = new Uint8Array(analyser.frequencyBinCount);
    } catch {}
  }

  function drawViz() {
    if (!mpVizCanvas) return;
    const ctx = mpVizCanvas.getContext('2d');
    const w = mpVizCanvas.width, h = mpVizCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (analyser && dataArr && !audio.paused) {
      analyser.getByteFrequencyData(dataArr);
      const count = 28;
      const gap = 3;
      const barW = (w - gap * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const v = dataArr[i] / 255;
        const bh = Math.max(3, v * (h - 6));
        const grad = ctx.createLinearGradient(0, h, 0, h - bh);
        grad.addColorStop(0, '#f43f5e');
        grad.addColorStop(0.55, '#a855f7');
        grad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = grad;
        ctx.fillRect(i * (barW + gap), h - bh, barW, bh);
      }
      vizRaf = requestAnimationFrame(drawViz);
    } else {
      vizRaf = null;
    }
  }

  function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(playlists));
    localStorage.setItem('deskorb-music-active-pl', activePlId);
  }

  function getActivePl() {
    return playlists.find((p) => p.id === activePlId) || playlists[0];
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function setPlayingUi(isPlaying) {
    document.body.classList.toggle('music-playing', isPlaying);
    musicWidget.classList.toggle('playing', isPlaying);
    mpEq.classList.toggle('playing', isPlaying);
    mpPlayBtn.textContent = isPlaying ? '❚❚' : '▶';
    if (isPlaying && !vizRaf) drawViz();
  }

  function renderPlaylists() {
    mpPlSelect.innerHTML = '';
    for (const pl of playlists) {
      const opt = document.createElement('option');
      opt.value = pl.id;
      opt.textContent = `${pl.name} (${pl.tracks.length})`;
      mpPlSelect.appendChild(opt);
    }
    mpPlSelect.value = activePlId;
  }

  function renderTracks() {
    const pl = getActivePl();
    mpTrackList.innerHTML = '';
    if (!pl.tracks.length) {
      mpTrackList.innerHTML = '<div style="text-align:center;font-size:11px;color:var(--text-3);padding:20px 8px;">Playlist kosong — klik <b>+ File</b> atau <b>+ Folder</b></div>';
      return;
    }
    pl.tracks.forEach((tr, idx) => {
      const row = document.createElement('div');
      row.className = `mp-track-item${idx === currentTrackIdx ? ' active' : ''}`;
      const ico = document.createElement('span');
      ico.textContent = idx === currentTrackIdx && !audio.paused ? '🔊' : '♪';
      ico.style.fontSize = '11px';
      const name = document.createElement('span');
      name.className = 'mp-track-name';
      name.textContent = tr.name;
      name.title = tr.path;
      const del = document.createElement('button');
      del.className = 'mp-track-del';
      del.textContent = '✕';
      del.title = 'Hapus lagu';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        pl.tracks.splice(idx, 1);
        if (currentTrackIdx === idx) {
          audio.pause();
          currentTrackIdx = -1;
          setPlayingUi(false);
          mpTrackTitle.textContent = 'Belum ada lagu diputar';
          mpTrackSub.textContent = pl.name;
        } else if (currentTrackIdx > idx) {
          currentTrackIdx--;
        }
        saveState();
        renderPlaylists();
        renderTracks();
      });
      row.appendChild(ico);
      row.appendChild(name);
      row.appendChild(del);
      row.addEventListener('click', () => playTrack(idx));
      mpTrackList.appendChild(row);
    });
  }

  function playTrack(idx) {
    const pl = getActivePl();
    if (!pl.tracks.length) return;
    if (idx < 0) idx = pl.tracks.length - 1;
    if (idx >= pl.tracks.length) idx = 0;
    currentTrackIdx = idx;
    const tr = pl.tracks[idx];
    ensureAnalyser();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    audio.src = toFileUrl(tr.path);
    mpTrackTitle.textContent = tr.name;
    mpTrackTitle.title = tr.path;
    mpTrackSub.textContent = `${pl.name} • ${idx + 1}/${pl.tracks.length}`;
    audio.play().then(() => {
      setPlayingUi(true);
      renderTracks();
    }).catch(() => {
      showToast('Gagal memutar file audio', 'err');
      setPlayingUi(false);
    });
  }

  function nextTrack() {
    const pl = getActivePl();
    if (!pl.tracks.length) return;
    if (shuffle && pl.tracks.length > 1) {
      let n = currentTrackIdx;
      while (n === currentTrackIdx) n = Math.floor(Math.random() * pl.tracks.length);
      playTrack(n);
    } else {
      playTrack(currentTrackIdx + 1);
    }
  }

  function prevTrack() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    playTrack(currentTrackIdx - 1);
  }

  audio.addEventListener('timeupdate', () => {
    mpCurTime.textContent = fmtTime(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      mpDurTime.textContent = fmtTime(audio.duration);
      mpSeek.value = String((audio.currentTime / audio.duration) * 100);
    }
  });
  audio.addEventListener('ended', () => {
    if (repeat) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      nextTrack();
    }
  });
  audio.addEventListener('pause', () => {
    setPlayingUi(false);
    renderTracks();
  });
  audio.addEventListener('play', () => {
    setPlayingUi(true);
    renderTracks();
  });

  mpSeek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(mpSeek.value) / 100) * audio.duration;
    }
  });
  mpVol.addEventListener('input', () => {
    vol = Number(mpVol.value);
    audio.volume = vol / 100;
    mpVolVal.textContent = `${vol}%`;
    localStorage.setItem('deskorb-music-vol', String(vol));
  });

  mpPlayBtn.addEventListener('click', () => {
    if (!audio.src) {
      if (getActivePl().tracks.length) playTrack(0);
      else showToast('Tambahkan lagu lokal dulu (+ File / + Folder)');
      return;
    }
    if (audio.paused) {
      ensureAnalyser();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });
  mpNextBtn.addEventListener('click', nextTrack);
  mpPrevBtn.addEventListener('click', prevTrack);
  mpShuffleBtn.addEventListener('click', () => {
    shuffle = !shuffle;
    mpShuffleBtn.classList.toggle('active', shuffle);
    localStorage.setItem('deskorb-music-shuffle', String(shuffle));
  });
  mpRepeatBtn.addEventListener('click', () => {
    repeat = !repeat;
    mpRepeatBtn.classList.toggle('active', repeat);
    localStorage.setItem('deskorb-music-repeat', String(repeat));
  });

  mpPlSelect.addEventListener('change', () => {
    activePlId = mpPlSelect.value;
    currentTrackIdx = -1;
    saveState();
    renderTracks();
  });

  mpAddFileBtn.addEventListener('click', async () => {
    const files = await window.deskorb.pickMusicFiles();
    if (!files || !files.length) return;
    const pl = getActivePl();
    const existing = new Set(pl.tracks.map((t) => t.path));
    let added = 0;
    for (const f of files) {
      if (!existing.has(f.path)) {
        pl.tracks.push(f);
        added++;
      }
    }
    saveState();
    renderPlaylists();
    renderTracks();
    showToast(`♪ ${added} lagu ditambahkan ke ${pl.name}`);
  });

  mpAddFolderBtn.addEventListener('click', async () => {
    const res = await window.deskorb.pickMusicFolder();
    if (!res || !res.tracks || !res.tracks.length) {
      showToast('Tidak ada file audio di folder tersebut', 'err');
      return;
    }
    const id = `pl-${Date.now()}`;
    playlists.push({ id, name: res.folderName || 'Playlist Baru', tracks: res.tracks });
    activePlId = id;
    currentTrackIdx = -1;
    saveState();
    renderPlaylists();
    renderTracks();
    showToast(`🎶 Playlist "${res.folderName}" (${res.tracks.length} lagu) siap!`);
  });

  mpNewPlBtn.addEventListener('click', () => {
    openInputModal('Nama Playlist Baru', `Playlist ${playlists.length + 1}`, (val) => {
      const name = (val || '').trim();
      if (!name) return;
      const id = `pl-${Date.now()}`;
      playlists.push({ id, name, tracks: [] });
      activePlId = id;
      currentTrackIdx = -1;
      saveState();
      renderPlaylists();
      renderTracks();
      showToast(`Playlist "${name}" dibuat`);
    });
  });

  mpDelPlBtn.addEventListener('click', () => {
    if (playlists.length <= 1) {
      showToast('Minimal harus ada 1 playlist', 'err');
      return;
    }
    playlists = playlists.filter((p) => p.id !== activePlId);
    activePlId = playlists[0].id;
    currentTrackIdx = -1;
    saveState();
    renderPlaylists();
    renderTracks();
    showToast('Playlist dihapus');
  });

  musicCloseBtn.addEventListener('click', () => {
    musicWidget.classList.remove('open');
    dockYtm.classList.remove('active');
  });

  renderPlaylists();
  renderTracks();
})();

// ========================
// INTEGRATED INTERNAL YOUTUBE (Native WebContentsView — zero freeze!)
// ========================
function getYtSlotBounds() {
  const r = ytViewSlot.getBoundingClientRect();
  return { x: r.left, y: r.top, width: r.width, height: r.height };
}

function syncYtViewBounds() {
  if (!ytWidget.classList.contains('open')) return;
  const b = getYtSlotBounds();
  if (b.width > 10 && b.height > 10) {
    window.deskorb.ytSetBounds(b);
  }
}

function setYtOpen(open) {
  ytWidget.classList.toggle('open', open);
  dockYt.classList.toggle('active', open);
  if (open) {
    requestAnimationFrame(() => {
      if (!ytWidget.classList.contains('expanded')) clampWidgetToViewport(ytWidget);
      requestAnimationFrame(() => {
        window.deskorb.ytSetVisible(true, getYtSlotBounds());
      });
    });
  } else {
    window.deskorb.ytSetVisible(false);
  }
}

(function initYtDrag() {
  let dragging = false, sx = 0, sy = 0, sl = 0, st = 0;
  ytHead.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') || ytWidget.classList.contains('expanded')) return;
    dragging = true;
    const r = ytWidget.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    ytWidget.style.marginLeft = '0';
    ytWidget.style.right = 'auto';
    ytWidget.style.left = `${Math.max(8, Math.min(window.innerWidth - ytWidget.offsetWidth - 8, sl + e.clientX - sx))}px`;
    ytWidget.style.top = `${Math.max(8, Math.min(window.innerHeight - 100, st + e.clientY - sy))}px`;
    syncYtViewBounds();
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    syncYtViewBounds();
  });
})();

function submitYtSearch() {
  const q = ytSearchInput.value.trim();
  if (!q) return;
  window.deskorb.ytControl({ action: 'search', query: q });
}

ytBackBtn.addEventListener('click', () => window.deskorb.ytControl('back'));
ytFwdBtn.addEventListener('click', () => window.deskorb.ytControl('forward'));
ytHomeBtn.addEventListener('click', () => window.deskorb.ytControl('home'));
ytReloadBtn.addEventListener('click', () => window.deskorb.ytControl('reload'));
ytGoBtn.addEventListener('click', submitYtSearch);
ytSearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitYtSearch();
  }
});
ytExternalBtn.addEventListener('click', () => window.deskorb.ytControl('open_external'));
document.getElementById('ytDownloadBtn')?.addEventListener('click', async () => {
  const res = await window.deskorb.ytControl('get_url');
  const url = res?.url || '';
  if (!url || !/youtube\.com|youtu\.be/i.test(url)) {
    showToast('Buka video YouTube dulu sebelum download');
    return;
  }
  dlUrlInput.value = url;
  dlWidget.classList.add('open');
  dockDl.classList.add('active');
  clampWidgetToViewport(dlWidget);
  if (/\/playlist\?/i.test(url)) {
    dlPlaylistChk.checked = true;
    showToast('⬇ Link playlist dikirim ke Download Studio');
  } else {
    dlPlaylistChk.checked = false;
    showToast('⬇ Link video dikirim ke Download Studio');
  }
});
ytExpandBtn.addEventListener('click', () => {
  const expanded = ytWidget.classList.toggle('expanded');
  ytExpandBtn.textContent = expanded ? '❐' : '⛶';
  ytExpandBtn.title = expanded ? 'Kembalikan Ukuran' : 'Perbesar';
  requestAnimationFrame(() => requestAnimationFrame(syncYtViewBounds));
});
ytCloseBtn.addEventListener('click', () => setYtOpen(false));

window.deskorb.onYtToggleUi(() => setYtOpen(!ytWidget.classList.contains('open')));
window.deskorb.onYtNavState((state) => {
  if (!state) return;
  ytBackBtn.disabled = !state.canGoBack;
  ytFwdBtn.disabled = !state.canGoForward;
  if (state.title) {
    ytTitleLabel.textContent = `— ${state.title.replace(/\s*-\s*YouTube$/i, '')}`;
    ytTitleLabel.title = state.title;
  }
});

// ========================
// YOUTUBE DOWNLOADER STUDIO
// ========================
let dlOutputDir = null;
let detectedEntries = [];
const dlCardMap = new Map(); // jobId -> { el, title, fill, meta, actions, status }

function syncFpsDisabled() {
  const isAudio = dlQualitySelect.value === 'mp3' || dlQualitySelect.value === 'm4a';
  dlFpsSelect.disabled = isAudio;
  dlFpsSelect.style.opacity = isAudio ? '0.4' : '1';
}
dlQualitySelect.addEventListener('change', syncFpsDisabled);
syncFpsDisabled();

function updateSelectedCount() {
  const count = dlPickerList.querySelectorAll('input[type="checkbox"]:checked').length;
  dlQueueSelectedBtn.textContent = `⬇ Masukkan Terpilih ke Queue (${count})`;
  dlQueueSelectedBtn.disabled = count === 0;
}

function renderPlaylistPicker(data) {
  detectedEntries = data.entries || [];
  dlPickerTitle.textContent = `${data.playlistTitle} (${detectedEntries.length} item)`;
  dlPickerList.innerHTML = '';
  detectedEntries.forEach((entry, idx) => {
    const label = document.createElement('label');
    label.className = 'dl-pick-item';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = true;
    chk.dataset.idx = String(idx);
    chk.addEventListener('change', updateSelectedCount);
    const title = document.createElement('span');
    title.className = 't';
    title.textContent = `${entry.index}. ${entry.title}`;
    title.title = entry.title;
    const dur = document.createElement('span');
    dur.className = 'd';
    dur.textContent = entry.duration || '';
    label.appendChild(chk);
    label.appendChild(title);
    label.appendChild(dur);
    dlPickerList.appendChild(label);
  });
  dlPicker.classList.add('open');
  updateSelectedCount();
}

let dlDetectTimer = null;

async function inspectUrlList() {
  const url = dlUrlInput.value.trim();
  if (!url) {
    showToast('Paste URL video/playlist dulu', 'err');
    return;
  }

  dlInspectBtn.disabled = true;
  dlAddBtn.disabled = true;
  dlInspectBtn.textContent = '⏳...';
  dlDetectStatus.className = 'dl-detect-status show';
  dlDetectBar.style.display = 'block';
  dlDetectText.textContent = '⏳ Mendeteksi daftar video dari link...';
  const startedAt = Date.now();
  dlDetectElapsed.textContent = '0s';
  clearInterval(dlDetectTimer);
  dlDetectTimer = setInterval(() => {
    const sec = Math.floor((Date.now() - startedAt) / 1000);
    dlDetectElapsed.textContent = `${sec}s`;
  }, 500);

  try {
    const data = await window.deskorb.ytdlInspect(url);
    clearInterval(dlDetectTimer);
    const totalSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    dlDetectBar.style.display = 'none';
    dlDetectStatus.className = 'dl-detect-status show ok';
    dlDetectText.textContent = `✓ Selesai! Ditemukan ${data.entries.length} video`;
    dlDetectElapsed.textContent = `${totalSec}s`;
    renderPlaylistPicker(data);
    showToast(`🔍 Ditemukan ${data.entries.length} item`);
  } catch (err) {
    clearInterval(dlDetectTimer);
    dlDetectBar.style.display = 'none';
    dlDetectStatus.className = 'dl-detect-status show err';
    dlDetectText.textContent = `✕ Gagal deteksi: ${err.message}`;
    showToast(err.message, 'err');
  } finally {
    dlInspectBtn.disabled = false;
    dlAddBtn.disabled = false;
    dlInspectBtn.textContent = '🔍 Deteksi';
  }
}

dlInspectBtn.addEventListener('click', inspectUrlList);
dlPickAllBtn.addEventListener('click', () => {
  dlPickerList.querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = true; });
  updateSelectedCount();
});
dlPickNoneBtn.addEventListener('click', () => {
  dlPickerList.querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = false; });
  updateSelectedCount();
});
dlPickCloseBtn.addEventListener('click', () => dlPicker.classList.remove('open'));
dlQueueSelectedBtn.addEventListener('click', async () => {
  const checked = Array.from(dlPickerList.querySelectorAll('input[type="checkbox"]:checked'))
    .map((c) => detectedEntries[Number(c.dataset.idx)])
    .filter(Boolean);
  if (!checked.length) return;

  const quality = dlQualitySelect.value;
  const fps = dlFpsSelect.value;
  for (const item of checked) {
    await window.deskorb.ytdlEnqueue({
      url: item.url,
      title: item.title,
      quality,
      fps,
      outputDir: dlOutputDir,
      playlist: false
    });
  }
  dlPicker.classList.remove('open');
  dlUrlInput.value = '';
  showToast(`⬇ ${checked.length} video masuk queue`);
});

async function refreshDlStatus() {
  try {
    const st = await window.deskorb.ytdlStatus();
    if (st.ready) {
      dlStatusPill.textContent = st.hasFfmpeg ? '✓ Ready' : '⚠ No FFmpeg';
      dlStatusPill.classList.toggle('warn', !st.hasFfmpeg);
      dlMissingNote.style.display = 'none';
    } else {
      dlStatusPill.textContent = '⚠ Perlu yt-dlp';
      dlStatusPill.classList.add('warn');
      dlMissingNote.style.display = 'block';
    }
  } catch {
    // ignore
  }
}

function getJobStatusText(job) {
  switch (job.status) {
    case 'queued': return 'Menunggu...';
    case 'downloading':
      return `Mengunduh ${job.progress.toFixed(0)}%${job.speed ? ` • ${job.speed}` : ''}${job.eta ? ` • ETA ${job.eta}` : ''}`;
    case 'merging': return 'Menggabungkan video/audio...';
    case 'paused': return `⏸ Dijeda (${job.progress.toFixed(0)}%)`;
    case 'done': return '✓ Selesai';
    case 'canceled': return 'Dibatalkan';
    case 'error': return job.error || 'Error';
    default: return job.status;
  }
}

function buildJobActions(actionsEl, job) {
  actionsEl.innerHTML = '';
  const mkBtn = (text, title, color, onClick) => {
    const b = document.createElement('button');
    b.className = 'todo-del';
    if (color) b.style.color = color;
    b.textContent = text;
    b.title = title;
    b.addEventListener('click', onClick);
    actionsEl.appendChild(b);
  };

  if (job.status === 'done') {
    mkBtn('📁', 'Buka folder', '#a7f3d0', () => window.deskorb.openPath(job.outputDir));
    mkBtn('↻', 'Redownload ulang', '#bae6fd', () => window.deskorb.ytdlRedownload(job.id));
    mkBtn('✕', 'Hapus dari list', null, () => window.deskorb.ytdlRemove(job.id));
  } else if (job.status === 'downloading') {
    mkBtn('⏸', 'Jeda (Pause)', '#fde68a', () => window.deskorb.ytdlPause(job.id));
    mkBtn('■', 'Batalkan', '#fca5a5', () => window.deskorb.ytdlCancel(job.id));
  } else if (job.status === 'queued') {
    mkBtn('⏸', 'Jeda (Pause)', '#fde68a', () => window.deskorb.ytdlPause(job.id));
    mkBtn('■', 'Batalkan', '#fca5a5', () => window.deskorb.ytdlCancel(job.id));
  } else if (job.status === 'paused' || job.status === 'error' || job.status === 'canceled') {
    mkBtn('▶', 'Lanjutkan (Resume)', '#6ee7b7', () => window.deskorb.ytdlResume(job.id));
    mkBtn('↻', 'Redownload dari awal', '#bae6fd', () => window.deskorb.ytdlRedownload(job.id));
    mkBtn('✕', 'Hapus dari list', null, () => window.deskorb.ytdlRemove(job.id));
  } else {
    mkBtn('✕', 'Hapus dari list', null, () => window.deskorb.ytdlRemove(job.id));
  }
}

// Smooth in-place DOM patching — ZERO flicker during download progress updates!
function renderDlQueue(queue) {
  const list = queue || [];
  if (list.length === 0) {
    dlCardMap.clear();
    dlQueueList.innerHTML = '<div style="text-align:center;font-size:11px;color:var(--text-3);padding:12px;">Belum ada antrean download.</div>';
    return;
  }

  // Remove empty placeholder if present
  if (dlCardMap.size === 0) dlQueueList.innerHTML = '';

  const aliveIds = new Set(list.map((j) => j.id));
  for (const [id, entry] of dlCardMap.entries()) {
    if (!aliveIds.has(id)) {
      entry.el.remove();
      dlCardMap.delete(id);
    }
  }

  const ordered = [...list].reverse();
  ordered.forEach((job) => {
    const isAudio = job.quality === 'mp3' || job.quality === 'm4a';
    const badgeTxt = isAudio ? job.quality.toUpperCase() : `${job.quality}p${job.fps && job.fps !== 'best' ? ` • ${job.fps}fps` : ''}`;

    let rec = dlCardMap.get(job.id);
    if (!rec) {
      const card = document.createElement('div');
      card.className = `dl-item ${job.status}`;

      const top = document.createElement('div');
      top.className = 'dl-item-top';

      const title = document.createElement('span');
      title.className = 'dl-item-title';

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:4px;flex-shrink:0;';

      top.appendChild(title);
      top.appendChild(actions);

      const track = document.createElement('div');
      track.className = 'dl-prog-track';
      const fill = document.createElement('div');
      fill.className = 'dl-prog-fill';
      track.appendChild(fill);

      const meta = document.createElement('div');
      meta.className = 'dl-meta';
      const metaLeft = document.createElement('span');
      const metaRight = document.createElement('span');
      meta.appendChild(metaLeft);
      meta.appendChild(metaRight);

      card.appendChild(top);
      card.appendChild(track);
      card.appendChild(meta);

      rec = { el: card, title, actions, fill, metaLeft, metaRight, status: null };
      dlCardMap.set(job.id, rec);
      dlQueueList.prepend(card);
    }

    // Patch in place (no DOM rebuild -> no blink!)
    const nextClass = `dl-item ${job.status}`;
    if (rec.el.className !== nextClass) rec.el.className = nextClass;
    const nextTitle = `${job.itemInfo ? `[${job.itemInfo}] ` : ''}${job.title}`;
    if (rec.title.textContent !== nextTitle) {
      rec.title.textContent = nextTitle;
      rec.title.title = job.url;
    }
    rec.fill.style.width = `${job.progress || 0}%`;
    rec.metaLeft.textContent = getJobStatusText(job);
    rec.metaRight.textContent = badgeTxt;

    if (rec.status !== job.status) {
      rec.status = job.status;
      buildJobActions(rec.actions, job);
    }
  });
}

window.deskorb.ytdlDefaultDir().then((dir) => {
  dlOutputDir = dir;
  dlDestText.textContent = dir ? getBaseName(dir) : 'Downloads';
  dlDestText.title = dir || '';
}).catch(() => {});

dlPickDirBtn.addEventListener('click', async () => {
  const dir = await window.deskorb.pickFolder();
  if (dir) {
    dlOutputDir = dir;
    dlDestText.textContent = getBaseName(dir);
    dlDestText.title = dir;
  }
});

dlAddBtn.addEventListener('click', async () => {
  const url = dlUrlInput.value.trim();
  if (!url) {
    showToast('Paste URL video/playlist dulu', 'err');
    return;
  }
  // Strictly obey the "List" checkbox: scan playlist ONLY when checked
  if (dlPlaylistChk.checked) {
    await inspectUrlList();
    return;
  }
  try {
    await window.deskorb.ytdlEnqueue({
      url,
      quality: dlQualitySelect.value,
      fps: dlFpsSelect.value,
      outputDir: dlOutputDir,
      playlist: false
    });
    dlUrlInput.value = '';
    showToast('⬇ Ditambahkan ke queue');
  } catch (err) {
    showToast(err.message, 'err');
  }
});
dlUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') dlAddBtn.click(); });

dlClearBtn.addEventListener('click', () => window.deskorb.ytdlClearFinished());
window.deskorb.onYtdlUpdated(renderDlQueue);
window.deskorb.ytdlQueue().then(renderDlQueue).catch(() => {});

dockDl.addEventListener('click', () => {
  const willOpen = !dlWidget.classList.contains('open');
  dlWidget.classList.toggle('open', willOpen);
  dockDl.classList.toggle('active', willOpen);
  if (willOpen) refreshDlStatus();
});
dlCloseBtn.addEventListener('click', () => {
  dlWidget.classList.remove('open');
  dockDl.classList.remove('active');
});

// ========================
// AMBIENT SOUND STUDIO (100% Web Audio API Offline)
// ========================
let audioCtx = null;
let masterGain = null;
const activeSounds = new Map(); // soundId -> { stop }

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = (Number(soundVolSlider.value) / 100) * 0.45;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function createNoiseBuffer(type = 'brown') {
  const len = audioCtx.sampleRate * 3;
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'brown') {
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 2.8;
    } else if (type === 'pink') {
      data[i] = (last + 0.08 * white) / 1.08;
      last = data[i];
      data[i] *= 1.6;
    } else {
      data[i] = white * 0.6;
    }
  }
  return buf;
}

function startAmbientSound(id) {
  ensureAudio();
  const src = audioCtx.createBufferSource();
  src.loop = true;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(id === 'rain' ? 0.65 : id === 'ocean' ? 0.85 : 0.45, audioCtx.currentTime + 0.6);

  const filter = audioCtx.createBiquadFilter();
  let lfo = null;

  if (id === 'rain') {
    src.buffer = createNoiseBuffer('pink');
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;
  } else if (id === 'ocean') {
    src.buffer = createNoiseBuffer('brown');
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 0.32;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
  } else if (id === 'wind') {
    src.buffer = createNoiseBuffer('pink');
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.6;
    lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  } else {
    src.buffer = createNoiseBuffer('brown');
    filter.type = 'lowpass';
    filter.frequency.value = 680;
  }

  src.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  src.start();

  return {
    stop: () => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        setTimeout(() => {
          try { src.stop(); if (lfo) lfo.stop(); } catch {}
        }, 380);
      } catch {
        try { src.stop(); if (lfo) lfo.stop(); } catch {}
      }
    }
  };
}

function playSoftChime() {
  ensureAudio();
  const now = audioCtx.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    g.gain.setValueAtTime(0.001, now + i * 0.14);
    g.gain.exponentialRampToValueAtTime(0.22, now + i * 0.14 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 1.2);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.25);
  });
}

soundWidget.querySelectorAll('.sound-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.sound;
    if (activeSounds.has(id)) {
      activeSounds.get(id).stop();
      activeSounds.delete(id);
      btn.classList.remove('active');
    } else {
      activeSounds.set(id, startAmbientSound(id));
      btn.classList.add('active');
    }
    soundEq.classList.toggle('playing', activeSounds.size > 0);
  });
});

soundVolSlider.addEventListener('input', () => {
  const v = Number(soundVolSlider.value);
  soundVolVal.textContent = `${v}%`;
  if (masterGain) masterGain.gain.value = (v / 100) * 0.45;
});

dockSound.addEventListener('click', () => {
  const willOpen = !soundWidget.classList.contains('open');
  soundWidget.classList.toggle('open', willOpen);
  dockSound.classList.toggle('active', willOpen);
});
soundCloseBtn.addEventListener('click', () => {
  soundWidget.classList.remove('open');
  dockSound.classList.remove('active');
});

// ========================
// POMODORO FOCUS TIMER
// ========================
const POMO_CIRC = 408;
let pomoTotalSec = 25 * 60;
let pomoRemainSec = 25 * 60;
let pomoInterval = null;

function renderPomo() {
  const m = String(Math.floor(pomoRemainSec / 60)).padStart(2, '0');
  const s = String(pomoRemainSec % 60).padStart(2, '0');
  pomoTime.textContent = `${m}:${s}`;
  const ratio = pomoTotalSec > 0 ? pomoRemainSec / pomoTotalSec : 1;
  pomoProg.style.strokeDashoffset = String(Math.round(POMO_CIRC * (1 - ratio)));
}

function stopPomo() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoStartBtn.textContent = '▶ Mulai';
}

pomoStartBtn.addEventListener('click', () => {
  if (pomoInterval) {
    stopPomo();
    return;
  }
  if (pomoRemainSec <= 0) pomoRemainSec = pomoTotalSec;
  pomoStartBtn.textContent = '❚❚ Jeda';
  pomoInterval = setInterval(() => {
    pomoRemainSec--;
    renderPomo();
    if (pomoRemainSec <= 0) {
      stopPomo();
      playSoftChime();
      showToast(`⏱ Waktu ${pomoLbl.textContent} selesai!`, 'ok');
    }
  }, 1000);
});

pomoResetBtn.addEventListener('click', () => {
  stopPomo();
  pomoRemainSec = pomoTotalSec;
  renderPomo();
});

timerWidget.querySelectorAll('.pomo-mode').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopPomo();
    timerWidget.querySelectorAll('.pomo-mode').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    pomoTotalSec = Number(btn.dataset.min) * 60;
    pomoRemainSec = pomoTotalSec;
    pomoLbl.textContent = btn.dataset.lbl;
    renderPomo();
  });
});

function applyCustomPomo() {
  const mins = parseInt(pomoCustomMin.value, 10);
  if (!Number.isFinite(mins) || mins < 1 || mins > 180) {
    showToast('Masukkan angka menit antara 1 - 180', 'err');
    return;
  }
  stopPomo();
  timerWidget.querySelectorAll('.pomo-mode').forEach((b) => b.classList.remove('active'));
  pomoTotalSec = mins * 60;
  pomoRemainSec = pomoTotalSec;
  pomoLbl.textContent = `Custom ${mins}m`;
  pomoCustomMin.value = '';
  renderPomo();
  showToast(`⏱ Timer diset ${mins} menit`);
}
pomoCustomSetBtn.addEventListener('click', applyCustomPomo);
pomoCustomMin.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyCustomPomo(); });

dockTimer.addEventListener('click', () => {
  const willOpen = !timerWidget.classList.contains('open');
  timerWidget.classList.toggle('open', willOpen);
  dockTimer.classList.toggle('active', willOpen);
});
dockYtm.addEventListener('click', () => {
  const open = musicWidget.classList.toggle('open');
  dockYtm.classList.toggle('active', open);
  if (open) clampWidgetToViewport(musicWidget);
});
dockYt.addEventListener('click', () => {
  setYtOpen(!ytWidget.classList.contains('open'));
});
timerCloseBtn.addEventListener('click', () => {
  timerWidget.classList.remove('open');
  dockTimer.classList.remove('active');
});
renderPomo();

// ========================
// GLASS INPUT MODAL (Rename & New Folder)
// ========================
function openInputModal(title, defaultValue, onConfirm) {
  inputModalTitle.textContent = title;
  inputModalField.value = defaultValue || '';
  inputCallback = onConfirm;
  inputBackdrop.classList.add('open');
  setTimeout(() => {
    inputModalField.focus();
    const dot = inputModalField.value.lastIndexOf('.');
    if (dot > 0 && title.includes('Rename')) inputModalField.setSelectionRange(0, dot);
    else inputModalField.select();
  }, 40);
}

function closeInputModal() {
  inputBackdrop.classList.remove('open');
  inputCallback = null;
}

async function submitInputModal() {
  if (!inputCallback) return;
  const val = inputModalField.value.trim();
  const cb = inputCallback;
  closeInputModal();
  await cb(val);
}

inputCloseBtn.addEventListener('click', closeInputModal);
inputCancelBtn.addEventListener('click', closeInputModal);
inputSaveBtn.addEventListener('click', submitInputModal);
inputModalField.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitInputModal(); });
inputBackdrop.addEventListener('click', (e) => { if (e.target === inputBackdrop) closeInputModal(); });

function triggerRename(item) {
  openInputModal(`Rename "${item.name}"`, item.name, async (newName) => {
    if (!newName || newName === item.name) return;
    try {
      await window.deskorb.renameItem(item.path, newName);
      showToast(`✓ Diubah jadi ${newName}`);
      await loadDesktop(currentDirPath);
    } catch (err) {
      showToast(`Gagal rename: ${err.message}`, 'err');
    }
  });
}

function triggerNewFolder(parentDir) {
  openInputModal('Folder Baru', 'Folder Baru', async (name) => {
    if (!name) return;
    try {
      await window.deskorb.createFolder(parentDir, name);
      showToast(`📁 Folder "${name}" dibuat`);
      await loadDesktop(currentDirPath);
    } catch (err) {
      showToast(`Gagal buat folder: ${err.message}`, 'err');
    }
  });
}

// F2 quick rename for hovered item
window.addEventListener('keydown', (e) => {
  if (e.key === 'F2' && hoveredItem && !studioOverlayOpen()) {
    e.preventDefault();
    triggerRename(hoveredItem);
  }
});

// ========================
// PINNED APPS IN DOCK
// ========================
function savePins() { localStorage.setItem('deskorb-pins', JSON.stringify(pinnedItems)); }
function isPinned(itemPath) { return pinnedItems.some((p) => p.path === itemPath); }

function togglePin(item) {
  if (isPinned(item.path)) {
    pinnedItems = pinnedItems.filter((p) => p.path !== item.path);
    showToast(`Unpinned: ${item.name}`);
  } else {
    pinnedItems.push({ path: item.path, name: item.name, isDirectory: !!item.isDirectory, category: item.category });
    showToast(`📌 Dipin ke Dock: ${item.name.replace(/\.(lnk|url)$/i, '')}`);
  }
  savePins();
  renderDockPins();
}

function renderDockPins() {
  dockPinsEl.innerHTML = '';
  // Pinned custom apps now live cleanly inside the Radial "Pinned" Hub!
  if (typeof activeCatHub !== 'undefined' && activeCatHub === 'pinned' && typeof renderCatHub === 'function') {
    renderCatHub('pinned');
  }
}

// Add Custom App (.exe / .lnk) directly to Dock
document.getElementById('dockAddApp')?.addEventListener('click', async () => {
  try {
    const paths = await window.deskorb.pickApp();
    if (!paths || !paths.length) return;
    let added = 0;
    for (const p of paths) {
      if (!p || isPinned(p)) continue;
      const name = p.split(/[\\/]/).pop() || p;
      pinnedItems.push({ path: p, name, isDirectory: false, category: 'apps' });
      added++;
    }
    if (added > 0) {
      savePins();
      renderDockPins();
      showToast(`📌 ${added} aplikasi ditambahkan ke Dock`);
    } else {
      showToast('Aplikasi sudah ada di Dock');
    }
  } catch (err) {
    showToast(`Gagal menambah app: ${err.message}`, 'err');
  }
});

// Unified Drag & Drop Reorder for ALL Dock items (built-in + custom pinned apps!)
const DOCK_ORDER_KEY = 'deskorb-dock-order';
function getDockKey(el) {
  return el.dataset.dockKey || el.id || '';
}
function applyDockOrder() {
  const dockEl = document.querySelector('.dock');
  if (!dockEl) return;
  try {
    const saved = JSON.parse(localStorage.getItem(DOCK_ORDER_KEY) || '[]');
    if (!Array.isArray(saved) || saved.length === 0) return;
    const btns = Array.from(dockEl.querySelectorAll(':scope > .dock-item'));
    const map = new Map(btns.map((b) => [getDockKey(b), b]));
    for (const key of saved) {
      const el = map.get(key);
      if (el) dockEl.appendChild(el);
    }
  } catch {}
}

(function initDockReorder() {
  const dockEl = document.querySelector('.dock');
  if (!dockEl) return;

  dockEl.querySelectorAll(':scope > .dock-item').forEach((btn) => {
    btn.draggable = true;
    if (!btn.dataset.dockKey && btn.id) btn.dataset.dockKey = btn.id;
  });

  let draggedEl = null;

  function saveOrder() {
    const order = Array.from(dockEl.querySelectorAll(':scope > .dock-item')).map(getDockKey).filter(Boolean);
    localStorage.setItem(DOCK_ORDER_KEY, JSON.stringify(order));
  }

  function clearDropStyles() {
    dockEl.querySelectorAll('.dock-item').forEach((b) => b.classList.remove('drag-over-left', 'drag-over-right'));
  }

  dockEl.addEventListener('dragstart', (e) => {
    const item = e.target.closest('.dock-item');
    if (!item || !dockEl.contains(item)) return;
    draggedEl = item;
    item.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', getDockKey(item));
  });

  dockEl.addEventListener('dragend', () => {
    if (draggedEl) draggedEl.classList.remove('dragging');
    draggedEl = null;
    clearDropStyles();
  });

  dockEl.addEventListener('dragover', (e) => {
    if (!draggedEl) return;
    const target = e.target.closest('.dock-item');
    if (!target || target === draggedEl || !dockEl.contains(target)) return;
    e.preventDefault();
    clearDropStyles();
    const r = target.getBoundingClientRect();
    const before = e.clientX < r.left + r.width / 2;
    target.classList.toggle('drag-over-left', before);
    target.classList.toggle('drag-over-right', !before);
  });

  dockEl.addEventListener('drop', (e) => {
    if (!draggedEl) return;
    const target = e.target.closest('.dock-item');
    if (!target || target === draggedEl || !dockEl.contains(target)) return;
    e.preventDefault();
    e.stopPropagation();
    const r = target.getBoundingClientRect();
    const before = e.clientX < r.left + r.width / 2;
    dockEl.insertBefore(draggedEl, before ? target : target.nextSibling);
    clearDropStyles();
    saveOrder();
  });
})();

renderDockPins();

// ========================
// RIGHT-CLICK CONTEXT MENU & PROPERTIES
// ========================
function hideCtxMenu() {
  ctxMenu.classList.remove('open');
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDateTime(ms) {
  if (!ms) return '-';
  return new Date(ms).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function closeProps() {
  propsBackdrop.classList.remove('open');
  activePropsPath = null;
}

propsCloseBtn.addEventListener('click', closeProps);
propsOkBtn.addEventListener('click', closeProps);
propsBackdrop.addEventListener('click', (e) => {
  if (e.target === propsBackdrop) closeProps();
});
propsOpenFolderBtn.addEventListener('click', () => {
  if (activePropsPath) window.deskorb.showInFolder(activePropsPath);
});

async function openProperties(itemPath) {
  try {
    const info = await window.deskorb.getFileProps(itemPath);
    activePropsPath = info.path;
    propsTitle.textContent = info.name;
    propsRows.innerHTML = `
      <div class="props-row"><span class="props-key">Nama</span><span class="props-val">${info.name}</span></div>
      <div class="props-row"><span class="props-key">Tipe</span><span class="props-val">${info.isDirectory ? 'Folder' : info.ext.toUpperCase()}</span></div>
      <div class="props-row"><span class="props-key">Ukuran</span><span class="props-val">${info.isDirectory ? '— (Folder)' : formatBytes(info.size)}</span></div>
      <div class="props-row"><span class="props-key">Lokasi</span><span class="props-val">${info.dir}</span></div>
      <div class="props-row"><span class="props-key">Dibuat</span><span class="props-val">${formatDateTime(info.createdMs)}</span></div>
      <div class="props-row"><span class="props-key">Diubah</span><span class="props-val">${formatDateTime(info.modifiedMs)}</span></div>
    `;
    propsBackdrop.classList.add('open');
  } catch (err) {
    showToast(`Gagal memuat Properties: ${err.message}`, 'err');
  }
}

function positionCtxMenu(x, y) {
  ctxMenu.classList.add('open');
  const rect = ctxMenu.getBoundingClientRect();
  const nx = Math.min(x, window.innerWidth - rect.width - 10);
  const ny = Math.min(y, window.innerHeight - rect.height - 10);
  ctxMenu.style.left = `${Math.max(8, nx)}px`;
  ctxMenu.style.top = `${Math.max(8, ny)}px`;
}

function addCtxButton(icon, label, onClick, { danger = false, disabled = false } = {}) {
  const btn = document.createElement('button');
  btn.className = `ctx-item${danger ? ' danger' : ''}`;
  btn.disabled = disabled;
  btn.innerHTML = `<span class="ctx-ico">${icon}</span><span>${label}</span>`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideCtxMenu();
    onClick();
  });
  ctxMenu.appendChild(btn);
}

function addCtxSep() {
  const sep = document.createElement('div');
  sep.className = 'ctx-sep';
  ctxMenu.appendChild(sep);
}

function showItemCtxMenu(e, item) {
  e.preventDefault();
  e.stopPropagation();
  ctxMenu.innerHTML = '';

  addCtxButton(item.isDirectory ? '📂' : '↗', item.isDirectory ? 'Buka Folder' : 'Buka', () => {
    if (item.isDirectory) {
      activeFilter = 'all';
      searchInput.value = '';
      loadDesktop(item.path);
    } else {
      window.deskorb.openPath(item.path);
    }
  });

  if (!item.isDirectory) {
    addCtxButton('⊕', 'Kirim ke Converter Orb', () => {
      openOrb(IMG_EXTS_ALL.has(item.ext) ? 'images' : 'docs');
      setOrbFiles([item.path]);
    });
  }

  addCtxButton('📌', isPinned(item.path) ? 'Unpin dari Dock' : 'Pin ke Dock', () => togglePin(item));

  addCtxSep();

  addCtxButton('✏', 'Rename (F2)', () => triggerRename(item));

  addCtxButton('📋', 'Copy', () => {
    clipboardItem = { mode: 'copy', path: item.path, name: item.name };
    renderDesktop();
    showToast(`Copied: ${item.name}`);
  });

  addCtxButton('✂', 'Cut', () => {
    clipboardItem = { mode: 'cut', path: item.path, name: item.name };
    renderDesktop();
    showToast(`Cut: ${item.name}`);
  });

  if (clipboardItem && item.isDirectory) {
    addCtxButton('📥', `Paste "${clipboardItem.name}" ke sini`, () => doPaste(item.path));
  }

  addCtxSep();

  addCtxButton('🗑', 'Delete (Recycle Bin)', async () => {
    const ok = confirm(`Pindahkan "${item.name}" ke Recycle Bin?`);
    if (!ok) return;
    try {
      await window.deskorb.deleteToTrash(item.path);
      if (clipboardItem?.path === item.path) clipboardItem = null;
      showToast(`🗑 ${item.name} dipindahkan ke Recycle Bin`);
      await loadDesktop(currentDirPath);
    } catch (err) {
      showToast(`Gagal hapus: ${err.message}`, 'err');
    }
  }, { danger: true });

  addCtxSep();

  addCtxButton('ℹ', 'Properties', () => openProperties(item.path));
  addCtxButton('📁', 'Tampilkan di Explorer', () => window.deskorb.showInFolder(item.path));

  positionCtxMenu(e.clientX, e.clientY);
}

async function doPaste(destDir) {
  if (!clipboardItem) return;
  try {
    const res = await window.deskorb.pasteItem(clipboardItem.mode, clipboardItem.path, destDir);
    if (clipboardItem.mode === 'cut') {
      clipboardItem = null;
    }
    showToast(res.skipped ? 'File sudah ada di folder ini' : `✓ Berhasil paste ${getBaseName(res.targetPath)}`);
    await loadDesktop(currentDirPath);
  } catch (err) {
    showToast(`Gagal paste: ${err.message}`, 'err');
  }
}

// Hide / Show Desktop Icons Toggle (persisted, default hidden for clean desktop)
const _storedHide = localStorage.getItem('deskorb-hide-icons');
let iconsHidden = _storedHide === null ? true : _storedHide === 'true';
document.body.classList.toggle('icons-hidden', iconsHidden);

function toggleDesktopIcons() {
  iconsHidden = !iconsHidden;
  localStorage.setItem('deskorb-hide-icons', String(iconsHidden));
  document.body.classList.toggle('icons-hidden', iconsHidden);
  if (setHideIcons) setHideIcons.checked = iconsHidden;
  window.deskorb.saveSettings({ hideDesktopIcons: iconsHidden }).catch(() => {});
  showToast(iconsHidden ? '👁 File & shortcut disembunyikan' : '👁 File & shortcut ditampilkan');
}

// Right-click empty desktop area -> Hide/Show Icons / Paste / New Folder / Refresh
canvasScroll.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.tile')) return;
  e.preventDefault();
  ctxMenu.innerHTML = '';
  const targetDir = currentDirPath || desktopData.desktopPath;
  addCtxButton(
    '👁',
    iconsHidden ? 'Tampilkan File & Shortcut' : 'Sembunyikan File & Shortcut',
    toggleDesktopIcons
  );
  addCtxSep();
  addCtxButton(
    '📥',
    clipboardItem ? `Paste "${clipboardItem.name}"` : 'Paste',
    () => doPaste(targetDir),
    { disabled: !clipboardItem }
  );
  addCtxSep();
  addCtxButton('📁', 'Folder Baru', () => triggerNewFolder(targetDir));
  addCtxButton('↻', 'Segarkan', () => loadDesktop(currentDirPath));
  addCtxButton('📁', 'Buka Folder di Explorer', () => window.deskorb.openPath(targetDir));
  positionCtxMenu(e.clientX, e.clientY);
});

window.addEventListener('click', (e) => {
  if (!ctxMenu.contains(e.target)) hideCtxMenu();
  if (!wpPopover.contains(e.target) && !wpSettingsBtn.contains(e.target) && !e.target.closest?.('#catHubNodes')) wpPopover.classList.remove('open');
});

// ========================
// DESKTOP CANVAS & FOLDERS
// ========================
function renderFilters() {
  filterRow.innerHTML = '';
  const allBtn = document.createElement('button');
  allBtn.className = `pill-glass${activeFilter === 'all' ? ' active' : ''}`;
  allBtn.textContent = 'Semua';
  allBtn.addEventListener('click', () => { activeFilter = 'all'; renderFilters(); renderDesktop(); });
  filterRow.appendChild(allBtn);

  for (const cat of desktopData.categories) {
    const count = desktopData.items.filter((i) => i.category === cat.id).length;
    if (count === 0) continue;
    const btn = document.createElement('button');
    btn.className = `pill-glass${activeFilter === cat.id ? ' active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => { activeFilter = cat.id; renderFilters(); renderDesktop(); });
    filterRow.appendChild(btn);
  }
}

function renderBreadcrumbs() {
  if (!desktopData.desktopPath || desktopData.isRoot) {
    breadcrumbBar.classList.remove('show');
    breadcrumbBar.innerHTML = '';
    return;
  }

  breadcrumbBar.classList.add('show');
  breadcrumbBar.innerHTML = '';

  const rootNorm = desktopData.desktopPath.replace(/[\\/]+$/, '');
  const curNorm = (desktopData.currentPath || rootNorm).replace(/[\\/]+$/, '');
  const sep = rootNorm.includes('\\') ? '\\' : '/';
  const parentPath = curNorm.slice(0, curNorm.lastIndexOf(sep));

  const backBtn = document.createElement('button');
  backBtn.className = 'pill-glass';
  backBtn.textContent = '← Kembali';
  backBtn.addEventListener('click', () => {
    activeFilter = 'all';
    const next = parentPath.length >= rootNorm.length ? parentPath : rootNorm;
    loadDesktop(next.toLowerCase() === rootNorm.toLowerCase() ? null : next);
  });
  breadcrumbBar.appendChild(backBtn);

  const rootBtn = document.createElement('button');
  rootBtn.className = 'pill-glass';
  rootBtn.textContent = 'Desktop';
  rootBtn.addEventListener('click', () => { activeFilter = 'all'; loadDesktop(null); });
  breadcrumbBar.appendChild(rootBtn);

  const rel = curNorm.slice(rootNorm.length).replace(/^[\\/]+/, '');
  const parts = rel ? rel.split(/[\\/]+/) : [];
  let acc = rootNorm;
  parts.forEach((part, idx) => {
    const s = document.createElement('span');
    s.textContent = '›';
    s.style.opacity = '0.5';
    breadcrumbBar.appendChild(s);

    acc = `${acc}${sep}${part}`;
    const target = acc;
    const isLast = idx === parts.length - 1;
    const btn = document.createElement('button');
    btn.className = `pill-glass${isLast ? ' active' : ''}`;
    btn.textContent = part;
    if (!isLast) btn.addEventListener('click', () => { activeFilter = 'all'; loadDesktop(target); });
    breadcrumbBar.appendChild(btn);
  });
}

function renderDesktop() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = desktopData.items.filter((i) => {
    return (activeFilter === 'all' || i.category === activeFilter) && (!query || i.name.toLowerCase().includes(query));
  });

  statFiles.textContent = String(desktopData.items.length);
  undoSortBtn.disabled = !desktopData.canUndo;
  iconGrid.innerHTML = '';

  if (filtered.length === 0) {
    iconGrid.innerHTML = `<div class="empty-note">Folder ini kosong atau tidak ada item yang cocok.</div>`;
    return;
  }

  const pendingIcons = [];

  filtered.forEach((item, idx) => {
    const meta = CAT_STYLE[item.category] || CAT_STYLE.others;
    const tile = document.createElement('div');
    tile.className = 'tile';
    if (clipboardItem?.mode === 'cut' && clipboardItem.path === item.path) {
      tile.classList.add('cut-pending');
    }
    tile.style.animationDelay = `${Math.min(idx * 0.015, 0.3)}s`;
    tile.title = item.path;
    tile.addEventListener('mouseenter', () => { hoveredItem = item; });
    tile.addEventListener('mouseleave', () => { if (hoveredItem === item) hoveredItem = null; });
    tile.addEventListener('contextmenu', (e) => showItemCtxMenu(e, item));

    const iconBox = document.createElement('div');
    iconBox.className = 'tile-icon';
    iconBox.style.background = meta.bg;

    const applyNativeIcon = (dataUrl) => {
      if (!dataUrl || !iconBox.isConnected) return;
      iconBox.textContent = '';
      iconBox.style.background = 'rgba(255, 255, 255, 0.08)';
      const img = document.createElement('img');
      img.src = dataUrl;
      img.alt = item.name;
      img.style.cssText = 'width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.45));';
      iconBox.appendChild(img);
      if (item.ext && item.ext !== '.lnk' && item.ext !== '.url' && item.ext !== '.exe') {
        const eb = document.createElement('span');
        eb.className = 'tile-ext';
        eb.textContent = item.ext.replace('.', '').slice(0, 4);
        iconBox.appendChild(eb);
      }
    };

    if (item.category === 'images' && IMG_EXTS_ALL.has(item.ext)) {
      const thumb = document.createElement('img');
      thumb.src = toFileUrl(item.path);
      thumb.alt = item.name;
      thumb.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:16px;';
      iconBox.appendChild(thumb);
    } else {
      iconBox.textContent = meta.icon;

      if (!item.isDirectory) {
        const cached = fileIconCache.get(item.path);
        if (cached) {
          applyNativeIcon(cached);
        } else {
          pendingIcons.push({ path: item.path, apply: applyNativeIcon });
        }
      }
    }

    if (!item.isDirectory && item.ext && !fileIconCache.has(item.path) && item.ext !== '.lnk' && item.ext !== '.url' && item.ext !== '.exe') {
      const extBadge = document.createElement('span');
      extBadge.className = 'tile-ext';
      extBadge.textContent = item.ext.replace('.', '').slice(0, 4);
      iconBox.appendChild(extBadge);
    }

    const name = document.createElement('div');
    name.className = 'tile-name';
    name.textContent = item.isDirectory ? item.name : item.name.replace(/\.(lnk|url)$/i, '');

    const reveal = document.createElement('button');
    reveal.className = 'tile-reveal';
    reveal.textContent = '↗';
    reveal.title = 'Tampilkan di Explorer';
    reveal.addEventListener('click', (e) => {
      e.stopPropagation();
      window.deskorb.showInFolder(item.path);
    });

    tile.addEventListener('click', () => {
      if (item.isDirectory) {
        activeFilter = 'all';
        searchInput.value = '';
        loadDesktop(item.path);
      } else {
        window.deskorb.openPath(item.path);
        showToast(`Membuka ${item.name}`);
      }
    });

    if (!item.isDirectory) {
      tile.draggable = true;
      tile.addEventListener('dragstart', (e) => {
        draggedTilePath = item.path;
        tile.classList.add('dragging');
        e.dataTransfer.setData('text/x-deskorb-path', item.path);
        e.dataTransfer.setData('text/plain', item.path);
        e.dataTransfer.effectAllowed = 'copy';

        // Auto-pop the floating Circle Orb ready to catch the dragged file!
        if (!radialOrbWrap.classList.contains('open')) {
          openOrb(IMG_EXTS_ALL.has(getExt(item.path)) ? 'images' : 'docs');
        }
        if (IMG_EXTS_ALL.has(getExt(item.path))) dockImages.classList.add('drop-target-active');
        dockDocs.classList.add('drop-target-active');
      });
      tile.addEventListener('dragend', () => {
        draggedTilePath = null;
        tile.classList.remove('dragging');
        dockImages.classList.remove('drop-target-active');
        dockDocs.classList.remove('drop-target-active');
      });
    }

    tile.appendChild(iconBox);
    tile.appendChild(name);
    tile.appendChild(reveal);
    iconGrid.appendChild(tile);
  });

  if (pendingIcons.length > 0) {
    window.deskorb.getFileIconsBatch(pendingIcons.map((p) => p.path)).then((map) => {
      for (const entry of pendingIcons) {
        const dataUrl = map?.[entry.path];
        if (dataUrl) {
          fileIconCache.set(entry.path, dataUrl);
          entry.apply(dataUrl);
        }
      }
    }).catch(() => {});
  }
}

async function loadDesktop(dirPath = undefined) {
  if (dirPath !== undefined) currentDirPath = dirPath;
  try {
    desktopData = currentDirPath
      ? await window.deskorb.listDir(currentDirPath)
      : await window.deskorb.listDesktop();
    renderBreadcrumbs();
    renderFilters();
    renderDesktop();
  } catch (err) {
    showToast(`Gagal memuat folder: ${err.message}`, 'err');
  }
}

// ========================
// WINDOWS INSTALLED APP SEARCH (Start Menu + Desktop — Spotlight style!)
// ========================
(function initAppSearch() {
  const resultsEl = document.getElementById('appSearchResults');
  if (!searchInput || !resultsEl) return;

  let allApps = [];
  let matches = [];
  let selIdx = 0;
  let loaded = false;

  async function ensureApps() {
    if (loaded) return;
    loaded = true;
    try {
      allApps = (await window.deskorb.listApps()) || [];
    } catch {
      allApps = [];
    }
  }

  function closeResults() {
    resultsEl.classList.remove('open');
    resultsEl.innerHTML = '';
    matches = [];
    selIdx = 0;
  }

  function launchApp(appItem) {
    if (!appItem) return;
    window.deskorb.openPath(appItem.path);
    showToast(`Membuka ${appItem.name}`);
    searchInput.value = '';
    searchInput.blur();
    closeResults();
  }

  function updateSel() {
    resultsEl.querySelectorAll('.app-hit').forEach((el, idx) => {
      el.classList.toggle('sel', idx === selIdx);
    });
    const activeEl = resultsEl.querySelector('.app-hit.sel');
    if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }

  async function renderResults() {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      closeResults();
      return;
    }
    await ensureApps();
    const starts = allApps.filter((a) => a.name.toLowerCase().startsWith(q));
    const contains = allApps.filter((a) => !a.name.toLowerCase().startsWith(q) && a.name.toLowerCase().includes(q));
    matches = [...starts, ...contains].slice(0, 12);
    selIdx = 0;

    if (!matches.length) {
      resultsEl.innerHTML = `<div class="app-search-empty">Aplikasi "${q}" tidak ditemukan</div>`;
      resultsEl.classList.add('open');
      return;
    }

    resultsEl.innerHTML = '';
    matches.forEach((appItem, idx) => {
      const btn = document.createElement('button');
      btn.className = `app-hit${idx === 0 ? ' sel' : ''}`;

      const ico = document.createElement('span');
      ico.className = 'app-hit-ico';
      const cached = fileIconCache.get(appItem.path);
      if (cached) {
        ico.innerHTML = `<img src="${cached}" alt="" />`;
      } else {
        ico.textContent = '🚀';
        window.deskorb.getFileIcon(appItem.path).then((url) => {
          if (url) {
            fileIconCache.set(appItem.path, url);
            ico.innerHTML = `<img src="${url}" alt="" />`;
          }
        }).catch(() => {});
      }

      const meta = document.createElement('span');
      meta.className = 'app-hit-meta';
      const nameEl = document.createElement('span');
      nameEl.className = 'app-hit-name';
      nameEl.textContent = appItem.name;
      const srcEl = document.createElement('span');
      srcEl.className = 'app-hit-src';
      srcEl.textContent = appItem.source;
      meta.appendChild(nameEl);
      meta.appendChild(srcEl);

      btn.appendChild(ico);
      btn.appendChild(meta);
      btn.addEventListener('mouseenter', () => {
        selIdx = idx;
        updateSel();
      });
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        launchApp(appItem);
      });
      resultsEl.appendChild(btn);
    });
    resultsEl.classList.add('open');
  }

  searchInput.addEventListener('focus', ensureApps);
  searchInput.addEventListener('input', renderResults);
  searchInput.addEventListener('keydown', (e) => {
    if (!matches.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selIdx = (selIdx + 1) % matches.length;
      updateSel();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selIdx = (selIdx - 1 + matches.length) % matches.length;
      updateSel();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      launchApp(matches[selIdx] || matches[0]);
    } else if (e.key === 'Escape') {
      closeResults();
    }
  });
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.search-pill')) closeResults();
  });
})();
window.deskorb.onDesktopUpdated(() => {
  if (!currentDirPath) loadDesktop(null);
});

// Floating unclipped Dock tooltips + macOS parabolic magnification wave!
(function initDockTooltips() {
  const tipEl = document.getElementById('dockFloatTip');
  const dockEl = document.querySelector('.dock');
  if (!tipEl || !dockEl) return;

  let activeBtn = null;

  function applyMacWave(hoveredItem) {
    const items = Array.from(dockEl.querySelectorAll('.dock-item'));
    const hIdx = items.indexOf(hoveredItem);
    items.forEach((it, idx) => {
      if (hIdx === -1) {
        it.style.transform = '';
        return;
      }
      const dist = Math.abs(idx - hIdx);
      if (dist === 0) it.style.transform = 'translateY(-12px) scale(1.24)';
      else if (dist === 1) it.style.transform = 'translateY(-5px) scale(1.1)';
      else if (dist === 2) it.style.transform = 'translateY(-2px) scale(1.03)';
      else it.style.transform = '';
    });
  }

  dockEl.addEventListener('mouseover', (e) => {
    const item = e.target.closest('.dock-item');
    if (!item || item === activeBtn) return;
    activeBtn = item;
    applyMacWave(item);

    const tipSpan = item.querySelector('.dock-tip');
    const text = tipSpan ? tipSpan.textContent.trim() : '';
    if (!text) return;

    tipEl.textContent = text;
    tipEl.classList.add('show');

    const rect = item.getBoundingClientRect();
    const tipRect = tipEl.getBoundingClientRect();
    const left = Math.max(10, Math.min(window.innerWidth - tipRect.width - 10, rect.left + rect.width / 2 - tipRect.width / 2));
    const top = Math.max(10, rect.top - tipRect.height - 14);
    tipEl.style.left = `${left}px`;
    tipEl.style.top = `${top}px`;
  });

  dockEl.addEventListener('mouseleave', () => {
    activeBtn = null;
    applyMacWave(null);
    tipEl.classList.remove('show');
  });
})();


// ========================
// WEATHER (Open-Meteo) & PRAYER TIMES (AlAdhan KEMENAG RI)
// ========================
const weatherPill = document.getElementById('weatherPill');
const prayerPill = document.getElementById('prayerPill');
const wpIcon = document.getElementById('wpIcon');
const wpTemp = document.getElementById('wpTemp');
const wpCity = document.getElementById('wpCity');
const ppName = document.getElementById('ppName');
const ppTime = document.getElementById('ppTime');
const ppCountdown = document.getElementById('ppCountdown');

const infoWidget = document.getElementById('infoWidget');
const infoHead = document.getElementById('infoHead');
const infoRefreshBtn = document.getElementById('infoRefreshBtn');
const infoCloseBtn = document.getElementById('infoCloseBtn');
const infoCityInput = document.getElementById('infoCityInput');
const infoAutoBtn = document.getElementById('infoAutoBtn');
const infoCityResults = document.getElementById('infoCityResults');
const wCityLabel = document.getElementById('wCityLabel');
const wTempBig = document.getElementById('wTempBig');
const wCondLabel = document.getElementById('wCondLabel');
const wIconBig = document.getElementById('wIconBig');
const wFeels = document.getElementById('wFeels');
const wHumid = document.getElementById('wHumid');
const wWind = document.getElementById('wWind');
const pNextLabel = document.getElementById('pNextLabel');
const pNextCd = document.getElementById('pNextCd');
const pGrid = document.getElementById('pGrid');
const pHijri = document.getElementById('pHijri');
const pNotifyChk = document.getElementById('pNotifyChk');
const pAdzanTestBtn = document.getElementById('pAdzanTestBtn');
const btnSettingsTestAdzan = document.getElementById('btnSettingsTestAdzan');
const adzanWaveWidget = document.getElementById('adzanWaveWidget');
const adzanWaveTitle = document.getElementById('adzanWaveTitle');
const adzanWaveSub = document.getElementById('adzanWaveSub');
const adzanWaveStopBtn = document.getElementById('adzanWaveStopBtn');

const ADZAN_FILES = {
  madinah: { src: '../../assets/audio/adzan-madinah.mp3', name: 'Adzan Madinah' },
  makkah: { src: '../../assets/audio/adzan-makkah.mp3', name: 'Adzan Makkah' },
  alaqsa: { src: '../../assets/audio/adzan-alaqsa.mp3', name: 'Adzan Al-Aqsa' }
};

function getSelectedAdzan() {
  return ADZAN_FILES[currentSettings.adzanVoice] || ADZAN_FILES.madinah;
}

let adzanAudio = null;
let adzanCurrentSrc = '';
function setAdzanUiPlaying(playing, label = '') {
  if (pAdzanTestBtn) pAdzanTestBtn.textContent = playing ? t('wp_stop_adzan') : t('wp_test_adzan');
  if (btnSettingsTestAdzan) btnSettingsTestAdzan.textContent = playing ? '⏹ Stop' : '🔊 Test';
  if (adzanWaveWidget) {
    if (playing) {
      if (adzanWaveTitle) adzanWaveTitle.textContent = label || getSelectedAdzan().name;
      if (adzanWaveSub) adzanWaveSub.textContent = savedLoc?.name ? `${savedLoc.name} • DeskOrb` : 'DeskOrb Prayer Reminder';
      adzanWaveWidget.style.display = 'flex';
      void adzanWaveWidget.offsetWidth;
      adzanWaveWidget.classList.add('open');
    } else {
      adzanWaveWidget.classList.remove('open');
      setTimeout(() => {
        if (!adzanWaveWidget.classList.contains('open')) adzanWaveWidget.style.display = 'none';
      }, 260);
    }
  }
}

function stopAdzanAudio() {
  if (adzanAudio) {
    try {
      adzanAudio.pause();
      adzanAudio.currentTime = 0;
    } catch {}
  }
  setAdzanUiPlaying(false);
}

function playAdzanAudio(label = '') {
  stopAdzanAudio();
  const sel = getSelectedAdzan();
  try {
    if (!adzanAudio) {
      adzanAudio = new Audio(sel.src);
      adzanCurrentSrc = sel.src;
      adzanAudio.addEventListener('ended', () => setAdzanUiPlaying(false));
    } else if (adzanCurrentSrc !== sel.src) {
      adzanAudio.src = sel.src;
      adzanCurrentSrc = sel.src;
    }
    adzanAudio.volume = 0.85;
    adzanAudio.play().then(() => {
      setAdzanUiPlaying(true, label || sel.name);
    }).catch(() => {
      setAdzanUiPlaying(false);
      playPrayerChime();
    });
  } catch {
    setAdzanUiPlaying(false);
    playPrayerChime();
  }
}

function toggleAdzanTest() {
  if (adzanAudio && !adzanAudio.paused) {
    stopAdzanAudio();
  } else {
    playAdzanAudio(`Test ${getSelectedAdzan().name}`);
  }
}

pAdzanTestBtn?.addEventListener('click', toggleAdzanTest);
btnSettingsTestAdzan?.addEventListener('click', toggleAdzanTest);
adzanWaveStopBtn?.addEventListener('click', stopAdzanAudio);

makeDraggable(infoWidget, infoHead);

let savedLoc = null;
try { savedLoc = JSON.parse(localStorage.getItem('deskorb-location') || 'null'); } catch { savedLoc = null; }
let prayerTimings = null;
let lastWeatherData = null;
let lastNextPrayerKey = null;
let lastNextPrayerLabel = null;
let prayerNotifyEnabled = localStorage.getItem('deskorb-prayer-notify') !== 'false';
if (pNotifyChk) {
  pNotifyChk.checked = prayerNotifyEnabled;
  pNotifyChk.addEventListener('change', () => {
    prayerNotifyEnabled = pNotifyChk.checked;
    localStorage.setItem('deskorb-prayer-notify', prayerNotifyEnabled ? 'true' : 'false');
    showToast(prayerNotifyEnabled ? '🕌 Pengingat waktu sholat aktif' : 'Pengingat waktu sholat dimatikan');
  });
}
let infoSearchTimer = null;

function playPrayerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  } catch {
    // ignore audio block
  }
}

function notifyPrayerArrival(label) {
  if (!prayerNotifyEnabled) return;
  const msg = `🕌 ${t('wp_arrived')} ${label}${savedLoc?.name ? ` (${savedLoc.name})` : ''}`;
  showToast(msg);
  if (currentSettings.playAdzan !== false) {
    playAdzanAudio(`${t('wp_arrived')} ${label}`);
  } else {
    playPrayerChime();
  }
  try {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('DeskOrb — Waktu Sholat', { body: msg });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') new Notification('DeskOrb — Waktu Sholat', { body: msg });
        });
      }
    }
  } catch {
    // ignore notification errors
  }
}

function wmoToInfo(code, isDay = 1) {
  const c = Number(code);
  if (c === 0) return { ico: isDay ? '☀️' : '🌙', txt: t(isDay ? 'w_0_day' : 'w_0_night') };
  if (c === 1) return { ico: isDay ? '🌤️' : '🌙', txt: t('w_1') };
  if (c === 2) return { ico: '⛅', txt: t('w_2') };
  if (c === 3) return { ico: '☁️', txt: t('w_3') };
  if (c === 45 || c === 48) return { ico: '🌫️', txt: t('w_fog') };
  if (c >= 51 && c <= 57) return { ico: '🌦️', txt: t('w_drizzle') };
  if (c >= 61 && c <= 65) return { ico: '🌧️', txt: t('w_rain') };
  if (c >= 66 && c <= 67) return { ico: '🌧️', txt: t('w_cold_rain') };
  if (c >= 71 && c <= 77) return { ico: '❄️', txt: t('w_snow') };
  if (c >= 80 && c <= 82) return { ico: '🌦️', txt: t('w_shower') };
  if (c >= 95) return { ico: '⛈️', txt: t('w_storm') };
  return { ico: '⛅', txt: t('w_2') };
}

function applyWeatherUI(cur) {
  const meta = wmoToInfo(cur.weather_code, cur.is_day);
  const temp = `${Math.round(cur.temperature_2m)}°C`;
  wpIcon.textContent = meta.ico;
  wpTemp.textContent = temp;
  wIconBig.textContent = meta.ico;
  wTempBig.textContent = temp;
  wCondLabel.textContent = meta.txt;
  wFeels.textContent = `${Math.round(cur.apparent_temperature)}°C`;
  wHumid.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
  wWind.textContent = `${Math.round(cur.wind_speed_10m)} ${t('wp_wind_unit')}`;
}

function cleanTime(str) {
  return String(str || '').replace(/\s*\(.*\)$/, '').trim().slice(0, 5);
}

function getNextPrayerInfo() {
  if (!prayerTimings) return null;
  const order = ['Imsak', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((key) => ({
    key,
    label: t(`prayer_${key}`)
  }));
  const now = new Date();
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const p of order) {
    const t = cleanTime(prayerTimings[p.key]);
    if (!/^\d{2}:\d{2}$/.test(t)) continue;
    const [hh, mm] = t.split(':').map(Number);
    const sec = hh * 3600 + mm * 60;
    if (sec > nowSec) {
      return { ...p, time: t, diffSec: sec - nowSec };
    }
  }
  // Wrap to tomorrow's Subuh
  const fajr = cleanTime(prayerTimings.Fajr);
  if (/^\d{2}:\d{2}$/.test(fajr)) {
    const [hh, mm] = fajr.split(':').map(Number);
    return { key: 'Fajr', label: 'Subuh', time: fajr, diffSec: (24 * 3600 - nowSec) + hh * 3600 + mm * 60 };
  }
  return null;
}

function fmtCd(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function renderPrayerGrid() {
  if (!prayerTimings) return;
  const next = getNextPrayerInfo();
  const items = ['Imsak', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((key) => ({
    key,
    label: t(`prayer_${key}`)
  }));
  pGrid.innerHTML = items.map((it) => {
    const isNext = next && next.key === it.key;
    return `<div class="prayer-cell${isNext ? ' next' : ''}">
      <span class="p-name">${it.label}</span>
      <span class="p-time">${cleanTime(prayerTimings[it.key]) || '--:--'}</span>
    </div>`;
  }).join('');
}

function tickPrayerCountdown() {
  const next = getNextPrayerInfo();
  if (!next) return;
  if (lastNextPrayerKey && next.key !== lastNextPrayerKey) {
    // Prayer time just rolled over — update grid highlight immediately & notify!
    const arrivedLabel = lastNextPrayerLabel || next.label;
    renderPrayerGrid();
    notifyPrayerArrival(arrivedLabel);
  }
  lastNextPrayerKey = next.key;
  lastNextPrayerLabel = next.label;

  ppName.textContent = next.label;
  ppTime.textContent = next.time;
  const cdStr = fmtCd(next.diffSec);
  ppCountdown.textContent = `(-${cdStr.slice(0, 5)})`;
  pNextLabel.textContent = `${t('wp_next_prefix')} ${next.label} (${next.time})`;
  pNextCd.textContent = cdStr;
}

async function refreshWeatherAndPrayer(loc = savedLoc) {
  try {
    if (!loc || !Number.isFinite(Number(loc.lat))) {
      loc = await window.deskorb.infoAutoLocate();
      savedLoc = loc;
      localStorage.setItem('deskorb-location', JSON.stringify(loc));
    }

    wpCity.textContent = loc.name || 'Lokasi';
    wCityLabel.textContent = loc.admin ? `${loc.name} • ${loc.admin}` : loc.name;

    const { weather, prayer } = await window.deskorb.infoWeatherPrayer(loc.lat, loc.lon);

    if (weather && weather.current) {
      lastWeatherData = weather.current;
      applyWeatherUI(weather.current);
    } else {
      wpTemp.textContent = 'N/A';
      wCondLabel.textContent = t('wp_fail');
    }

    if (prayer && prayer.timings) {
      prayerTimings = prayer.timings;
      renderPrayerGrid();
      tickPrayerCountdown();
      const hijri = prayer.date?.hijri;
      if (hijri) {
        pHijri.textContent = `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} H • KEMENAG RI`;
      }
    }
  } catch {
    wpCity.textContent = 'Offline';
  }
}

function toggleInfoWidget(force) {
  const open = typeof force === 'boolean' ? force : !infoWidget.classList.contains('open');
  infoWidget.classList.toggle('open', open);
  if (open) {
    clampWidgetToViewport(infoWidget);
    renderPrayerGrid();
  } else {
    infoCityResults.classList.remove('open');
  }
}

weatherPill?.addEventListener('click', () => toggleInfoWidget());
prayerPill?.addEventListener('click', () => toggleInfoWidget());
infoCloseBtn?.addEventListener('click', () => toggleInfoWidget(false));
infoRefreshBtn?.addEventListener('click', () => {
  refreshWeatherAndPrayer(savedLoc);
  showToast('↻ Memperbarui cuaca & jadwal sholat...');
});

infoAutoBtn?.addEventListener('click', async () => {
  infoCityInput.value = '';
  infoCityResults.classList.remove('open');
  const loc = await window.deskorb.infoAutoLocate();
  savedLoc = loc;
  localStorage.setItem('deskorb-location', JSON.stringify(loc));
  await refreshWeatherAndPrayer(loc);
  showToast(`📍 Lokasi otomatis: ${loc.name}`);
});

infoCityInput?.addEventListener('input', () => {
  clearTimeout(infoSearchTimer);
  const q = infoCityInput.value.trim();
  if (q.length < 2) {
    infoCityResults.classList.remove('open');
    infoCityResults.innerHTML = '';
    return;
  }
  infoSearchTimer = setTimeout(async () => {
    const results = await window.deskorb.infoSearchCity(q);
    if (!results.length) {
      infoCityResults.classList.remove('open');
      return;
    }
    infoCityResults.innerHTML = results.map((r, i) => `
      <button class="info-city-opt" data-idx="${i}">
        <strong>${r.name}</strong>
        <small>${r.admin || ''}</small>
      </button>
    `).join('');
    infoCityResults.classList.add('open');
    infoCityResults.querySelectorAll('.info-city-opt').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const picked = results[Number(btn.dataset.idx)];
        if (!picked) return;
        savedLoc = { ...picked, auto: false };
        localStorage.setItem('deskorb-location', JSON.stringify(savedLoc));
        infoCityInput.value = '';
        infoCityResults.classList.remove('open');
        await refreshWeatherAndPrayer(savedLoc);
        showToast(`📍 Kota diubah ke ${picked.name}`);
      });
    });
  }, 320);
});

// ========================
// CURSOR TRAIL (5 styles: comet | neon | dots | fire | stars)
// ========================
(function initCursorTrail() {
  const canvas = document.getElementById('cursorTrail');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const points = [];
  const sparks = [];
  let lastX = -999, lastY = -999;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function getPalette() {
    const theme = document.body.dataset.theme || 'aurora';
    if (theme === 'sunset') return { a: '251, 146, 60', b: '244, 114, 182' };
    if (theme === 'ocean') return { a: '45, 212, 191', b: '56, 189, 248' };
    return { a: '56, 189, 248', b: '167, 139, 250' };
  }

  function drawStar(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const b = a + Math.PI / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(b) * r * 0.28, Math.sin(b) * r * 0.28);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  window.addEventListener('mousemove', (e) => {
    if (currentSettings.cursorTrail === false) return;
    const style = currentSettings.cursorTrailStyle || 'comet';
    const x = e.clientX;
    const y = e.clientY;
    const dist = Math.hypot(x - lastX, y - lastY);

    points.push({ x, y, life: 1 });
    if (points.length > (style === 'neon' ? 32 : 26)) points.shift();

    if (dist > 5) {
      if (style === 'comet') {
        const count = Math.min(3, Math.floor(dist / 14) + 1);
        for (let i = 0; i < count; i++) {
          sparks.push({
            kind: 'dot', x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1 - 0.25,
            r: Math.random() * 2 + 1, life: 1, alt: Math.random() > 0.5
          });
        }
      } else if (style === 'dots') {
        sparks.push({
          kind: 'bubble', x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.7, vy: -Math.random() * 0.9 - 0.2,
          r: Math.random() * 5 + 4, life: 1, alt: Math.random() > 0.5
        });
      } else if (style === 'fire') {
        const count = Math.min(4, Math.floor(dist / 10) + 1);
        for (let i = 0; i < count; i++) {
          sparks.push({
            kind: 'fire', x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 2.2 - 0.8,
            r: Math.random() * 3.8 + 1.8, life: 1, alt: Math.random() > 0.4
          });
        }
      } else if (style === 'stars') {
        sparks.push({
          kind: 'star', x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.3, vy: (Math.random() - 0.5) * 1.3,
          r: Math.random() * 5.5 + 3.5, rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.14, life: 1, alt: Math.random() > 0.5
        });
      }
      if (sparks.length > 75) sparks.splice(0, sparks.length - 75);
    }
    lastX = x;
    lastY = y;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    points.length = 0;
  });

  // Click ripple + mini sparkle burst
  const ripples = [];
  window.addEventListener('mousedown', (e) => {
    if (currentSettings.cursorTrail === false) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.35;
      const spd = Math.random() * 2.4 + 1.4;
      sparks.push({
        kind: 'star',
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: Math.random() * 3.8 + 2.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        life: 1,
        alt: i % 2 === 0
      });
    }
    if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
  }, { passive: true });

  function frame() {
    ctx.clearRect(0, 0, w, h);
    if (currentSettings.cursorTrail !== false && (points.length > 1 || sparks.length > 0 || ripples.length > 0)) {
      const style = currentSettings.cursorTrailStyle || 'comet';
      const pal = getPalette();

      // Render click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.6;
        rp.life -= 0.045;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${pal.a}, ${rp.life * 0.72})`;
        ctx.lineWidth = Math.max(0.8, rp.life * 2.4);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (style === 'comet' || style === 'neon') {
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const t = i / points.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = 'round';
          if (style === 'neon') {
            ctx.strokeStyle = `rgba(${pal.a}, ${p1.life * t * 0.5})`;
            ctx.lineWidth = Math.max(1.5, p1.life * t * 11);
            ctx.stroke();
            ctx.strokeStyle = `rgba(255, 255, 255, ${p1.life * t * 0.92})`;
            ctx.lineWidth = Math.max(0.7, p1.life * t * 2.6);
            ctx.stroke();
          } else {
            ctx.strokeStyle = `rgba(${i % 2 === 0 ? pal.a : pal.b}, ${p1.life * t * 0.65})`;
            ctx.lineWidth = Math.max(0.8, p1.life * t * 5.2);
            ctx.stroke();
          }
        }

        const head = points[points.length - 1];
        if (head && head.life > 0.15) {
          const rad = style === 'neon' ? 18 : 14;
          const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, rad);
          grad.addColorStop(0, `rgba(${style === 'neon' ? '255, 255, 255' : pal.a}, ${head.life * 0.55})`);
          grad.addColorStop(1, `rgba(${pal.b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(head.x, head.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].life -= style === 'neon' ? 0.048 : 0.055;
        if (points[i].life <= 0) points.splice(i, 1);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.kind === 'bubble' ? 0.022 : (s.kind === 'fire' ? 0.036 : 0.03);
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        if (s.kind === 'bubble') {
          const rad = s.r * (1.25 - s.life * 0.45);
          ctx.strokeStyle = `rgba(${s.alt ? pal.b : pal.a}, ${s.life * 0.72})`;
          ctx.fillStyle = `rgba(${s.alt ? pal.b : pal.a}, ${s.life * 0.18})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (s.kind === 'fire') {
          const rgb = s.life > 0.6 ? '253, 224, 71' : (s.life > 0.3 ? '249, 115, 22' : '239, 68, 68');
          ctx.fillStyle = `rgba(${rgb}, ${s.life * 0.85})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, Math.max(0.8, s.r * s.life), 0, Math.PI * 2);
          ctx.fill();
        } else if (s.kind === 'star') {
          s.rot += s.vrot;
          ctx.fillStyle = `rgba(${s.alt ? pal.b : pal.a}, ${s.life * 0.9})`;
          drawStar(s.x, s.y, Math.max(1.2, s.r * s.life), s.rot);
        } else {
          ctx.fillStyle = `rgba(${s.alt ? pal.b : pal.a}, ${s.life * 0.85})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// ========================
// CIRCULAR MUSIC-REACTIVE VISUALIZER (when YouTube Music plays)
// ========================
(function initMusicVisualizer() {
  const canvas = document.getElementById('musicVizCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, phase = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    if (document.body.classList.contains('music-playing')) {
      phase += 0.065;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.24;
      const bars = 64;
      const theme = document.body.dataset.theme || 'aurora';
      const colA = theme === 'sunset' ? '251, 146, 60' : (theme === 'ocean' ? '45, 212, 191' : '56, 189, 248');
      const colB = theme === 'sunset' ? '244, 114, 182' : '167, 139, 250';

      // Soft pulsing ring
      const pulse = 1 + Math.sin(phase * 1.9) * 0.035;
      ctx.strokeStyle = `rgba(${colA}, 0.22)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Radial dancing spectrum bars
      for (let i = 0; i < bars; i++) {
        const ang = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const wave = Math.abs(Math.sin(phase * 2.1 + i * 0.42)) * 0.6 + Math.abs(Math.cos(phase * 1.4 - i * 0.27)) * 0.4;
        const len = 10 + wave * 54;
        const x1 = cx + Math.cos(ang) * baseR * pulse;
        const y1 = cy + Math.sin(ang) * baseR * pulse;
        const x2 = cx + Math.cos(ang) * (baseR * pulse + len);
        const y2 = cy + Math.sin(ang) * (baseR * pulse + len);
        ctx.strokeStyle = `rgba(${i % 2 === 0 ? colA : colB}, ${0.28 + wave * 0.45})`;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// ========================
// NEON SNAKE MINI GAME
// ========================
const gameWidget = document.getElementById('gameWidget');
const gameHead = document.getElementById('gameHead');
const gameCloseBtn = document.getElementById('gameCloseBtn');
const dockGame = document.getElementById('dockGame');
const snakeCanvas = document.getElementById('snakeCanvas');
const snakeScoreEl = document.getElementById('snakeScore');
const snakeBestEl = document.getElementById('snakeBest');
const snakeStartBtn = document.getElementById('snakeStartBtn');

if (gameWidget && gameHead) makeDraggable(gameWidget, gameHead);

(function initNeonSnake() {
  if (!snakeCanvas) return;
  const ctx = snakeCanvas.getContext('2d');
  const grid = 15;
  const cell = snakeCanvas.width / grid;
  let snake = [{ x: 7, y: 7 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 11, y: 7 };
  let score = 0;
  let best = Number(localStorage.getItem('deskorb-snake-best') || 0);
  let timer = null;
  let running = false;

  if (snakeBestEl) snakeBestEl.textContent = String(best);

  function spawnFood() {
    for (let tries = 0; tries < 200; tries++) {
      const fx = Math.floor(Math.random() * grid);
      const fy = Math.floor(Math.random() * grid);
      if (!snake.some((s) => s.x === fx && s.y === fy)) {
        food = { x: fx, y: fy };
        return;
      }
    }
  }

  function render() {
    ctx.fillStyle = '#050b16';
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    // Subtle cyber grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i < grid; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, snakeCanvas.height);
      ctx.moveTo(0, i * cell); ctx.lineTo(snakeCanvas.width, i * cell);
      ctx.stroke();
    }

    // Glowing food orb
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Neon snake segments
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#6ee7b7' : `rgba(16, 185, 129, ${Math.max(0.35, 1 - i * 0.04)})`;
      ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
    });
  }

  function stopGame(gameOver = false) {
    running = false;
    clearInterval(timer);
    timer = null;
    if (snakeStartBtn) snakeStartBtn.textContent = gameOver ? '↻ Main Lagi' : '▶ Mulai';
    if (gameOver) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
      ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 20px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', snakeCanvas.width / 2, snakeCanvas.height / 2 - 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '13px "Segoe UI", sans-serif';
      ctx.fillText(`Skor: ${score}`, snakeCanvas.width / 2, snakeCanvas.height / 2 + 18);
    }
  }

  function step() {
    dir = nextDir;
    const head = {
      x: (snake[0].x + dir.x + grid) % grid,
      y: (snake[0].y + dir.y + grid) % grid
    };
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      stopGame(true);
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (snakeScoreEl) snakeScoreEl.textContent = String(score);
      if (score > best) {
        best = score;
        localStorage.setItem('deskorb-snake-best', String(best));
        if (snakeBestEl) snakeBestEl.textContent = String(best);
      }
      spawnFood();
    } else {
      snake.pop();
    }
    render();
  }

  function startGame() {
    snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    if (snakeScoreEl) snakeScoreEl.textContent = '0';
    spawnFood();
    running = true;
    clearInterval(timer);
    timer = setInterval(step, 120);
    if (snakeStartBtn) snakeStartBtn.textContent = '⏸ Jeda';
    render();
  }

  function setDirection(name) {
    if (!running) startGame();
    if (name === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
    else if (name === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
    else if (name === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
    else if (name === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
  }

  snakeStartBtn?.addEventListener('click', () => {
    snakeStartBtn.blur();
    if (running) stopGame(false);
    else startGame();
    window.focus();
    snakeCanvas.focus();
  });

  function steerTowardPixel(clientX, clientY) {
    const rect = snakeCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const tx = ((clientX - rect.left) / rect.width) * grid;
    const ty = ((clientY - rect.top) / rect.height) * grid;
    const hx = snake[0].x + 0.5;
    const hy = snake[0].y + 0.5;
    const dx = tx - hx;
    const dy = ty - hy;
    if (Math.hypot(dx, dy) < 0.35) return;

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx > 0 && dir.x !== -1) nextDir = { x: 1, y: 0 };
      else if (dx < 0 && dir.x !== 1) nextDir = { x: -1, y: 0 };
      else if (dy > 0 && dir.y !== -1) nextDir = { x: 0, y: 1 };
      else if (dy < 0 && dir.y !== 1) nextDir = { x: 0, y: -1 };
    } else {
      if (dy > 0 && dir.y !== -1) nextDir = { x: 0, y: 1 };
      else if (dy < 0 && dir.y !== 1) nextDir = { x: 0, y: -1 };
      else if (dx > 0 && dir.x !== -1) nextDir = { x: 1, y: 0 };
      else if (dx < 0 && dir.x !== 1) nextDir = { x: -1, y: 0 };
    }
  }

  snakeCanvas.addEventListener('mousedown', (e) => {
    window.focus();
    snakeCanvas.focus();
    if (!running) {
      startGame();
      return;
    }
    steerTowardPixel(e.clientX, e.clientY);
  });

  snakeCanvas.addEventListener('mousemove', (e) => {
    if (!running || e.buttons !== 1) return;
    steerTowardPixel(e.clientX, e.clientY);
  });

  gameWidget.querySelectorAll('[data-sdir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setDirection(btn.dataset.sdir);
      snakeCanvas.focus();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!gameWidget || !gameWidget.classList.contains('open')) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') setDirection('up');
    else if (k === 'arrowdown' || k === 's') setDirection('down');
    else if (k === 'arrowleft' || k === 'a') setDirection('left');
    else if (k === 'arrowright' || k === 'd') setDirection('right');
    else if (k === ' ') {
      if (running) stopGame(false);
      else startGame();
    } else return;
    e.preventDefault();
  }, true);

  dockGame?.addEventListener('click', () => {
    const open = gameWidget.classList.toggle('open');
    dockGame.classList.toggle('active', open);
    if (open) {
      clampWidgetToViewport(gameWidget);
      setTimeout(() => { window.focus(); snakeCanvas.focus(); }, 50);
    } else {
      stopGame(false);
    }
  });
  gameCloseBtn?.addEventListener('click', () => {
    gameWidget.classList.remove('open');
    dockGame?.classList.remove('active');
    stopGame(false);
  });

  render();
})();

// ========================
// MICROSOFT OFFICE HUB (Radial Orb with Real Extracted App Icons)
// ========================
const officeOrbWrap = document.getElementById('officeOrbWrap');

(function initOfficeHub() {
  const dockOffice = document.getElementById('dockOffice');
  const wrap = officeOrbWrap;
  const closeBtn = document.getElementById('officeCloseBtn');
  if (!dockOffice || !wrap) return;

  // Draggable by grabbing the ring/background of the radial widget
  let dragging = false, moved = false, sx = 0, sy = 0, sl = 0, st = 0;
  wrap.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    moved = false;
    const r = wrap.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.hypot(dx, dy) > 4) moved = true;
    wrap.style.right = 'auto';
    wrap.style.bottom = 'auto';
    wrap.style.left = `${Math.max(8, Math.min(window.innerWidth - wrap.offsetWidth - 8, sl + dx))}px`;
    wrap.style.top = `${Math.max(8, Math.min(window.innerHeight - wrap.offsetHeight - 8, st + dy))}px`;
  });
  window.addEventListener('mouseup', () => {
    dragging = false;
  });

  function setOpen(open) {
    if (open) {
      wrap.style.display = 'flex';
      // Force reflow so staggered spring burst-out always plays cleanly!
      void wrap.offsetWidth;
      wrap.classList.add('open');
      clampWidgetToViewport(wrap);
    } else {
      wrap.classList.remove('open');
      setTimeout(() => {
        if (!wrap.classList.contains('open')) wrap.style.display = 'none';
      }, 260);
    }
    dockOffice.classList.toggle('active', open);
  }

  dockOffice.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!wrap.classList.contains('open'));
  });
  closeBtn?.addEventListener('click', () => setOpen(false));

  // Click anywhere outside the radial hub to close cleanly
  document.addEventListener('mousedown', (e) => {
    if (!wrap.classList.contains('open')) return;
    if (wrap.contains(e.target) || dockOffice.contains(e.target)) return;
    setOpen(false);
  });

  wrap.querySelectorAll('[data-office]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.office;
      const res = await window.deskorb.launchOffice(key);
      if (res?.ok) {
        showToast(`Membuka Microsoft ${key.charAt(0).toUpperCase() + key.slice(1)}`);
        setOpen(false);
      } else {
        showToast(res?.error || `Gagal membuka ${key}`, 'err');
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && wrap.classList.contains('open')) setOpen(false);
  });
})();

// ========================
// OFFLINE LOCAL MOVIE / VIDEO PLAYER
// ========================
const movieWidget = document.getElementById('movieWidget');
const movieHead = document.getElementById('movieHead');
const dockMovie = document.getElementById('dockMovie');
if (movieWidget && movieHead) makeDraggable(movieWidget, movieHead);

(function initMoviePlayer() {
  if (!movieWidget) return;
  const video = document.getElementById('mvVideo');
  const emptyEl = document.getElementById('mvEmpty');
  const titleLabel = document.getElementById('mvTitleLabel');
  const seek = document.getElementById('mvSeek');
  const timeText = document.getElementById('mvTimeText');
  const playBtn = document.getElementById('mvPlayBtn');
  const prevBtn = document.getElementById('mvPrevBtn');
  const nextBtn = document.getElementById('mvNextBtn');
  const back10Btn = document.getElementById('mvBack10Btn');
  const fwd10Btn = document.getElementById('mvFwd10Btn');
  const modeBtn = document.getElementById('mvModeBtn');
  const muteBtn = document.getElementById('mvMuteBtn');
  const speedSelect = document.getElementById('mvSpeedSelect');
  const volSlider = document.getElementById('mvVol');
  const pipBtn = document.getElementById('mvPipBtn');
  const fullBtn = document.getElementById('mvFullBtn');
  const addFileBtn = document.getElementById('mvAddFileBtn');
  const addFolderBtn = document.getElementById('mvAddFolderBtn');
  const expandBtn = document.getElementById('mvExpandBtn');
  const closeBtn = document.getElementById('mvCloseBtn');
  const listEl = document.getElementById('mvList');

  const STORE_KEY = 'deskorb-movie-playlist';
  let videos = [];
  try { videos = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch { videos = []; }
  let activeIdx = -1;
  // Playback modes: 'once' | 'repeat_one' | 'next' | 'repeat_all'
  const MODES = [
    { id: 'once', text: '1× Sekali', title: 'Mode: Putar sekali (berhenti di akhir)' },
    { id: 'repeat_one', text: '🔂 Repeat 1', title: 'Mode: Ulangi video ini terus' },
    { id: 'next', text: '⏭ Auto Lanjut', title: 'Mode: Lanjut ke video berikutnya' },
    { id: 'repeat_all', text: '🔁 Repeat All', title: 'Mode: Ulangi semua playlist' }
  ];
  let modeIdx = Math.max(0, MODES.findIndex((m) => m.id === (localStorage.getItem('deskorb-movie-mode') || 'once')));
  function applyModeUi() {
    const m = MODES[modeIdx];
    if (modeBtn) {
      modeBtn.textContent = m.text;
      modeBtn.title = m.title;
    }
    video.loop = m.id === 'repeat_one';
  }
  applyModeUi();
  modeBtn?.addEventListener('click', () => {
    modeIdx = (modeIdx + 1) % MODES.length;
    localStorage.setItem('deskorb-movie-mode', MODES[modeIdx].id);
    applyModeUi();
    showToast(`🎬 ${MODES[modeIdx].title}`);
  });

  muteBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });

  video.volume = 0.85;

  function fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function saveList() {
    localStorage.setItem(STORE_KEY, JSON.stringify(videos));
  }

  function renderList() {
    listEl.innerHTML = '';
    videos.forEach((v, idx) => {
      const row = document.createElement('div');
      row.className = `mv-item${idx === activeIdx ? ' active' : ''}`;
      const ico = document.createElement('span');
      ico.textContent = idx === activeIdx && !video.paused ? '▶' : '🎬';
      ico.style.fontSize = '11px';
      const name = document.createElement('span');
      name.className = 'mv-item-name';
      name.textContent = v.name;
      name.title = v.path;
      const del = document.createElement('button');
      del.className = 'mp-track-del';
      del.textContent = '✕';
      del.style.opacity = '0.65';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        videos.splice(idx, 1);
        if (activeIdx === idx) {
          video.pause();
          video.removeAttribute('src');
          video.load();
          activeIdx = -1;
          emptyEl.style.display = 'flex';
          titleLabel.textContent = '';
          playBtn.textContent = '▶';
        } else if (activeIdx > idx) activeIdx--;
        saveList();
        renderList();
      });
      row.appendChild(ico);
      row.appendChild(name);
      row.appendChild(del);
      row.addEventListener('click', () => playIdx(idx));
      listEl.appendChild(row);
    });
  }

  function playIdx(idx) {
    if (!videos.length) return;
    if (idx < 0) idx = videos.length - 1;
    if (idx >= videos.length) idx = 0;
    activeIdx = idx;
    const v = videos[idx];
    emptyEl.style.display = 'none';
    video.src = toFileUrl(v.path);
    video.playbackRate = Number(speedSelect.value) || 1;
    titleLabel.textContent = `— ${v.name}`;
    video.play().catch(() => showToast('Codec video tidak didukung browser', 'err'));
    renderList();
  }

  function togglePlay() {
    if (!video.src) {
      if (videos.length) playIdx(0);
      else showToast('Tambahkan file video dulu (+ File / + Folder)');
      return;
    }
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  video.addEventListener('play', () => { playBtn.textContent = '❚❚'; renderList(); });
  video.addEventListener('pause', () => { playBtn.textContent = '▶'; renderList(); });
  video.addEventListener('click', togglePlay);
  video.addEventListener('dblclick', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else video.requestFullscreen?.().catch(() => {});
  });
  video.addEventListener('timeupdate', () => {
    timeText.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      seek.value = String((video.currentTime / video.duration) * 100);
    }
  });
  video.addEventListener('ended', () => {
    const mode = MODES[modeIdx].id;
    if (mode === 'once') {
      playBtn.textContent = '▶';
      renderList();
    } else if (mode === 'repeat_one') {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else if (mode === 'next') {
      if (activeIdx + 1 < videos.length) playIdx(activeIdx + 1);
      else { playBtn.textContent = '▶'; renderList(); }
    } else if (mode === 'repeat_all') {
      if (videos.length > 0) playIdx(activeIdx + 1);
    }
  });

  seek.addEventListener('input', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = (Number(seek.value) / 100) * video.duration;
    }
  });
  playBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', () => playIdx(activeIdx - 1));
  nextBtn.addEventListener('click', () => playIdx(activeIdx + 1));
  back10Btn.addEventListener('click', () => { video.currentTime = Math.max(0, video.currentTime - 10); });
  fwd10Btn.addEventListener('click', () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 10); });
  speedSelect.addEventListener('change', () => { video.playbackRate = Number(speedSelect.value) || 1; });
  volSlider.addEventListener('input', () => { video.volume = Number(volSlider.value) / 100; });
  pipBtn.addEventListener('click', async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (video.src) await video.requestPictureInPicture();
    } catch {
      showToast('Picture-in-Picture tidak tersedia', 'err');
    }
  });
  fullBtn.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else video.requestFullscreen?.().catch(() => {});
  });
  expandBtn.addEventListener('click', () => {
    const exp = movieWidget.classList.toggle('expanded');
    expandBtn.textContent = exp ? '❐' : '⛶';
  });

  addFileBtn.addEventListener('click', async () => {
    const items = await window.deskorb.pickMovieFiles();
    if (!items || !items.length) return;
    const seen = new Set(videos.map((v) => v.path));
    let added = 0;
    for (const it of items) {
      if (!seen.has(it.path)) {
        videos.push(it);
        added++;
      }
    }
    saveList();
    renderList();
    if (added > 0 && activeIdx === -1) playIdx(0);
    showToast(`🎬 ${added} video ditambahkan`);
  });

  addFolderBtn.addEventListener('click', async () => {
    const res = await window.deskorb.pickMovieFolder();
    if (!res || !res.videos || !res.videos.length) {
      showToast('Tidak ada file video di folder tersebut', 'err');
      return;
    }
    videos = res.videos;
    activeIdx = -1;
    saveList();
    renderList();
    playIdx(0);
    showToast(`🎬 Folder "${res.folderName}" (${res.videos.length} video) siap!`);
  });

  dockMovie?.addEventListener('click', () => {
    const open = movieWidget.classList.toggle('open');
    dockMovie.classList.toggle('active', open);
    if (open && !movieWidget.classList.contains('expanded')) clampWidgetToViewport(movieWidget);
  });
  closeBtn.addEventListener('click', () => {
    video.pause();
    movieWidget.classList.remove('open');
    dockMovie?.classList.remove('active');
  });

  renderList();
})();

// ========================
// OFFLINE AI IMAGE BACKGROUND REMOVER STUDIO
// ========================
const bgRmWidget = document.getElementById('bgRmWidget');
const bgRmHead = document.getElementById('bgRmHead');
const dockBgRm = document.getElementById('dockBgRm');
if (bgRmWidget && bgRmHead) makeDraggable(bgRmWidget, bgRmHead);

(function initBgRemover() {
  if (!bgRmWidget) return;
  const stage = document.getElementById('bgRmStage');
  const emptyEl = document.getElementById('bgRmEmpty');
  const previewLayer = document.getElementById('bgRmPreviewLayer');
  const beforeWrap = document.getElementById('bgRmBeforeWrap');
  const beforeImg = document.getElementById('bgRmBeforeImg');
  const afterWrap = document.getElementById('bgRmAfterWrap');
  const afterImg = document.getElementById('bgRmAfterImg');
  const divider = document.getElementById('bgRmDivider');
  const splitInput = document.getElementById('bgRmSplit');
  const progWrap = document.getElementById('bgRmProgWrap');
  const progMsg = document.getElementById('bgRmProgMsg');
  const progPct = document.getElementById('bgRmProgPct');
  const progFill = document.getElementById('bgRmProgFill');
  const pickBtn = document.getElementById('bgRmPickBtn');
  const modelSelect = document.getElementById('bgRmModelSelect');
  const processBtn = document.getElementById('bgRmProcessBtn');
  const colorPicker = document.getElementById('bgRmColorPicker');
  const bgImgBtn = document.getElementById('bgRmBgImgBtn');
  const bgImgClearBtn = document.getElementById('bgRmBgImgClearBtn');
  const featherSlider = document.getElementById('bgRmFeather');
  const featherVal = document.getElementById('bgRmFeatherVal');
  const destBtn = document.getElementById('bgRmDestBtn');
  const saveBtn = document.getElementById('bgRmSaveBtn');
  const closeBtn = document.getElementById('bgRmCloseBtn');

  let inputPath = null;
  let resultDataUrl = null;
  let outputDir = null;
  let selectedBg = 'transparent';
  let selectedBgImagePath = null;
  let busy = false;

  function applySplit(val) {
    const pct = Math.max(0, Math.min(100, Number(val)));
    beforeWrap.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    divider.style.left = `${pct}%`;
  }
  splitInput.addEventListener('input', () => applySplit(splitInput.value));

  function applyBgPreview(color) {
    selectedBg = color;
    selectedBgImagePath = null;
    if (bgImgClearBtn) bgImgClearBtn.style.display = 'none';
    if (bgImgBtn) bgImgBtn.textContent = '🖼 BG';
    afterWrap.style.background = color === 'transparent' ? 'transparent' : color;
  }

  bgImgBtn?.addEventListener('click', async () => {
    const paths = await window.deskorb.pickImages();
    if (!paths || !paths[0]) return;
    selectedBgImagePath = paths[0];
    selectedBg = 'transparent';
    bgRmWidget.querySelectorAll('.bgrm-swatch').forEach((s) => s.classList.remove('active'));
    afterWrap.style.background = `url("${toFileUrl(selectedBgImagePath)}") center/cover no-repeat`;
    if (bgImgClearBtn) bgImgClearBtn.style.display = 'inline-flex';
    bgImgBtn.textContent = `🖼 ${getBaseName(selectedBgImagePath).slice(0, 12)}`;
    showToast(`🖼 Background custom diterapkan`);
  });

  bgImgClearBtn?.addEventListener('click', () => {
    applyBgPreview('transparent');
    bgRmWidget.querySelector('.bgrm-swatch.checker')?.classList.add('active');
  });

  bgRmWidget.querySelectorAll('.bgrm-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      bgRmWidget.querySelectorAll('.bgrm-swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      applyBgPreview(sw.dataset.bg || 'transparent');
    });
  });
  colorPicker.addEventListener('input', () => {
    bgRmWidget.querySelectorAll('.bgrm-swatch').forEach((s) => s.classList.remove('active'));
    applyBgPreview(colorPicker.value);
  });
  featherSlider.addEventListener('input', () => {
    featherVal.textContent = `${featherSlider.value}px`;
  });

  function loadImageFile(filePath) {
    if (!filePath) return;
    inputPath = filePath;
    resultDataUrl = null;
    const url = toFileUrl(filePath);
    beforeImg.src = url;
    afterImg.src = url;
    emptyEl.style.display = 'none';
    previewLayer.style.display = 'flex';
    divider.style.display = 'none';
    splitInput.style.display = 'none';
    beforeWrap.style.clipPath = 'inset(0 0 0 0)';
    processBtn.disabled = false;
    saveBtn.disabled = true;
    progWrap.classList.remove('show');
    showToast(`🖼 Gambar siap: ${getBaseName(filePath)}`);
  }

  async function pickImage() {
    const paths = await window.deskorb.pickImages();
    if (paths && paths[0]) loadImageFile(paths[0]);
  }

  pickBtn.addEventListener('click', pickImage);
  stage.addEventListener('click', (e) => {
    if (!inputPath && !e.target.closest('input')) pickImage();
  });

  stage.addEventListener('dragover', (e) => {
    e.preventDefault();
    stage.classList.add('drag-over');
  });
  stage.addEventListener('dragleave', () => stage.classList.remove('drag-over'));
  stage.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    stage.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const p = window.deskorb.getPathForFile(file);
    if (p) loadImageFile(p);
  });

  window.deskorb.onBgrmProgress(({ pct, msg }) => {
    progWrap.classList.add('show');
    progMsg.textContent = msg || 'Memproses AI...';
    progPct.textContent = `${pct || 0}%`;
    progFill.style.width = `${pct || 0}%`;
  });

  processBtn.addEventListener('click', async () => {
    if (!inputPath || busy) return;
    busy = true;
    processBtn.disabled = true;
    pickBtn.disabled = true;
    saveBtn.disabled = true;
    progWrap.classList.add('show');
    progMsg.textContent = 'Memulai AI lokal...';
    progPct.textContent = '2%';
    progFill.style.width = '2%';

    try {
      const res = await window.deskorb.bgrmRemove(inputPath, modelSelect.value);
      resultDataUrl = res.dataUrl;
      afterImg.src = resultDataUrl;
      divider.style.display = 'block';
      splitInput.style.display = 'block';
      splitInput.value = '50';
      applySplit(50);
      saveBtn.disabled = false;
      progMsg.textContent = '✓ Background berhasil dihapus! Geser garis untuk bandingkan';
      progPct.textContent = '100%';
      progFill.style.width = '100%';
      showToast('✨ Background berhasil dihapus!');
    } catch (err) {
      progMsg.textContent = `Error: ${err.message}`;
      showToast(`Gagal hapus BG: ${err.message}`, 'err');
    } finally {
      busy = false;
      processBtn.disabled = false;
      pickBtn.disabled = false;
    }
  });

  destBtn.addEventListener('click', async () => {
    const dir = await window.deskorb.pickFolder();
    if (dir) {
      outputDir = dir;
      destBtn.textContent = `📂 ${getBaseName(dir)}`;
      destBtn.title = dir;
    }
  });

  saveBtn.addEventListener('click', async () => {
    if (!resultDataUrl) return;
    saveBtn.disabled = true;
    try {
      const res = await window.deskorb.bgrmSave({
        resultBase64: resultDataUrl,
        originalPath: inputPath,
        outputDir,
        bgColor: selectedBg,
        bgImagePath: selectedBgImagePath,
        featherPx: Number(featherSlider.value) || 0
      });
      showToast(`💾 Tersimpan: ${getBaseName(res.outPath)}`);
      window.deskorb.showInFolder(res.outPath);
    } catch (err) {
      showToast(`Gagal simpan: ${err.message}`, 'err');
    } finally {
      saveBtn.disabled = false;
    }
  });

  dockBgRm?.addEventListener('click', () => {
    const open = bgRmWidget.classList.toggle('open');
    dockBgRm.classList.toggle('active', open);
    if (open) clampWidgetToViewport(bgRmWidget);
  });
  closeBtn.addEventListener('click', () => {
    bgRmWidget.classList.remove('open');
    dockBgRm?.classList.remove('active');
  });
})();

// ========================
// DYNAMIC RADIAL CATEGORY HUBS (Media, Graphics, Mini Game, Tools, Utility, Pinned)
// ========================
const catHubWrap = document.getElementById('catHubWrap');
const catHubCloseBtn = document.getElementById('catHubCloseBtn');
const catHubCenterIcon = document.getElementById('catHubCenterIcon');
const catHubCenterLabel = document.getElementById('catHubCenterLabel');
const catHubNodes = document.getElementById('catHubNodes');
var activeCatHub = null;

const clickEl = (id) => () => document.getElementById(id)?.click();
function getCatHubDef(key) {
  switch (key) {
    case 'media':
      return {
        icon: '🎬', iconSrc: '../../assets/media/media.png', label: 'Media', glow: 'rgba(244,63,94,0.85)',
        items: [
          { icon: '🎶', iconSrc: '../../assets/media/music.png', label: 'Music', glow: 'rgba(244,63,94,0.85)', action: clickEl('dockYtm') },
          { icon: '🎬', iconSrc: '../../assets/media/movie.png', label: 'Movie', glow: 'rgba(59,130,246,0.85)', action: clickEl('dockMovie') },
          { icon: '✂', label: 'Cut Video', glow: 'rgba(244,63,94,0.85)', action: () => openVideoCut() },
          { icon: '▶', iconSrc: '../../assets/media/youtube.png', label: 'YouTube', glow: 'rgba(239,68,68,0.9)', action: clickEl('dockYt') },
          { icon: '⬇', iconSrc: '../../assets/media/downloader.png', label: 'Downloader', glow: 'rgba(16,185,129,0.85)', action: clickEl('dockDl') }
        ]
      };
    case 'graphics':
      return {
        icon: '🎨', label: 'Graphics', glow: 'rgba(236,72,153,0.85)',
        items: [
          { icon: '🖼', label: 'Converter', glow: 'rgba(56,189,248,0.85)', action: clickEl('dockImages') },
          { icon: '🪄', label: 'BG Remover', glow: 'rgba(236,72,153,0.85)', action: clickEl('dockBgRm') },
          { icon: '🗜', label: 'Compress', glow: 'rgba(16,185,129,0.85)', action: () => openGfxTab('compress') },
          { icon: '📐', label: 'Resize', glow: 'rgba(59,130,246,0.85)', action: () => openGfxTab('resize') },
          { icon: '📱', label: 'QR Code', glow: 'rgba(245,158,11,0.85)', action: () => openGfxTab('qr') },
          { icon: '🌅', label: 'Wallpaper', glow: 'rgba(167,139,250,0.85)', action: () => wpPopover.classList.add('open') }
        ]
      };
    case 'game':
      return {
        icon: '🎮', label: 'Mini Game', glow: 'rgba(168,85,247,0.85)',
        items: [
          { icon: '🐍', label: 'Neon Snake', glow: 'rgba(16,185,129,0.85)', action: clickEl('dockGame') }
        ]
      };
    case 'tools':
      return {
        icon: '🧰', label: 'Tools', glow: 'rgba(245,158,11,0.85)',
        items: [
          { icon: '📄', label: 'Doc Convert', glow: 'rgba(139,92,246,0.85)', action: clickEl('dockDocs') },
          { icon: '📝', label: 'Notes', glow: 'rgba(251,191,36,0.85)', action: clickEl('dockNotes') },
          { icon: '⏱', label: 'Timer', glow: 'rgba(45,212,191,0.85)', action: clickEl('dockTimer') },
          { icon: '🎧', label: 'Ambient', glow: 'rgba(244,114,182,0.85)', action: clickEl('dockSound') }
        ]
      };
    case 'utility':
      return {
        icon: '⚙', label: 'Utility', glow: 'rgba(56,189,248,0.85)',
        items: [
          { icon: '⚡', label: 'Power Timer', glow: 'rgba(239,68,68,0.85)', action: () => openUtilTab('power') },
          { icon: '🧹', label: 'System Info', glow: 'rgba(99,102,241,0.85)', action: () => openUtilTab('sysinfo') },
          { icon: '✨', label: 'Auto-Sort', glow: 'rgba(52,211,153,0.85)', action: clickEl('dockSort') },
          { icon: '📁', label: 'Explorer', glow: 'rgba(251,191,36,0.85)', action: clickEl('dockFolder') },
          { icon: '⛅', label: 'Cuaca/Sholat', glow: 'rgba(16,185,129,0.85)', action: () => toggleInfoWidget(true) },
          { icon: '⚙', label: 'Settings', glow: 'rgba(148,163,184,0.85)', action: clickEl('dockSettings') }
        ]
      };
    case 'pinned': {
      const items = pinnedItems.map((pin) => {
        const name = pin.isDirectory ? pin.name : pin.name.replace(/\.(lnk|url|exe)$/i, '');
        return {
          icon: pin.isDirectory ? '📁' : '🚀',
          iconPath: pin.isDirectory ? null : pin.path,
          label: name.length > 10 ? name.slice(0, 10) : name,
          title: `${name} (klik kanan untuk hapus)`,
          glow: 'rgba(20,184,166,0.85)',
          action: () => {
            if (pin.isDirectory) { closeOrb(); activeFilter = 'all'; loadDesktop(pin.path); }
            else { window.deskorb.openPath(pin.path); showToast(`Membuka ${name}`); }
          },
          onContext: () => togglePin(pin)
        };
      });
      items.push({
        icon: '＋',
        label: 'Tambah App',
        glow: 'rgba(56,189,248,0.85)',
        keepOpen: true,
        action: clickEl('dockAddApp')
      });
      return { icon: '📌', label: 'Pinned', glow: 'rgba(20,184,166,0.85)', items };
    }
    default:
      return null;
  }
}

function closeCatHub() {
  activeCatHub = null;
  if (catHubWrap) {
    catHubWrap.classList.remove('open');
    setTimeout(() => { if (!catHubWrap.classList.contains('open')) catHubWrap.style.display = 'none'; }, 240);
  }
  document.querySelectorAll('.dock-item[data-hub]').forEach((b) => b.classList.remove('active'));
}

function renderCatHub(key) {
  const def = getCatHubDef(key);
  if (!def || !catHubWrap) return;
  if (def.iconSrc) {
    catHubCenterIcon.innerHTML = `<img src="${def.iconSrc}" alt="${def.label}" style="width:58px;height:58px;object-fit:contain;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.45));" />`;
  } else {
    catHubCenterIcon.textContent = def.icon;
  }
  catHubCenterLabel.textContent = def.label;
  catHubNodes.innerHTML = '';

  const n = def.items.length;
  const radius = 36; // percent from center
  def.items.forEach((it, idx) => {
    const angle = (n === 1 ? -Math.PI / 2 : (-Math.PI / 2 + (Math.PI * 2 * idx) / n));
    const ox = 50 + Math.cos(angle) * radius;
    const oy = 50 + Math.sin(angle) * radius;

    const btn = document.createElement('button');
    btn.className = 'office-node sat';
    btn.title = it.title || it.label;
    btn.style.setProperty('--ox', `${ox.toFixed(1)}%`);
    btn.style.setProperty('--oy', `${oy.toFixed(1)}%`);
    btn.style.setProperty('--odelay', `${40 + idx * 45}ms`);
    btn.style.setProperty('--oglow', it.glow || def.glow);

    const ico = document.createElement('span');
    ico.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;';
    if (it.iconSrc) {
      ico.innerHTML = `<img src="${it.iconSrc}" alt="${it.label}" />`;
    } else {
      ico.textContent = it.icon;
    }
    if (it.iconPath) {
      const cached = fileIconCache.get(it.iconPath);
      if (cached) ico.innerHTML = `<img src="${cached}" alt="" />`;
      else {
        window.deskorb.getFileIcon(it.iconPath).then((url) => {
          if (url) {
            fileIconCache.set(it.iconPath, url);
            ico.innerHTML = `<img src="${url}" alt="" />`;
          }
        }).catch(() => {});
      }
    }
    const lbl = document.createElement('span');
    lbl.className = 'of-lbl';
    lbl.textContent = it.label;
    btn.appendChild(ico);
    btn.appendChild(lbl);

    btn.addEventListener('click', () => {
      it.action();
      if (!it.keepOpen) closeCatHub();
    });
    if (it.onContext) {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        it.onContext();
      });
    }
    catHubNodes.appendChild(btn);
  });
}

(function initCatHubs() {
  if (!catHubWrap) return;

  // Draggable by background ring
  let dragging = false, sx = 0, sy = 0, sl = 0, st = 0;
  catHubWrap.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    const r = catHubWrap.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    catHubWrap.style.right = 'auto';
    catHubWrap.style.bottom = 'auto';
    catHubWrap.style.left = `${Math.max(8, Math.min(window.innerWidth - catHubWrap.offsetWidth - 8, sl + e.clientX - sx))}px`;
    catHubWrap.style.top = `${Math.max(8, Math.min(window.innerHeight - catHubWrap.offsetHeight - 8, st + e.clientY - sy))}px`;
  });
  window.addEventListener('mouseup', () => { dragging = false; });

  document.querySelectorAll('.dock-item[data-hub]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.hub;
      if (activeCatHub === key && catHubWrap.classList.contains('open')) {
        closeCatHub();
        return;
      }
      // Close Office Hub if open
      officeOrbWrap?.classList.remove('open');
      if (officeOrbWrap) officeOrbWrap.style.display = 'none';
      document.getElementById('dockOffice')?.classList.remove('active');

      activeCatHub = key;
      document.querySelectorAll('.dock-item[data-hub]').forEach((b) => b.classList.toggle('active', b === btn));
      catHubWrap.classList.remove('open');
      renderCatHub(key);
      catHubWrap.style.display = 'flex';
      void catHubWrap.offsetWidth;
      catHubWrap.classList.add('open');
      clampWidgetToViewport(catHubWrap);
    });
  });

  document.getElementById('dockOffice')?.addEventListener('click', () => closeCatHub());
  catHubCloseBtn?.addEventListener('click', closeCatHub);
  document.addEventListener('mousedown', (e) => {
    if (!catHubWrap.classList.contains('open')) return;
    if (catHubWrap.contains(e.target) || e.target.closest('.dock-item[data-hub]')) return;
    closeCatHub();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && catHubWrap.classList.contains('open')) closeCatHub();
  });
})();

// ========================
// GRAPHICS STUDIO (Compress, Resize & Crop, QR Code)
// ========================
const gfxStudioWidget = document.getElementById('gfxStudioWidget');
const gfxStudioHead = document.getElementById('gfxStudioHead');
if (gfxStudioWidget && gfxStudioHead) makeDraggable(gfxStudioWidget, gfxStudioHead);

function openGfxTab(tab = 'compress') {
  if (!gfxStudioWidget) return;
  gfxStudioWidget.classList.add('open');
  clampWidgetToViewport(gfxStudioWidget);
  gfxStudioWidget.querySelectorAll('[data-gfxtab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.gfxtab === tab);
  });
  document.getElementById('gfxPaneCompress').style.display = tab === 'compress' ? 'flex' : 'none';
  document.getElementById('gfxPaneResize').style.display = tab === 'resize' ? 'flex' : 'none';
  document.getElementById('gfxPaneQr').style.display = tab === 'qr' ? 'flex' : 'none';
}

(function initGfxStudio() {
  if (!gfxStudioWidget) return;
  document.getElementById('gfxCloseBtn')?.addEventListener('click', () => gfxStudioWidget.classList.remove('open'));
  gfxStudioWidget.querySelectorAll('[data-gfxtab]').forEach((b) => {
    b.addEventListener('click', () => openGfxTab(b.dataset.gfxtab));
  });

  const fmtBytes = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

  // 1. COMPRESSOR
  let cmpFiles = [], cmpDest = null;
  const cmpPickBtn = document.getElementById('cmpPickBtn');
  const cmpDestBtn = document.getElementById('cmpDestBtn');
  const cmpQualSlider = document.getElementById('cmpQualSlider');
  const cmpQualVal = document.getElementById('cmpQualVal');
  const cmpFmtSelect = document.getElementById('cmpFmtSelect');
  const cmpRunBtn = document.getElementById('cmpRunBtn');
  const cmpResults = document.getElementById('cmpResults');

  cmpQualSlider.addEventListener('input', () => { cmpQualVal.textContent = `${cmpQualSlider.value}%`; });
  cmpPickBtn.addEventListener('click', async () => {
    const p = await window.deskorb.pickImages();
    if (!p || !p.length) return;
    cmpFiles = p;
    cmpPickBtn.textContent = `📁 ${p.length} gambar dipilih`;
    cmpRunBtn.disabled = false;
  });
  cmpDestBtn.addEventListener('click', async () => {
    const d = await window.deskorb.pickFolder();
    if (d) { cmpDest = d; cmpDestBtn.textContent = `📂 ${getBaseName(d)}`; }
  });
  cmpRunBtn.addEventListener('click', async () => {
    if (!cmpFiles.length) return;
    cmpRunBtn.disabled = true;
    cmpRunBtn.textContent = '⏳ Mengompres...';
    try {
      const res = await window.deskorb.gfxCompress({
        filePaths: cmpFiles,
        quality: Number(cmpQualSlider.value),
        format: cmpFmtSelect.value,
        outputDir: cmpDest
      });
      cmpResults.innerHTML = res.map((r) => `
        <div class="gfx-res-row" title="${r.outPath}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${getBaseName(r.outPath)}</span>
          <span style="flex-shrink:0;">${fmtBytes(r.origSize)} → ${fmtBytes(r.newSize)} (${r.savedPct >= 0 ? '-' : '+'}${Math.abs(r.savedPct)}%)</span>
        </div>
      `).join('');
      showToast(`🗜 ${res.length} gambar berhasil dikompres!`);
    } catch (e) {
      showToast(`Gagal kompres: ${e.message}`, 'err');
    } finally {
      cmpRunBtn.disabled = false;
      cmpRunBtn.textContent = '🗜 Kompres Sekarang';
    }
  });

  // 2. RESIZE & CROP
  let rszFiles = [], rszDest = null;
  const rszPickBtn = document.getElementById('rszPickBtn');
  const rszDestBtn = document.getElementById('rszDestBtn');
  const rszW = document.getElementById('rszW');
  const rszH = document.getElementById('rszH');
  const rszFit = document.getElementById('rszFit');
  const rszRunBtn = document.getElementById('rszRunBtn');
  const rszResults = document.getElementById('rszResults');

  gfxStudioWidget.querySelectorAll('.gfx-preset-btn').forEach((pb) => {
    pb.addEventListener('click', () => {
      gfxStudioWidget.querySelectorAll('.gfx-preset-btn').forEach((x) => x.classList.remove('active'));
      pb.classList.add('active');
      rszW.value = pb.dataset.rw;
      rszH.value = pb.dataset.rh;
    });
  });
  rszPickBtn.addEventListener('click', async () => {
    const p = await window.deskorb.pickImages();
    if (!p || !p.length) return;
    rszFiles = p;
    rszPickBtn.textContent = `📁 ${p.length} gambar dipilih`;
    rszRunBtn.disabled = false;
  });
  rszDestBtn.addEventListener('click', async () => {
    const d = await window.deskorb.pickFolder();
    if (d) { rszDest = d; rszDestBtn.textContent = `📂 ${getBaseName(d)}`; }
  });
  rszRunBtn.addEventListener('click', async () => {
    if (!rszFiles.length) return;
    rszRunBtn.disabled = true;
    rszRunBtn.textContent = '⏳ Memproses...';
    try {
      const res = await window.deskorb.gfxResize({
        filePaths: rszFiles,
        width: Number(rszW.value),
        height: Number(rszH.value),
        fit: rszFit.value,
        outputDir: rszDest
      });
      rszResults.innerHTML = res.map((r) => `
        <div class="gfx-res-row" title="${r.outPath}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${getBaseName(r.outPath)}</span>
          <span style="flex-shrink:0;">${r.width}×${r.height} ✓</span>
        </div>
      `).join('');
      showToast(`📐 ${res.length} gambar berhasil di-resize!`);
    } catch (e) {
      showToast(`Gagal resize: ${e.message}`, 'err');
    } finally {
      rszRunBtn.disabled = false;
      rszRunBtn.textContent = '📐 Resize Sekarang';
    }
  });

  // 3. QR CODE GENERATOR
  const qrInput = document.getElementById('qrTextInput');
  const qrDark = document.getElementById('qrDarkColor');
  const qrLight = document.getElementById('qrLightColor');
  const qrSize = document.getElementById('qrSizeSelect');
  const qrBox = document.getElementById('qrPreviewBox');
  const qrSaveBtn = document.getElementById('qrSaveBtn');
  let qrDataUrl = null;
  let qrTimer = null;

  async function renderQr() {
    const text = qrInput.value.trim();
    if (!text) {
      qrDataUrl = null;
      qrSaveBtn.disabled = true;
      qrBox.innerHTML = '<span style="font-size:11.5px;color:var(--text-3);">Ketik link/teks untuk membuat QR Code</span>';
      return;
    }
    try {
      const { dataUrl } = await window.deskorb.gfxQrGen({
        text,
        darkColor: qrDark.value,
        lightColor: qrLight.value,
        size: Number(qrSize.value)
      });
      qrDataUrl = dataUrl;
      qrBox.innerHTML = `<img src="${dataUrl}" alt="QR Code" />`;
      qrSaveBtn.disabled = false;
    } catch (e) {
      qrSaveBtn.disabled = true;
    }
  }
  const scheduleQr = () => { clearTimeout(qrTimer); qrTimer = setTimeout(renderQr, 180); };
  qrInput.addEventListener('input', scheduleQr);
  qrDark.addEventListener('input', scheduleQr);
  qrLight.addEventListener('input', scheduleQr);
  qrSize.addEventListener('change', scheduleQr);
  qrSaveBtn.addEventListener('click', async () => {
    if (!qrDataUrl) return;
    const dir = await window.deskorb.pickFolder();
    const res = await window.deskorb.gfxQrSave({ dataUrl: qrDataUrl, outputDir: dir, fileName: 'deskorb-qr' });
    showToast(`💾 QR tersimpan: ${getBaseName(res.outPath)}`);
    window.deskorb.showInFolder(res.outPath);
  });
})();

// ========================
// UTILITY STUDIO (Power Timer & System Info / Cleanup)
// ========================
const utilStudioWidget = document.getElementById('utilStudioWidget');
const utilStudioHead = document.getElementById('utilStudioHead');
if (utilStudioWidget && utilStudioHead) makeDraggable(utilStudioWidget, utilStudioHead);

function openUtilTab(tab = 'power') {
  if (!utilStudioWidget) return;
  utilStudioWidget.classList.add('open');
  clampWidgetToViewport(utilStudioWidget);
  utilStudioWidget.querySelectorAll('[data-utiltab]').forEach((b) => b.classList.toggle('active', b.dataset.utiltab === tab));
  document.getElementById('utilPanePower').style.display = tab === 'power' ? 'flex' : 'none';
  document.getElementById('utilPaneSysinfo').style.display = tab === 'sysinfo' ? 'flex' : 'none';
  if (tab === 'sysinfo' && typeof refreshUtilSysInfo === 'function') refreshUtilSysInfo();
}

var refreshUtilSysInfo = async () => {};
(function initUtilStudio() {
  if (!utilStudioWidget) return;
  document.getElementById('utilCloseBtn')?.addEventListener('click', () => utilStudioWidget.classList.remove('open'));
  utilStudioWidget.querySelectorAll('[data-utiltab]').forEach((b) => {
    b.addEventListener('click', () => openUtilTab(b.dataset.utiltab));
  });

  // 1. Power Timer
  const pwrStatusLbl = document.getElementById('pwrStatusLbl');
  const pwrCountdown = document.getElementById('pwrCountdown');
  const pwrActionSelect = document.getElementById('pwrActionSelect');
  const pwrMinInput = document.getElementById('pwrMinInput');
  const pwrClockInput = document.getElementById('pwrClockInput');
  const pwrClockClearBtn = document.getElementById('pwrClockClearBtn');
  const pwrStartBtn = document.getElementById('pwrStartBtn');
  const pwrCancelBtn = document.getElementById('pwrCancelBtn');
  let pwrTimer = null;
  let pwrRemainSec = 0;
  let pwrTargetAction = 'shutdown';

  const fmtCd = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  utilStudioWidget.querySelectorAll('[data-pmin]').forEach((pb) => {
    pb.addEventListener('click', () => {
      utilStudioWidget.querySelectorAll('[data-pmin]').forEach((x) => x.classList.remove('active'));
      pb.classList.add('active');
      pwrMinInput.value = pb.dataset.pmin;
      if (pwrClockInput) pwrClockInput.value = '';
    });
  });

  pwrClockClearBtn?.addEventListener('click', () => {
    if (pwrClockInput) pwrClockInput.value = '';
  });

  function cancelPowerTimer(silent = false) {
    clearInterval(pwrTimer);
    pwrTimer = null;
    pwrRemainSec = 0;
    pwrStatusLbl.textContent = 'Belum ada timer aktif';
    pwrCountdown.textContent = '00:00:00';
    pwrStartBtn.disabled = false;
    pwrCancelBtn.disabled = true;
    if (!silent) showToast('Timer daya dibatalkan');
  }

  pwrStartBtn.addEventListener('click', () => {
    pwrTargetAction = pwrActionSelect.value;
    const actionTxt = pwrActionSelect.options[pwrActionSelect.selectedIndex].text;
    let labelSuffix = '';

    if (pwrClockInput && pwrClockInput.value) {
      const [hh, mm] = pwrClockInput.value.split(':').map(Number);
      const now = new Date();
      const target = new Date(now);
      target.setHours(hh, mm, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1);
      pwrRemainSec = Math.max(1, Math.round((target - now) / 1000));
      const isTomorrow = target.getDate() !== now.getDate();
      labelSuffix = `jam ${pwrClockInput.value}${isTomorrow ? ' (besok)' : ''}`;
    } else {
      const mins = Math.max(1, Math.min(720, Number(pwrMinInput.value) || 30));
      pwrRemainSec = mins * 60;
      labelSuffix = `${mins} menit`;
    }

    pwrStatusLbl.textContent = `Jadwal: ${actionTxt} (${labelSuffix})`;
    pwrCountdown.textContent = fmtCd(pwrRemainSec);
    pwrStartBtn.disabled = true;
    pwrCancelBtn.disabled = false;
    clearInterval(pwrTimer);
    pwrTimer = setInterval(async () => {
      pwrRemainSec--;
      pwrCountdown.textContent = fmtCd(pwrRemainSec);
      if (pwrRemainSec <= 0) {
        clearInterval(pwrTimer);
        pwrTimer = null;
        pwrStartBtn.disabled = false;
        pwrCancelBtn.disabled = true;
        await window.deskorb.utilPowerAction(pwrTargetAction);
      }
    }, 1000);
    showToast(`⚡ Timer aktif: ${labelSuffix}!`);
  });
  pwrCancelBtn.addEventListener('click', () => cancelPowerTimer(false));

  // 2. System Info & Quick Tools
  const infoGrid = document.getElementById('utilInfoGrid');
  const fmtUp = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}j ${m}m`;
  };
  refreshUtilSysInfo = async () => {
    try {
      const i = await window.deskorb.utilSysInfo();
      infoGrid.innerHTML = `
        <div class="util-info-row"><span>Hostname</span><strong>${i.hostname}</strong></div>
        <div class="util-info-row"><span>OS</span><strong>${i.platform}</strong></div>
        <div class="util-info-row"><span>CPU</span><strong title="${i.cpuModel}">${i.cpuIsPhysical ? `${i.cpuCores} core` : `${i.cpuThreads} thread`} • ${i.cpuModel.slice(0, 26)}</strong></div>
        <div class="util-info-row"><span>RAM</span><strong>${i.ramUsedGb} / ${i.ramTotalGb} GB</strong></div>
        <div class="util-info-row"><span>Uptime</span><strong>${fmtUp(i.uptimeSec)}</strong></div>
        <div class="util-info-row"><span>IP Lokal</span><strong>${i.localIp}</strong></div>
      `;
    } catch {}
  };
  document.getElementById('utilRefreshInfoBtn')?.addEventListener('click', () => {
    refreshUtilSysInfo();
    showToast('↻ Info sistem diperbarui');
  });
  utilStudioWidget.querySelectorAll('[data-utool]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const res = await window.deskorb.utilQuickTool(btn.dataset.utool);
      showToast(res?.msg || 'Selesai', res?.ok ? '' : 'err');
    });
  });
})();

// ========================
// VIDEO SPLIT / CUT STUDIO (with Audio Fade In / Fade Out via ffmpeg)
// ========================
const videoCutWidget = document.getElementById('videoCutWidget');
const videoCutHead = document.getElementById('videoCutHead');
if (videoCutWidget && videoCutHead) makeDraggable(videoCutWidget, videoCutHead);

function openVideoCut() {
  if (!videoCutWidget) return;
  videoCutWidget.classList.add('open');
  clampWidgetToViewport(videoCutWidget);
}

(function initVideoCutStudio() {
  if (!videoCutWidget) return;
  const closeBtn = document.getElementById('vcCloseBtn');
  const pickBtn = document.getElementById('vcPickBtn');
  const destBtn = document.getElementById('vcDestBtn');
  const fileLabel = document.getElementById('vcFileLabel');
  const previewWrap = document.getElementById('vcPreviewWrap');
  const previewVideo = document.getElementById('vcPreviewVideo');
  const timelineWrap = document.getElementById('vcTimelineWrap');
  const rangeHi = document.getElementById('vcRangeHi');
  const playhead = document.getElementById('vcPlayhead');
  const startRange = document.getElementById('vcStartRange');
  const endRange = document.getElementById('vcEndRange');
  const setStartBtn = document.getElementById('vcSetStartBtn');
  const setEndBtn = document.getElementById('vcSetEndBtn');
  const previewClipBtn = document.getElementById('vcPreviewClipBtn');
  const clipDurLabel = document.getElementById('vcClipDurLabel');
  const startInput = document.getElementById('vcStartInput');
  const endInput = document.getElementById('vcEndInput');
  const fadeInSlider = document.getElementById('vcFadeInSlider');
  const fadeInVal = document.getElementById('vcFadeInVal');
  const fadeOutSlider = document.getElementById('vcFadeOutSlider');
  const fadeOutVal = document.getElementById('vcFadeOutVal');
  const preciseChk = document.getElementById('vcPreciseChk');
  const runBtn = document.getElementById('vcRunBtn');
  const resultMsg = document.getElementById('vcResultMsg');

  let vcPath = null;
  let vcDest = null;
  let vcDur = 0;
  let previewingClip = false;

  function fmtTimeHms(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function parseTimeStr(s) {
    const parts = String(s || '').trim().split(':').map(Number);
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 1) return parts[0];
    return NaN;
  }

  function syncTimelineUi() {
    if (!vcDur) return;
    let s = Math.max(0, Math.min(vcDur, Number(startRange.value) || 0));
    let e = Math.max(0, Math.min(vcDur, Number(endRange.value) || vcDur));
    if (e < s + 0.5) e = Math.min(vcDur, s + 0.5);
    const leftPct = (s / vcDur) * 100;
    const widthPct = Math.max(0.5, ((e - s) / vcDur) * 100);
    rangeHi.style.left = `${leftPct}%`;
    rangeHi.style.width = `${widthPct}%`;
    clipDurLabel.textContent = `Durasi: ${fmtTimeHms(e - s)}`;
  }

  startRange?.addEventListener('input', () => {
    const s = Number(startRange.value);
    if (s >= Number(endRange.value) - 0.5) startRange.value = String(Math.max(0, Number(endRange.value) - 0.5));
    startInput.value = fmtTimeHms(startRange.value);
    if (previewVideo.src) previewVideo.currentTime = Number(startRange.value);
    syncTimelineUi();
  });

  endRange?.addEventListener('input', () => {
    const e = Number(endRange.value);
    if (e <= Number(startRange.value) + 0.5) endRange.value = String(Math.min(vcDur, Number(startRange.value) + 0.5));
    endInput.value = fmtTimeHms(endRange.value);
    if (previewVideo.src) previewVideo.currentTime = Number(endRange.value);
    syncTimelineUi();
  });

  startInput.addEventListener('change', () => {
    const s = parseTimeStr(startInput.value);
    if (Number.isFinite(s) && vcDur > 0) {
      startRange.value = String(Math.max(0, Math.min(vcDur - 0.5, s)));
      previewVideo.currentTime = Number(startRange.value);
      syncTimelineUi();
    }
  });
  endInput.addEventListener('change', () => {
    const e = parseTimeStr(endInput.value);
    if (Number.isFinite(e) && vcDur > 0) {
      endRange.value = String(Math.max(0.5, Math.min(vcDur, e)));
      previewVideo.currentTime = Number(endRange.value);
      syncTimelineUi();
    }
  });

  setStartBtn?.addEventListener('click', () => {
    if (!vcDur) return;
    const t = Math.min(vcDur - 0.5, previewVideo.currentTime);
    startRange.value = String(t);
    startInput.value = fmtTimeHms(t);
    if (Number(endRange.value) <= t) {
      endRange.value = String(vcDur);
      endInput.value = fmtTimeHms(vcDur);
    }
    syncTimelineUi();
  });

  setEndBtn?.addEventListener('click', () => {
    if (!vcDur) return;
    const t = Math.max(0.5, previewVideo.currentTime);
    endRange.value = String(t);
    endInput.value = fmtTimeHms(t);
    if (Number(startRange.value) >= t) {
      startRange.value = '0';
      startInput.value = '00:00:00';
    }
    syncTimelineUi();
  });

  previewVideo?.addEventListener('loadedmetadata', () => {
    vcDur = Number(previewVideo.duration) || 0;
    startRange.max = String(vcDur);
    endRange.max = String(vcDur);
    startRange.value = '0';
    endRange.value = String(vcDur);
    startInput.value = '00:00:00';
    endInput.value = fmtTimeHms(vcDur);
    previewWrap.classList.add('show');
    timelineWrap.classList.add('show');
    syncTimelineUi();
  });

  previewVideo?.addEventListener('click', () => {
    previewingClip = false;
    previewVideo.volume = 1;
    if (previewVideo.paused) previewVideo.play().catch(() => {});
    else previewVideo.pause();
  });

  previewVideo?.addEventListener('timeupdate', () => {
    if (!vcDur) return;
    playhead.style.left = `${(previewVideo.currentTime / vcDur) * 100}%`;
    if (previewingClip) {
      const s = Number(startRange.value) || 0;
      const e = Number(endRange.value) || vcDur;
      const elapsed = previewVideo.currentTime - s;
      const remain = e - previewVideo.currentTime;
      const fIn = Number(fadeInSlider.value) || 0;
      const fOut = Number(fadeOutSlider.value) || 0;
      let vol = 1;
      if (fIn > 0 && elapsed < fIn) vol = Math.min(vol, Math.max(0, elapsed / fIn));
      if (fOut > 0 && remain < fOut) vol = Math.min(vol, Math.max(0, remain / fOut));
      previewVideo.volume = Math.max(0, Math.min(1, vol));
      if (previewVideo.currentTime >= e) {
        previewVideo.pause();
        previewingClip = false;
        previewVideo.volume = 1;
        previewClipBtn.textContent = '▶ Preview Clip';
      }
    }
  });

  previewClipBtn?.addEventListener('click', () => {
    if (!vcDur) return;
    if (previewingClip && !previewVideo.paused) {
      previewVideo.pause();
      previewingClip = false;
      previewVideo.volume = 1;
      previewClipBtn.textContent = '▶ Preview Clip';
      return;
    }
    const s = Number(startRange.value) || 0;
    previewVideo.currentTime = s;
    previewingClip = true;
    previewClipBtn.textContent = '⏹ Stop';
    previewVideo.play().catch(() => { previewingClip = false; });
  });

  closeBtn?.addEventListener('click', () => {
    previewVideo.pause();
    previewingClip = false;
    videoCutWidget.classList.remove('open');
  });
  fadeInSlider.addEventListener('input', () => { fadeInVal.textContent = `${fadeInSlider.value}s`; });
  fadeOutSlider.addEventListener('input', () => { fadeOutVal.textContent = `${fadeOutSlider.value}s`; });

  pickBtn.addEventListener('click', async () => {
    const items = await window.deskorb.pickMovieFiles();
    if (!items || !items[0]) return;
    vcPath = items[0].path;
    fileLabel.textContent = `🎬 ${items[0].name}`;
    fileLabel.title = vcPath;
    previewVideo.src = toFileUrl(vcPath);
    runBtn.disabled = false;
    resultMsg.style.display = 'none';
  });

  destBtn.addEventListener('click', async () => {
    const d = await window.deskorb.pickFolder();
    if (d) { vcDest = d; destBtn.textContent = `📂 ${getBaseName(d)}`; }
  });

  runBtn.addEventListener('click', async () => {
    if (!vcPath) return;
    const startSec = parseTimeStr(startInput.value);
    const endSec = parseTimeStr(endInput.value);
    if (!Number.isFinite(startSec) || !Number.isFinite(endSec) || endSec <= startSec) {
      showToast('Format waktu tidak valid atau Selesai ≤ Mulai', 'err');
      return;
    }
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Memotong video...';
    resultMsg.style.display = 'none';
    try {
      const res = await window.deskorb.cutVideo({
        inputPath: vcPath,
        startSec,
        endSec,
        fadeInSec: Number(fadeInSlider.value) || 0,
        fadeOutSec: Number(fadeOutSlider.value) || 0,
        precise: preciseChk.checked,
        outputDir: vcDest
      });
      resultMsg.textContent = `✓ Tersimpan: ${getBaseName(res.outPath)}`;
      resultMsg.style.display = 'block';
      showToast('✂ Video berhasil dipotong!');
      window.deskorb.showInFolder(res.outPath);
    } catch (err) {
      showToast(`Gagal potong: ${err.message}`, 'err');
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = '✂ Potong Video';
    }
  });
})();

// Version Badge & GitHub Release Update Checker
(function initVersionAndUpdate() {
  const badge = document.getElementById('appVersionBadge');
  const btn = document.getElementById('checkUpdateBtn');
  if (!badge || !btn) return;

  window.deskorb.getAppVersion().then((v) => {
    if (v) badge.textContent = `v${v}`;
  }).catch(() => {});

  let latestUrl = null;
  btn.addEventListener('click', async () => {
    if (latestUrl) {
      window.deskorb.openUrlInBrowser(latestUrl, '');
      return;
    }
    btn.disabled = true;
    btn.textContent = '⏳ Checking...';
    try {
      const res = await window.deskorb.checkUpdate();
      if (!res?.ok) {
        showToast(`Gagal cek update: ${res?.error || 'Offline'}`, 'err');
        btn.textContent = '↻ Check Update';
      } else if (res.hasUpdate) {
        latestUrl = res.url;
        btn.classList.add('has-update');
        btn.textContent = `⬇ Update v${res.latest}`;
        showToast(`🎉 Update tersedia: DeskOrb v${res.latest}! Klik tombol untuk download`);
      } else {
        btn.textContent = '✓ Up to date';
        showToast(`✓ DeskOrb v${res.current} sudah versi terbaru!`);
        setTimeout(() => { if (!latestUrl) btn.textContent = '↻ Check Update'; }, 3500);
      }
    } catch {
      btn.textContent = '↻ Check Update';
    } finally {
      btn.disabled = false;
    }
  });
})();

// Init
loadDesktop();
refreshWeatherAndPrayer();
setInterval(tickPrayerCountdown, 1000);
setInterval(() => refreshWeatherAndPrayer(savedLoc), 20 * 60 * 1000);
