const path = require('path');
const fs = require('fs/promises');
const { PDFDocument } = require('pdf-lib');
const { PDFParse } = require('pdf-parse');
const { Document, Packer, Paragraph, TextRun, PageBreak } = require('docx');
const XLSX = require('xlsx');
const mammoth = require('mammoth');
const { marked } = require('marked');
const sharp = require('sharp');
const { BrowserWindow } = require('electron');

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

function wrapHtmlDocument(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { margin: 18mm; }
    body {
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #1f2937;
      max-width: 100%;
    }
    h1, h2, h3, h4 { color: #111827; margin-top: 1.2em; margin-bottom: 0.4em; }
    h1 { font-size: 20pt; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; }
    h2 { font-size: 15pt; }
    p { margin: 0.55em 0; }
    pre {
      background: #f3f4f6;
      border-radius: 6px;
      padding: 10px 12px;
      overflow-x: auto;
      font-family: "Cascadia Code", Consolas, monospace;
      font-size: 9.5pt;
      white-space: pre-wrap;
    }
    code {
      background: #f3f4f6;
      padding: 1px 4px;
      border-radius: 4px;
      font-family: "Cascadia Code", Consolas, monospace;
      font-size: 9.5pt;
    }
    pre code { background: none; padding: 0; }
    table { border-collapse: collapse; width: 100%; margin: 12px 0; }
    th, td { border: 1px solid #d1d5db; padding: 6px 10px; text-align: left; }
    th { background: #f3f4f6; }
    blockquote {
      border-left: 3px solid #60a5fa;
      margin: 10px 0;
      padding: 4px 12px;
      color: #4b5563;
      background: #f9fafb;
    }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function renderHtmlToPdf(htmlContent, outputPath) {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      sandbox: true,
      javascript: false
    }
  });

  try {
    const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
    await win.loadURL(dataUrl);
    const pdfBuffer = await win.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 }
    });
    await fs.writeFile(outputPath, pdfBuffer);
    return outputPath;
  } finally {
    win.destroy();
  }
}

async function imagesToPdf(imagePaths, outputDir = null) {
  if (!imagePaths || imagePaths.length === 0) {
    throw new Error('Tidak ada file gambar yang dipilih.');
  }

  const pdfDoc = await PDFDocument.create();
  for (const imgPath of imagePaths) {
    const ext = path.extname(imgPath).toLowerCase();
    let img;
    if (ext === '.jpg' || ext === '.jpeg') {
      const bytes = await fs.readFile(imgPath);
      img = await pdfDoc.embedJpg(bytes);
    } else if (ext === '.png') {
      const bytes = await fs.readFile(imgPath);
      img = await pdfDoc.embedPng(bytes);
    } else {
      // Convert webp/gif/bmp/tiff/avif/svg to PNG in memory for clean embedding
      const pngBytes = await sharp(imgPath).png().toBuffer();
      img = await pdfDoc.embedPng(pngBytes);
    }

    const { width, height } = img.scale(1);
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(img, { x: 0, y: 0, width, height });
  }

  const firstParsed = path.parse(imagePaths[0]);
  const destDir = outputDir || firstParsed.dir;
  await fs.mkdir(destDir, { recursive: true });
  const baseName = imagePaths.length > 1 ? `${firstParsed.name}_merged` : firstParsed.name;
  const outputPath = await getUniqueOutputPath(destDir, baseName, 'pdf');

  const pdfBytes = await pdfDoc.save();
  await fs.writeFile(outputPath, pdfBytes);
  return { outputPath, pageCount: pdfDoc.getPageCount() };
}

async function mergePdfs(pdfPaths, outputDir = null) {
  if (!pdfPaths || pdfPaths.length < 2) {
    throw new Error('Pilih minimal 2 file PDF untuk digabungkan.');
  }

  const mergedPdf = await PDFDocument.create();
  for (const p of pdfPaths) {
    const bytes = await fs.readFile(p);
    const src = await PDFDocument.load(bytes);
    const copiedPages = await mergedPdf.copyPages(src, src.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const firstParsed = path.parse(pdfPaths[0]);
  const destDir = outputDir || firstParsed.dir;
  await fs.mkdir(destDir, { recursive: true });
  const outputPath = await getUniqueOutputPath(destDir, `${firstParsed.name}_merged`, 'pdf');

  const mergedBytes = await mergedPdf.save();
  await fs.writeFile(outputPath, mergedBytes);
  return { outputPath, pageCount: mergedPdf.getPageCount() };
}

async function splitPdf(pdfPath, outputDir = null) {
  const bytes = await fs.readFile(pdfPath);
  const src = await PDFDocument.load(bytes);
  const totalPages = src.getPageCount();
  const parsed = path.parse(pdfPath);
  const destDir = outputDir || path.join(parsed.dir, `${parsed.name}_pages`);
  await fs.mkdir(destDir, { recursive: true });

  const outputs = [];
  for (let i = 0; i < totalPages; i++) {
    const outDoc = await PDFDocument.create();
    const [copied] = await outDoc.copyPages(src, [i]);
    outDoc.addPage(copied);
    const outPath = path.join(destDir, `${parsed.name}_p${i + 1}.pdf`);
    await fs.writeFile(outPath, await outDoc.save());
    outputs.push(outPath);
  }
  return { outputDir: destDir, files: outputs, pageCount: totalPages };
}

async function convertDocument(inputPath, targetFormat, outputDir = null) {
  const parsed = path.parse(inputPath);
  const ext = parsed.ext.toLowerCase();
  const fmt = targetFormat.toLowerCase();
  const destDir = outputDir || parsed.dir;
  await fs.mkdir(destDir, { recursive: true });

  if (ext === '.docx') {
    if (fmt === 'txt') {
      const result = await mammoth.extractRawText({ path: inputPath });
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'txt');
      await fs.writeFile(outputPath, result.value, 'utf-8');
      return { outputPath };
    }
    if (fmt === 'html') {
      const result = await mammoth.convertToHtml({ path: inputPath });
      const html = wrapHtmlDocument(parsed.name, result.value);
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'html');
      await fs.writeFile(outputPath, html, 'utf-8');
      return { outputPath };
    }
    if (fmt === 'pdf') {
      const result = await mammoth.convertToHtml({ path: inputPath });
      const html = wrapHtmlDocument(parsed.name, result.value);
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'pdf');
      await renderHtmlToPdf(html, outputPath);
      return { outputPath };
    }
  }

  if (ext === '.md' || ext === '.markdown') {
    const raw = await fs.readFile(inputPath, 'utf-8');
    const bodyHtml = marked.parse(raw);
    if (fmt === 'html') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'html');
      await fs.writeFile(outputPath, wrapHtmlDocument(parsed.name, bodyHtml), 'utf-8');
      return { outputPath };
    }
    if (fmt === 'pdf') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'pdf');
      await renderHtmlToPdf(wrapHtmlDocument(parsed.name, bodyHtml), outputPath);
      return { outputPath };
    }
    if (fmt === 'txt') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'txt');
      await fs.writeFile(outputPath, raw, 'utf-8');
      return { outputPath };
    }
  }

  if (ext === '.txt' || ext === '.log' || ext === '.csv' || ext === '.json') {
    const raw = await fs.readFile(inputPath, 'utf-8');
    const bodyHtml = `<pre>${escapeHtml(raw)}</pre>`;
    if (fmt === 'pdf') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'pdf');
      await renderHtmlToPdf(wrapHtmlDocument(parsed.name, bodyHtml), outputPath);
      return { outputPath };
    }
    if (fmt === 'html') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'html');
      await fs.writeFile(outputPath, wrapHtmlDocument(parsed.name, bodyHtml), 'utf-8');
      return { outputPath };
    }
  }

  if (ext === '.html' || ext === '.htm') {
    const raw = await fs.readFile(inputPath, 'utf-8');
    if (fmt === 'pdf') {
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'pdf');
      await renderHtmlToPdf(raw, outputPath);
      return { outputPath };
    }
    if (fmt === 'txt') {
      const stripped = raw
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'txt');
      await fs.writeFile(outputPath, stripped, 'utf-8');
      return { outputPath };
    }
  }

  throw new Error(`Konversi ${ext} → ${fmt.toUpperCase()} belum didukung.`);
}

async function extractPdfPages(pdfPath) {
  const bytes = await fs.readFile(pdfPath);
  const parser = new PDFParse({ data: bytes });
  try {
    const result = await parser.getText();
    if (Array.isArray(result.pages) && result.pages.length > 0) {
      return result.pages.map((p) => (p.text || '').trim());
    }
    const fallback = (result.text || '').trim();
    return fallback ? [fallback] : [];
  } finally {
    await parser.destroy().catch(() => {});
  }
}

async function pdfToDocx(pdfPath, outputDir = null) {
  const pages = await extractPdfPages(pdfPath);
  const hasText = pages.some((t) => t.trim().length > 0);
  if (!hasText) {
    throw new Error('PDF ini tidak memiliki teks yang bisa diekstrak (kemungkinan hasil scan/gambar).');
  }

  const children = [];
  pages.forEach((pageText, pageIdx) => {
    if (pageIdx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const lines = pageText.split(/\r?\n/);
    for (const line of lines) {
      const cleaned = line.trimEnd();
      if (cleaned.trim() === '') {
        children.push(new Paragraph({ text: '' }));
      } else {
        children.push(
          new Paragraph({
            spacing: { after: 100, line: 276 },
            children: [
              new TextRun({
                text: cleaned,
                font: 'Calibri',
                size: 22 // 11pt
              })
            ]
          })
        );
      }
    }
  });

  const doc = new Document({
    sections: [{ properties: {}, children }]
  });

  const parsed = path.parse(pdfPath);
  const destDir = outputDir || parsed.dir;
  await fs.mkdir(destDir, { recursive: true });
  const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'docx');

  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(outputPath, buffer);
  return { outputPath, pageCount: pages.length };
}

async function pdfToTxt(pdfPath, outputDir = null) {
  const pages = await extractPdfPages(pdfPath);
  const fullText = pages.join('\n\n--- Halaman Berikutnya ---\n\n').trim();
  if (!fullText) {
    throw new Error('PDF ini tidak memiliki teks yang bisa diekstrak.');
  }

  const parsed = path.parse(pdfPath);
  const destDir = outputDir || parsed.dir;
  await fs.mkdir(destDir, { recursive: true });
  const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'txt');

  await fs.writeFile(outputPath, fullText, 'utf-8');
  return { outputPath, pageCount: pages.length };
}

function splitLineIntoCells(line) {
  if (line.includes('\t')) {
    return line.split('\t').map((c) => c.trim());
  }
  if (/\s{2,}/.test(line)) {
    return line.split(/\s{2,}/).map((c) => c.trim());
  }
  return [line.trim()];
}

async function pdfToXlsx(pdfPath, outputDir = null) {
  const pages = await extractPdfPages(pdfPath);
  const hasText = pages.some((t) => t.trim().length > 0);
  if (!hasText) {
    throw new Error('PDF ini tidak memiliki teks/tabel yang bisa diekstrak (kemungkinan hasil scan/gambar).');
  }

  const wb = XLSX.utils.book_new();
  pages.forEach((pageText, pageIdx) => {
    const rows = pageText
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .map(splitLineIntoCells);

    const safeRows = rows.length > 0 ? rows : [['(Kosong)']];
    const ws = XLSX.utils.aoa_to_sheet(safeRows);

    // Auto-size columns reasonably
    const colWidths = [];
    for (const row of safeRows) {
      row.forEach((cell, cIdx) => {
        const len = String(cell || '').length;
        colWidths[cIdx] = Math.min(Math.max(colWidths[cIdx] || 10, len + 2), 60);
      });
    }
    ws['!cols'] = colWidths.map((wch) => ({ wch }));

    const sheetName = `Page ${pageIdx + 1}`.slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  const parsed = path.parse(pdfPath);
  const destDir = outputDir || parsed.dir;
  await fs.mkdir(destDir, { recursive: true });
  const outputPath = await getUniqueOutputPath(destDir, parsed.name, 'xlsx');

  const xlsxBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  await fs.writeFile(outputPath, xlsxBuffer);
  return { outputPath, pageCount: pages.length };
}

module.exports = {
  imagesToPdf,
  mergePdfs,
  splitPdf,
  pdfToDocx,
  pdfToTxt,
  pdfToXlsx,
  convertDocument
};
