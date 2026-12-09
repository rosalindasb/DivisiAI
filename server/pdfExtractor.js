/**
 * Ekstraktor Teks CV Ringan (Pure Node.js, tanpa dependensi eksternal)
 * Mendukung PDF (uncompressed & FlateDecode), DOCX (word/document.xml), TXT, dan HTML.
 * Gagal secara aman (mengembalikan string kosong) jika file terenkripsi atau berupa scan gambar.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function decodePdfLiteralString(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const next = raw[++i];
    if (next === undefined) break;
    if (next === 'n') out += '\n';
    else if (next === 'r') out += ' ';
    else if (next === 't') out += ' ';
    else if (next === 'b' || next === 'f') out += '';
    else if (next === '(' || next === ')' || next === '\\') out += next;
    else if (/[0-7]/.test(next)) {
      let oct = next;
      for (let k = 0; k < 2 && /[0-7]/.test(raw[i + 1] || ''); k++) {
        oct += raw[++i];
      }
      out += String.fromCharCode(parseInt(oct, 8));
    } else if (next === '\r' || next === '\n') {
      if (next === '\r' && raw[i + 1] === '\n') i++;
    } else {
      out += next;
    }
  }
  return out;
}

function decodePdfHexString(hex) {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '');
  if (!clean) return '';
  const padded = clean.length % 2 === 1 ? clean + '0' : clean;
  const buf = Buffer.from(padded, 'hex');
  // UTF-16BE BOM
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    let text = '';
    for (let i = 2; i + 1 < buf.length; i += 2) {
      const code = (buf[i] << 8) | buf[i + 1];
      if (code >= 32 || code === 10 || code === 13) {
        text += String.fromCharCode(code);
      }
    }
    return text;
  }
  return buf.toString('latin1');
}

function extractTextFromPdfStreamContent(content) {
  const chunks = [];
  // Ambil blok BT ... ET jika ada; jika tidak, proses keseluruhan stream
  const btEtBlocks = content.match(/BT[\s\S]*?ET/g) || [content];

  for (const block of btEtBlocks) {
    // Operator Tj: (text) Tj atau <hex> Tj
    const singleRegex = /(\((?:\\.|[^\\()])*\)|<[0-9a-fA-F\s]+>)\s*Tj/g;
    let m;
    while ((m = singleRegex.exec(block)) !== null) {
      const token = m[1];
      const decoded = token.startsWith('(')
        ? decodePdfLiteralString(token.slice(1, -1))
        : decodePdfHexString(token.slice(1, -1));
      if (decoded.trim()) chunks.push(decoded);
    }

    // Operator TJ: [(text) -120 (more)] TJ
    const arrayRegex = /\[((?:[^\[\]]|\((?:\\.|[^\\()])*\))*)\]\s*TJ/g;
    while ((m = arrayRegex.exec(block)) !== null) {
      const inner = m[1];
      const partRegex = /(\((?:\\.|[^\\()])*\)|<[0-9a-fA-F\s]+>)/g;
      let p;
      let line = '';
      while ((p = partRegex.exec(inner)) !== null) {
        const token = p[1];
        line += token.startsWith('(')
          ? decodePdfLiteralString(token.slice(1, -1))
          : decodePdfHexString(token.slice(1, -1));
      }
      if (line.trim()) chunks.push(line);
    }
  }

  return chunks.join(' ').replace(/\s+/g, ' ').trim();
}

function extractTextFromPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return '';
  const rawLatin1 = buffer.toString('latin1');
  if (!rawLatin1.includes('%PDF')) return '';

  const texts = [];
  const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  let match;

  while ((match = streamRegex.exec(rawLatin1)) !== null) {
    const dict = match[1];
    const bodyStr = match[2];
    let decodedStream = null;

    if (/\/FlateDecode/i.test(dict)) {
      const rawBytes = Buffer.from(bodyStr, 'latin1');
      try {
        decodedStream = zlib.inflateSync(rawBytes).toString('latin1');
      } catch {
        try {
          decodedStream = zlib.inflateRawSync(rawBytes).toString('latin1');
        } catch {
          decodedStream = null;
        }
      }
    } else if (!/\/Image|\/Subtype\s*\/Image/i.test(dict)) {
      decodedStream = bodyStr;
    }

    if (decodedStream) {
      const extracted = extractTextFromPdfStreamContent(decodedStream);
      if (extracted) texts.push(extracted);
    }
  }

  // Fallback jika stream tidak memakai format standar di atas
  if (texts.length === 0) {
    const direct = extractTextFromPdfStreamContent(rawLatin1);
    if (direct) texts.push(direct);
  }

  return texts.join('\n').replace(/\s+/g, ' ').trim();
}

function extractTextFromDocxBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 30) return '';
  // Cari local file headers ZIP (PK\x03\x04) untuk word/document.xml
  let offset = 0;
  while (offset + 30 < buffer.length) {
    const sig = buffer.readUInt32LE(offset);
    if (sig !== 0x04034b50) {
      offset++;
      continue;
    }
    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const fileNameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + fileNameLen + extraLen;
    const fileName = buffer.slice(nameStart, nameStart + fileNameLen).toString('utf8');

    if (fileName === 'word/document.xml' && compressedSize > 0 && dataStart + compressedSize <= buffer.length) {
      const payload = buffer.slice(dataStart, dataStart + compressedSize);
      try {
        const xml = compressionMethod === 8
          ? zlib.inflateRawSync(payload).toString('utf8')
          : payload.toString('utf8');
        return xml
          .replace(/<w:p[^>]*>/g, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\s+/g, ' ')
          .trim();
      } catch {
        return '';
      }
    }
    offset = dataStart + Math.max(1, compressedSize);
  }
  return '';
}

function extractTextFromBuffer(buffer, fileName = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return '';
  const lower = String(fileName || '').toLowerCase();

  try {
    if (lower.endsWith('.pdf') || buffer.slice(0, 5).toString('latin1') === '%PDF-') {
      return extractTextFromPdfBuffer(buffer);
    }
    if (lower.endsWith('.docx')) {
      return extractTextFromDocxBuffer(buffer);
    }
    if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      return buffer.toString('utf8')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
    if (lower.endsWith('.txt')) {
      return buffer.toString('utf8').replace(/\s+/g, ' ').trim();
    }
  } catch {
    return '';
  }

  return '';
}

function extractTextFromFilePath(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return '';
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > 15 * 1024 * 1024) return '';
    const buf = fs.readFileSync(filePath);
    return extractTextFromBuffer(buf, path.basename(filePath));
  } catch {
    return '';
  }
}

module.exports = {
  extractTextFromBuffer,
  extractTextFromFilePath,
  extractTextFromPdfBuffer
};
