const path = require('path');
const fs = require('fs');

let _removeBackground = null;
let _sharp = null;

function getDeps() {
  if (!_sharp) _sharp = require('sharp');
  if (!_removeBackground) {
    const mod = require('@imgly/background-removal-node');
    _removeBackground = mod.removeBackground || mod.default;
  }
  return { removeBackground: _removeBackground, sharp: _sharp };
}

/**
 * Remove image background locally using ONNX neural segmentation.
 * Zero API keys, zero cloud uploads, 100% offline after first model cache.
 */
async function removeBgFromFile(inputPath, options = {}) {
  const { removeBackground, sharp } = getDeps();
  const { model = 'medium', onProgress = () => {} } = options;

  if (!inputPath || !fs.existsSync(inputPath)) {
    throw new Error('File gambar tidak ditemukan.');
  }

  onProgress(5, 'Menyiapkan gambar...');

  // Pre-convert input to clean PNG buffer so AVIF/WEBP/EXIF rotation all work flawlessly
  const normalizedBuf = await sharp(inputPath)
    .rotate()
    .toFormat('png')
    .toBuffer();
  const inputBlob = new Blob([normalizedBuf], { type: 'image/png' });

  onProgress(12, 'Memuat model AI lokal...');

  const resultBlob = await removeBackground(inputBlob, {
    model: model === 'small' ? 'small' : 'medium',
    output: { format: 'image/png', quality: 1 },
    progress: (key, current, total) => {
      if (total > 0) {
        const ratio = Math.min(1, current / total);
        if (String(key).includes('fetch')) {
          onProgress(Math.round(12 + ratio * 48), `Mengunduh model AI (${Math.round(ratio * 100)}%)...`);
        } else {
          onProgress(Math.round(60 + ratio * 35), `Menghapus background (${Math.round(ratio * 100)}%)...`);
        }
      }
    }
  });

  const outBuf = Buffer.from(await resultBlob.arrayBuffer());
  onProgress(100, 'Selesai!');

  return {
    dataUrl: `data:image/png;base64,${outBuf.toString('base64')}`,
    sizeBytes: outBuf.length
  };
}

/**
 * Save cutout PNG (optionally composited onto a solid color or custom background image).
 */
async function saveBgRemovedImage({ resultBase64, originalPath, outputDir = null, bgColor = 'transparent', bgImagePath = null, featherPx = 0 }) {
  const { sharp } = getDeps();
  if (!resultBase64) throw new Error('Belum ada hasil untuk disimpan.');

  const base64Clean = String(resultBase64).replace(/^data:image\/[a-z+]+;base64,/, '');
  let fgBuf = Buffer.from(base64Clean, 'base64');

  const feather = Math.max(0, Math.min(6, Number(featherPx) || 0));
  if (feather > 0) {
    // Gentle alpha channel edge softening
    const meta = await sharp(fgBuf).metadata();
    const { data, info } = await sharp(fgBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alphaBuf = Buffer.alloc(info.width * info.height);
    for (let i = 0; i < alphaBuf.length; i++) alphaBuf[i] = data[i * 4 + 3];
    const softAlpha = await sharp(alphaBuf, { raw: { width: info.width, height: info.height, channels: 1 } })
      .blur(Math.max(0.35, feather * 0.65))
      .raw()
      .toBuffer();
    const out = Buffer.from(data);
    for (let i = 0; i < alphaBuf.length; i++) out[i * 4 + 3] = softAlpha[i];
    fgBuf = await sharp(out, { raw: { width: meta.width, height: meta.height, channels: 4 } }).png().toBuffer();
  }

  let finalBuf = fgBuf;
  const hasBgImage = bgImagePath && fs.existsSync(bgImagePath);
  const isSolid = !hasBgImage && bgColor && bgColor !== 'transparent';
  if (hasBgImage) {
    const meta = await sharp(fgBuf).metadata();
    const bgBuf = await sharp(bgImagePath)
      .rotate()
      .resize(meta.width, meta.height, { fit: 'cover', position: 'center' })
      .png()
      .toBuffer();
    finalBuf = await sharp(bgBuf)
      .composite([{ input: fgBuf, blend: 'over' }])
      .png()
      .toBuffer();
  } else if (isSolid) {
    const meta = await sharp(fgBuf).metadata();
    finalBuf = await sharp({
      create: {
        width: meta.width,
        height: meta.height,
        channels: 4,
        background: bgColor
      }
    })
      .composite([{ input: fgBuf, blend: 'over' }])
      .png()
      .toBuffer();
  }

  const dir = outputDir || (originalPath ? path.dirname(originalPath) : require('os').homedir());
  const baseName = originalPath
    ? path.basename(originalPath, path.extname(originalPath))
    : `image-${Date.now()}`;
  const suffix = (hasBgImage || isSolid) ? '-bg' : '-nobg';
  let outPath = path.join(dir, `${baseName}${suffix}.png`);
  let counter = 1;
  while (fs.existsSync(outPath)) {
    outPath = path.join(dir, `${baseName}${suffix}-${counter}.png`);
    counter++;
  }

  fs.writeFileSync(outPath, finalBuf);
  return { outPath, sizeBytes: finalBuf.length };
}

module.exports = {
  removeBgFromFile,
  saveBgRemovedImage
};
