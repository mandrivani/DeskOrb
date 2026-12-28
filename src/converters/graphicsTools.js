const path = require('path');
const fs = require('fs');

let _sharp = null;
let _qr = null;
function getSharp() {
  if (!_sharp) _sharp = require('sharp');
  return _sharp;
}
function getQr() {
  if (!_qr) _qr = require('qrcode');
  return _qr;
}

function uniqueOutPath(dir, base, suffix, ext) {
  let out = path.join(dir, `${base}${suffix}${ext}`);
  let i = 1;
  while (fs.existsSync(out)) {
    out = path.join(dir, `${base}${suffix}-${i}${ext}`);
    i++;
  }
  return out;
}

/**
 * Batch Image Compressor using sharp (JPG / PNG / WEBP).
 */
async function compressImages({ filePaths, quality = 72, format = 'keep', outputDir = null }) {
  const sharp = getSharp();
  const q = Math.max(10, Math.min(95, Number(quality) || 72));
  const results = [];

  for (const fp of filePaths || []) {
    if (!fp || !fs.existsSync(fp)) continue;
    const origSize = fs.statSync(fp).size;
    const origExt = path.extname(fp).toLowerCase();
    const targetFmt = format === 'keep'
      ? (origExt === '.png' ? 'png' : origExt === '.webp' ? 'webp' : 'jpeg')
      : format;
    const outExt = targetFmt === 'jpeg' ? '.jpg' : `.${targetFmt}`;
    const destDir = outputDir || path.dirname(fp);
    const base = path.basename(fp, origExt);
    const outPath = uniqueOutPath(destDir, base, '-compressed', outExt);

    let pipe = sharp(fp).rotate();
    if (targetFmt === 'jpeg') pipe = pipe.jpeg({ quality: q, mozjpeg: true });
    else if (targetFmt === 'webp') pipe = pipe.webp({ quality: q });
    else if (targetFmt === 'png') pipe = pipe.png({ compressionLevel: 9, palette: q < 80, quality: q });

    await pipe.toFile(outPath);
    const newSize = fs.statSync(outPath).size;
    const savedPct = origSize > 0 ? Math.round(((origSize - newSize) / origSize) * 100) : 0;
    results.push({ inputPath: fp, outPath, origSize, newSize, savedPct });
  }
  return results;
}

/**
 * Batch Image Resize & Crop using sharp.
 */
async function resizeImages({ filePaths, width, height, fit = 'cover', format = 'keep', outputDir = null }) {
  const sharp = getSharp();
  const w = Math.max(16, Math.min(8000, Number(width) || 1080));
  const h = Math.max(16, Math.min(8000, Number(height) || 1080));
  const results = [];

  for (const fp of filePaths || []) {
    if (!fp || !fs.existsSync(fp)) continue;
    const origExt = path.extname(fp).toLowerCase();
    const targetFmt = format === 'keep'
      ? (origExt === '.png' ? 'png' : origExt === '.webp' ? 'webp' : 'jpeg')
      : format;
    const outExt = targetFmt === 'jpeg' ? '.jpg' : `.${targetFmt}`;
    const destDir = outputDir || path.dirname(fp);
    const base = path.basename(fp, origExt);
    const outPath = uniqueOutPath(destDir, base, `-${w}x${h}`, outExt);

    let pipe = sharp(fp)
      .rotate()
      .resize(w, h, { fit: ['cover', 'contain', 'fill', 'inside'].includes(fit) ? fit : 'cover', position: 'center', background: { r: 255, g: 255, b: 255, alpha: 1 } });

    if (targetFmt === 'jpeg') pipe = pipe.jpeg({ quality: 92 });
    else if (targetFmt === 'webp') pipe = pipe.webp({ quality: 90 });
    else if (targetFmt === 'png') pipe = pipe.png();

    await pipe.toFile(outPath);
    results.push({ inputPath: fp, outPath, width: w, height: h });
  }
  return results;
}

/**
 * Generate crisp QR Code PNG data URL.
 */
async function generateQrDataUrl({ text, darkColor = '#0f172a', lightColor = '#ffffff', size = 512, margin = 2 }) {
  const QRCode = getQr();
  const clean = String(text || '').trim();
  if (!clean) throw new Error('Isi teks atau URL terlebih dahulu.');
  const dataUrl = await QRCode.toDataURL(clean, {
    width: Math.max(128, Math.min(2048, Number(size) || 512)),
    margin: Math.max(0, Math.min(8, Number(margin) || 2)),
    errorCorrectionLevel: 'H',
    color: {
      dark: darkColor || '#0f172a',
      light: lightColor || '#ffffff'
    }
  });
  return { dataUrl };
}

async function saveQrPng({ dataUrl, outputDir = null, fileName = 'deskorb-qr' }) {
  if (!dataUrl) throw new Error('Belum ada QR Code untuk disimpan.');
  const buf = Buffer.from(String(dataUrl).replace(/^data:image\/png;base64,/, ''), 'base64');
  const dir = outputDir || require('os').homedir();
  const safeBase = String(fileName || 'deskorb-qr').replace(/[^a-z0-9-_]/gi, '_') || 'deskorb-qr';
  const outPath = uniqueOutPath(dir, safeBase, '', '.png');
  fs.writeFileSync(outPath, buf);
  return { outPath };
}

module.exports = {
  compressImages,
  resizeImages,
  generateQrDataUrl,
  saveQrPng
};
