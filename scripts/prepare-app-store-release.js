import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const appStoreDir = path.resolve('public/app-store');
const expoAssetsDir = path.resolve('expo-mobile-app/assets');

if (!fs.existsSync(appStoreDir)) {
  fs.mkdirSync(appStoreDir, { recursive: true });
}
if (!fs.existsSync(expoAssetsDir)) {
  fs.mkdirSync(expoAssetsDir, { recursive: true });
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * Generates an opaque (RGB color type 2 — zero alpha channel!) 1024x1024 PNG
 * strictly conforming to Apple App Store Connect requirements.
 */
function generateOpaqueIosIconPng(size = 1024) {
  const rowSize = size * 3; // RGB 24-bit (no alpha channel)
  const rawData = Buffer.alloc(size * (rowSize + 1));
  const half = size / 2;

  let offset = 0;
  for (let y = 0; y < size; y++) {
    rawData[offset++] = 0; // filter None
    const ny = y / size;

    for (let x = 0; x < size; x++) {
      const nx = x / size;

      // Deep slate background (#020617 -> #0f172a)
      let r = 2 + Math.round(ny * 13);
      let g = 6 + Math.round(ny * 17);
      let b = 23 + Math.round(ny * 28);

      // Subtle indigo/cyan radial glow
      const distCenter = Math.hypot(x - half, y - half) / size;
      if (distCenter < 0.56) {
        const glow = Math.pow(1 - distCenter / 0.56, 2);
        r = Math.min(255, Math.round(r + 65 * glow * (1 - nx * 0.4)));
        g = Math.min(255, Math.round(g + 120 * glow * (0.4 + nx * 0.6)));
        b = Math.min(255, Math.round(b + 215 * glow));
      }

      // Inner rounded badge (centered gradient square with soft border)
      const pad = size * 0.16;
      const boxLeft = pad;
      const boxRight = size - pad;
      const cornerR = size * 0.17;
      const qx = Math.max(boxLeft + cornerR - x, 0, x - (boxRight - cornerR));
      const qy = Math.max(boxLeft + cornerR - y, 0, y - (boxRight - cornerR));
      const sdfBox = Math.hypot(qx, qy) - cornerR;

      if (sdfBox <= 0) {
        const grad = (nx + ny) * 0.5;
        r = Math.round(79 * (1 - grad) + 6 * grad);
        g = Math.round(70 * (1 - grad) + 182 * grad);
        b = Math.round(229 * (1 - grad) + 212 * grad);

        // Soft outer highlight border (4px)
        if (sdfBox > -size * 0.008) {
          r = Math.min(255, r + 55);
          g = Math.min(255, g + 55);
          b = Math.min(255, b + 55);
        }
      }

      // Crisp "</>" code symbol inside the badge
      const strokeRadius = size * 0.032;
      const dLeftTop = distanceToSegment(x, y, size * 0.38, size * 0.36, size * 0.27, size * 0.50);
      const dLeftBot = distanceToSegment(x, y, size * 0.27, size * 0.50, size * 0.38, size * 0.64);
      const dRightTop = distanceToSegment(x, y, size * 0.62, size * 0.36, size * 0.73, size * 0.50);
      const dRightBot = distanceToSegment(x, y, size * 0.73, size * 0.50, size * 0.62, size * 0.64);
      const dSlash = distanceToSegment(x, y, size * 0.55, size * 0.32, size * 0.45, size * 0.68);

      const minD = Math.min(dLeftTop, dLeftBot, dRightTop, dRightBot, dSlash);
      if (minD < strokeRadius + 1.5) {
        const aa = Math.max(0, Math.min(1, strokeRadius + 1.2 - minD));
        r = Math.round(r * (1 - aa) + 255 * aa);
        g = Math.round(g * (1 - aa) + 255 * aa);
        b = Math.round(b * (1 - aa) + 255 * aa);
      }

      rawData[offset++] = r;
      rawData[offset++] = g;
      rawData[offset++] = b;
    }
  }

  const deflated = zlib.deflateSync(rawData, { level: 6 });
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type 2: RGB (opaque, NO alpha channel - App Store compliant)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdr),
    createChunk('IDAT', deflated),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

const iosIconBuffer = generateOpaqueIosIconPng(1024);
fs.writeFileSync(path.join(appStoreDir, 'app-store-icon-1024x1024.png'), iosIconBuffer);
fs.writeFileSync(path.join(expoAssetsDir, 'ios-icon-1024x1024.png'), iosIconBuffer);

console.log(`Generated opaque 1024x1024 iOS App Store icon (${iosIconBuffer.length} bytes)`);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Decodes an 8-bit RGB (colorType 2) or RGBA (colorType 6) PNG buffer into raw RGB bytes.
 */
function decodePngToRgb(pngBuffer) {
  let offset = 8; // skip 8-byte PNG signature
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 2;
  const idatChunks = [];

  while (offset < pngBuffer.length) {
    const length = pngBuffer.readUInt32BE(offset);
    const type = pngBuffer.toString('ascii', offset + 4, offset + 8);
    const data = pngBuffer.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const inflated = zlib.inflateSync(Buffer.concat(idatChunks));
  const Recon = new Uint8Array(height * stride);

  let inOffset = 0;
  for (let y = 0; y < height; y++) {
    const filterType = inflated[inOffset++];
    const rowStart = y * stride;
    const prevRowStart = (y - 1) * stride;

    for (let i = 0; i < stride; i++) {
      const filtX = inflated[inOffset++];
      const a = i >= bpp ? Recon[rowStart + i - bpp] : 0;
      const b = y > 0 ? Recon[prevRowStart + i] : 0;
      const c = y > 0 && i >= bpp ? Recon[prevRowStart + i - bpp] : 0;

      let reconX = filtX;
      if (filterType === 1) {
        reconX = (filtX + a) & 0xff;
      } else if (filterType === 2) {
        reconX = (filtX + b) & 0xff;
      } else if (filterType === 3) {
        reconX = (filtX + ((a + b) >>> 1)) & 0xff;
      } else if (filterType === 4) {
        reconX = (filtX + paethPredictor(a, b, c)) & 0xff;
      }
      Recon[rowStart + i] = reconX;
    }
  }

  if (bpp === 3) {
    return { width, height, rgb: Recon };
  }

  // Convert RGBA -> opaque RGB over #020617
  const rgb = new Uint8Array(width * height * 3);
  for (let p = 0; p < width * height; p++) {
    const r = Recon[p * 4];
    const g = Recon[p * 4 + 1];
    const b = Recon[p * 4 + 2];
    const a = Recon[p * 4 + 3] / 255;
    rgb[p * 3] = Math.round(r * a + 2 * (1 - a));
    rgb[p * 3 + 1] = Math.round(g * a + 6 * (1 - a));
    rgb[p * 3 + 2] = Math.round(b * a + 23 * (1 - a));
  }
  return { width, height, rgb };
}

/**
 * Bilinearly resizes an RGB image and encodes an opaque RGB (colorType 2) PNG buffer.
 */
function resizeRgbToOpaquePng(src, targetWidth, targetHeight) {
  const { width: srcW, height: srcH, rgb: srcRgb } = src;
  const rowSize = targetWidth * 3;
  const rawData = Buffer.alloc(targetHeight * (rowSize + 1));

  let outOffset = 0;
  for (let y = 0; y < targetHeight; y++) {
    rawData[outOffset++] = 0; // filter None
    const gy = ((y + 0.5) * srcH) / targetHeight - 0.5;
    const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(gy)));
    const y1 = Math.max(0, Math.min(srcH - 1, y0 + 1));
    const wy = gy - Math.floor(gy);

    for (let x = 0; x < targetWidth; x++) {
      const gx = ((x + 0.5) * srcW) / targetWidth - 0.5;
      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(gx)));
      const x1 = Math.max(0, Math.min(srcW - 1, x0 + 1));
      const wx = gx - Math.floor(gx);

      const idx00 = (y0 * srcW + x0) * 3;
      const idx10 = (y0 * srcW + x1) * 3;
      const idx01 = (y1 * srcW + x0) * 3;
      const idx11 = (y1 * srcW + x1) * 3;

      for (let c = 0; c < 3; c++) {
        const top = srcRgb[idx00 + c] * (1 - wx) + srcRgb[idx10 + c] * wx;
        const bot = srcRgb[idx01 + c] * (1 - wx) + srcRgb[idx11 + c] * wx;
        rawData[outOffset++] = Math.round(top * (1 - wy) + bot * wy);
      }
    }
  }

  const deflated = zlib.deflateSync(rawData, { level: 6 });
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(targetWidth, 0);
  ihdr.writeUInt32BE(targetHeight, 4);
  ihdr[8] = 8; // bit depth 8
  ihdr[9] = 2; // color type 2: opaque RGB (NO alpha channel)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdr),
    createChunk('IDAT', deflated),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

const sourceSlugs = ['1-landing', '2-map', '3-lesson', '4-guides'];
const targetSpecs = [
  { prefix: 'iphone-61', width: 1179, height: 2556, label: 'iPhone 6.1" Dynamic Island (medium display)' },
  { prefix: 'iphone-63', width: 1206, height: 2622, label: 'iPhone 6.3" Dynamic Island (medium display)' },
];

for (const slug of sourceSlugs) {
  const srcPath = path.join(appStoreDir, `iphone-67-${slug}.png`);
  if (!fs.existsSync(srcPath)) continue;
  const decoded = decodePngToRgb(fs.readFileSync(srcPath));

  for (const spec of targetSpecs) {
    const outName = `${spec.prefix}-${slug}.png`;
    const outPath = path.join(appStoreDir, outName);
    const pngBuf = resizeRgbToOpaquePng(decoded, spec.width, spec.height);
    fs.writeFileSync(outPath, pngBuf);
    console.log(`Generated ${outName} (${spec.width}x${spec.height} RGB, ${pngBuf.length} bytes)`);
  }
}

