const path = require('path');
const fs = require('fs/promises');
const sharp = require('sharp');

const SUPPORTED_INPUT_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tiff', '.tif', '.avif', '.svg', '.heif', '.heic'
]);

const TARGET_FORMATS = ['png', 'jpg', 'webp', 'ico', 'avif', 'gif'];

function isSupportedImage(filePath) {
  return SUPPORTED_INPUT_EXTS.has(path.extname(filePath).toLowerCase());
}

/**
 * Wrap one or more PNG buffers into a valid Windows .ico binary buffer.
 * Windows Vista+ natively supports PNG-encoded icons inside ICO containers.
 */
function buildIcoFromPngs(pngEntries) {
  const count = pngEntries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 = icon
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  const dataChunks = [];

  for (const { size, buffer } of pngEntries) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 = 256)
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height (0 = 256)
    entry.writeUInt8(0, 2); // palette colors
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);

    dirEntries.push(entry);
    dataChunks.push(buffer);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...dataChunks]);
}

async function getUniqueOutputPath(dir, baseName, ext) {
  let candidate = path.join(dir, `${baseName}.${ext}`);
  let counter = 1;
  while (true) {
    try {
      await fs.access(candidate);
      candidate = path.join(dir, `${baseName}_${counter}.${ext}`);
      counter++;
    } catch {
      return candidate;
    }
  }
}

async function convertSingleImage(inputPath, targetFormat, outputDir = null) {
  const fmt = targetFormat.toLowerCase();
  if (!TARGET_FORMATS.includes(fmt)) {
    throw new Error(`Format tidak didukung: ${targetFormat}`);
  }

  const parsed = path.parse(inputPath);
  const destDir = outputDir || parsed.dir;
  await fs.mkdir(destDir, { recursive: true });

  const outExt = fmt === 'jpeg' ? 'jpg' : fmt;
  const outputPath = await getUniqueOutputPath(destDir, parsed.name, outExt);

  if (fmt === 'ico') {
    const sizes = [16, 32, 48, 64, 128, 256];
    const pngEntries = [];
    for (const size of sizes) {
      const buffer = await sharp(inputPath)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png()
        .toBuffer();
      pngEntries.push({ size, buffer });
    }
    const icoBuffer = buildIcoFromPngs(pngEntries);
    await fs.writeFile(outputPath, icoBuffer);
    return { inputPath, outputPath, format: fmt };
  }

  let pipeline = sharp(inputPath);
  switch (fmt) {
    case 'png':
      pipeline = pipeline.png({ compressionLevel: 8 });
      break;
    case 'jpg':
      pipeline = pipeline
        .flatten({ background: { r: 255, g: 255, b: 255 } })
        .jpeg({ quality: 92, mozjpeg: true });
      break;
    case 'webp':
      pipeline = pipeline.webp({ quality: 88 });
      break;
    case 'avif':
      pipeline = pipeline.avif({ quality: 65 });
      break;
    case 'gif':
      pipeline = pipeline.gif();
      break;
    default:
      throw new Error(`Format tidak didukung: ${targetFormat}`);
  }

  await pipeline.toFile(outputPath);
  return { inputPath, outputPath, format: fmt };
}

async function convertImages(inputPaths, targetFormat, outputDir = null) {
  const results = [];
  const errors = [];

  for (const filePath of inputPaths) {
    try {
      const res = await convertSingleImage(filePath, targetFormat, outputDir);
      results.push(res);
    } catch (err) {
      errors.push({ inputPath: filePath, error: err.message });
    }
  }

  return { results, errors };
}

module.exports = {
  SUPPORTED_INPUT_EXTS,
  TARGET_FORMATS,
  isSupportedImage,
  convertSingleImage,
  convertImages
};
