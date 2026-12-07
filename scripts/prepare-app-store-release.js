import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';

const appStoreDir = path.resolve('public/app-store');
const expoAssetsDir = path.resolve('expo-mobile-app/assets');
const tmpDir = '/tmp/fsda-appstore-shots';

if (!fs.existsSync(appStoreDir)) {
  fs.mkdirSync(appStoreDir, { recursive: true });
}
if (!fs.existsSync(expoAssetsDir)) {
  fs.mkdirSync(expoAssetsDir, { recursive: true });
}
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });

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
  let offset = 8;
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

function pushBoxedText(args, opts) {
  const align = opts.align ?? 'Center';
  const offsetX = align === 'West' ? opts.padLeft ?? 0 : align === 'East' ? opts.padRight ?? 0 : 0;
  args.push(
    '(',
    '-size',
    `${opts.w}x${opts.h}`,
    'xc:none',
    '-gravity',
    align,
    '-font',
    opts.font,
    '-pointsize',
    String(opts.pointsize),
    '-fill',
    opts.color,
    '-stroke',
    'none',
    '-annotate',
    `+${offsetX}+0`,
    opts.text,
    ')',
    '-gravity',
    'NorthWest',
    '-geometry',
    `+${opts.x}+${opts.y}`,
    '-composite'
  );
}

function pushRoundRect(args, x1, y1, x2, y2, rx, fill, stroke = 'none', strokeWidth = 2) {
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    fill,
    '-stroke',
    stroke,
    '-strokewidth',
    String(strokeWidth),
    '-draw',
    `roundrectangle ${x1},${y1} ${x2},${y2} ${rx},${rx}`
  );
}

function addIphoneChrome(args, activeTabIdx, pillLabel, pillColor) {
  // iOS Status Bar (Y=22..72)
  pushBoxedText(args, {
    x: 64,
    y: 24,
    w: 160,
    h: 48,
    text: '09:41',
    font: 'DejaVu-Sans-Bold',
    pointsize: 28,
    color: '#f8fafc',
    align: 'West',
  });
  pushRoundRect(args, 485, 22, 805, 74, 26, '#000000', '#1e293b', 2);
  pushRoundRect(args, 735, 36, 759, 60, 12, '#0f172a', '#334155', 1);
  pushBoxedText(args, {
    x: 1000,
    y: 24,
    w: 226,
    h: 48,
    text: '5G  •  100%',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#cbd5e1',
    align: 'East',
  });

  // App Top Navigation Bar (X=44..1246, Y=92..192)
  pushRoundRect(args, 44, 92, 1246, 192, 26, 'rgba(15,23,42,0.95)', '#334155', 2);
  pushRoundRect(args, 68, 108, 136, 176, 18, '#4f46e5', '#818cf8', 2);
  pushBoxedText(args, {
    x: 68,
    y: 108,
    w: 68,
    h: 68,
    text: '</>',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 28,
    color: '#ffffff',
  });
  pushBoxedText(args, {
    x: 154,
    y: 104,
    w: 620,
    h: 42,
    text: 'FSDA.TECH  •  FULL STACK ACADEMY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 26,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 154,
    y: 144,
    w: 620,
    h: 34,
    text: 'Edycja Otwarta v3.2.3  •  Web, iOS & iPadOS',
    font: 'DejaVu-Sans',
    pointsize: 20,
    color: '#94a3b8',
    align: 'West',
  });

  // Top right status badge
  pushRoundRect(args, 836, 112, 1222, 172, 30, 'rgba(30,41,59,0.96)', pillColor, 2);
  pushBoxedText(args, {
    x: 836,
    y: 112,
    w: 386,
    h: 60,
    text: pillLabel,
    font: 'DejaVu-Sans-Bold',
    pointsize: 20,
    color: pillColor,
  });

  // Bottom iOS Navigation Tab Bar (X=44..1246, Y=2616..2744)
  pushRoundRect(args, 44, 2616, 1246, 2744, 28, 'rgba(15,23,42,0.97)', '#334155', 2);
  const tabs = [
    { label: 'Start & IDE', sub: '7 Symulatorów' },
    { label: 'Career 1.0', sub: 'Zlecenia IT' },
    { label: 'Lekcja 80%', sub: 'Roblox 43' },
    { label: '13 Poradników', sub: 'Baza SEO' },
  ];
  for (let i = 0; i < tabs.length; i++) {
    const tx = 60 + i * 294;
    const isAct = i === activeTabIdx;
    if (isAct) {
      pushRoundRect(args, tx, 2628, tx + 278, 2732, 20, 'rgba(79,70,229,0.28)', '#818cf8', 2);
    }
    pushBoxedText(args, {
      x: tx,
      y: 2636,
      w: 278,
      h: 44,
      text: tabs[i].label,
      font: 'DejaVu-Sans-Bold',
      pointsize: 24,
      color: isAct ? '#ffffff' : '#94a3b8',
    });
    pushBoxedText(args, {
      x: tx,
      y: 2680,
      w: 278,
      h: 38,
      text: tabs[i].sub,
      font: 'DejaVu-Sans',
      pointsize: 19,
      color: isAct ? '#38bdf8' : '#64748b',
    });
  }
  pushRoundRect(args, 455, 2762, 835, 2774, 6, '#64748b', 'none', 0);
}

function addHeroHeaderBanner(args, badge, title1, title2, accentColor, subText) {
  pushRoundRect(args, 44, 212, 1246, 488, 28, 'rgba(15,23,42,0.92)', accentColor, 2);
  // Generous 960px wide pill so the badge text always has comfortable margins
  pushRoundRect(args, 165, 232, 1125, 284, 26, 'rgba(2,6,23,0.92)', accentColor, 2);
  pushBoxedText(args, {
    x: 165,
    y: 232,
    w: 960,
    h: 52,
    text: badge,
    font: 'DejaVu-Sans-Bold',
    pointsize: 20,
    color: accentColor,
  });
  pushBoxedText(args, {
    x: 64,
    y: 294,
    w: 1162,
    h: 64,
    text: title1,
    font: 'DejaVu-Sans-Bold',
    pointsize: 46,
    color: '#ffffff',
  });
  pushBoxedText(args, {
    x: 64,
    y: 356,
    w: 1162,
    h: 62,
    text: title2,
    font: 'DejaVu-Sans-Bold',
    pointsize: 42,
    color: accentColor,
  });
  pushBoxedText(args, {
    x: 64,
    y: 424,
    w: 1162,
    h: 46,
    text: subText,
    font: 'DejaVu-Sans',
    pointsize: 23,
    color: '#cbd5e1',
  });
}

function renderIphoneShot1Landing() {
  const bgPath = path.resolve('src/assets/images/fb_story_vertical_fsda_1796139962142.jpg');
  const outTmp = path.join(tmpDir, 'iphone-67-1-landing.png');
  const args = [
    bgPath,
    '-resize',
    '1290x2796^',
    '-gravity',
    'center',
    '-extent',
    '1290x2796',
    '-fill',
    'rgba(2,6,23,0.88)',
    '-draw',
    'rectangle 0,0 1290,2796',
  ];

  addIphoneChrome(args, 0, 'EDYCJA OTWARTA • 0 ZŁ', '#34d399');
  addHeroHeaderBanner(
    args,
    'PLATFORMA FULL STACK  •  BEZ KARTY  •  START W 10 SEKUND',
    'ZOSTAŃ FULL STACK',
    'DEVELOPEREM OD ZERA',
    '#38bdf8',
    'Pisz prawdziwy kod w przeglądarce: HTML5, React 19, Node.js, SQL i Docker.'
  );

  // 4-Card Telemetry Grid (2x2, Y=512..872)
  const stats = [
    { val: '15 MODUŁÓW', title: 'Kompletna Mapa Kursu', sub: 'Od podstaw sieci po Next.js i CI/CD', color: '#38bdf8', x: 44, y: 512 },
    { val: '96 LEKCJI', title: 'Metodyka Kodu 80%', sub: 'Analogie z życia + lektor audio PL/EN', color: '#818cf8', x: 656, y: 512 },
    { val: '7 SYMULATORÓW', title: 'Warsztat Inżyniera IT', sub: 'Developer Career 1.0, SQL, Git, API', color: '#34d399', x: 44, y: 700 },
    { val: '43 MISJE JUNIOR', title: 'Kurs Dzieci & Roblox', sub: 'W tym: Przetrwać 99 Dni w Lesie 3D!', color: '#fbbf24', x: 656, y: 700 },
  ];
  for (const st of stats) {
    pushRoundRect(args, st.x, st.y, st.x + 590, st.y + 170, 24, 'rgba(15,23,42,0.95)', st.color, 2);
    pushBoxedText(args, {
      x: st.x + 24,
      y: st.y + 18,
      w: 540,
      h: 44,
      text: st.val,
      font: 'DejaVu-Sans-Bold',
      pointsize: 32,
      color: st.color,
      align: 'West',
    });
    pushBoxedText(args, {
      x: st.x + 24,
      y: st.y + 68,
      w: 540,
      h: 40,
      text: st.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 26,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: st.x + 24,
      y: st.y + 114,
      w: 540,
      h: 36,
      text: st.sub,
      font: 'DejaVu-Sans',
      pointsize: 21,
      color: '#94a3b8',
      align: 'West',
    });
  }

  // NEW Spotlight Card: Developer Career Simulator 1.0 (Y=896..1396)
  pushRoundRect(args, 44, 896, 1246, 1396, 28, 'rgba(15,23,42,0.96)', '#f59e0b', 3);
  pushRoundRect(args, 44, 896, 62, 1396, 9, '#f59e0b', 'none', 0);
  pushRoundRect(args, 84, 922, 740, 974, 26, 'rgba(245,158,11,0.16)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 84,
    y: 922,
    w: 656,
    h: 52,
    text: 'NOWOŚĆ  •  DEVELOPER CAREER SIMULATOR 1.0',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#fbbf24',
  });
  pushRoundRect(args, 910, 922, 1216, 974, 26, 'rgba(16,185,129,0.18)', '#34d399', 2);
  pushBoxedText(args, {
    x: 910,
    y: 922,
    w: 306,
    h: 52,
    text: 'MISSION 001 FREE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });
  pushBoxedText(args, {
    x: 84,
    y: 990,
    w: 1130,
    h: 54,
    text: 'Wirtualny Software House — Zlecenia od Klientów',
    font: 'DejaVu-Sans-Bold',
    pointsize: 35,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 84,
    y: 1048,
    w: 1130,
    h: 42,
    text: '"Don\'t just learn to code. Experience being a developer."',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#38bdf8',
    align: 'West',
  });

  const careerPills = [
    { code: 'MISSION 001 • Fix the Bug', desc: 'Naprawa formularza logowania JS (Free)', col: '#34d399', y: 1108 },
    { code: 'MISSION 002 • Build a Feature', desc: 'Koszyk zakupowy e-commerce i rabaty', col: '#38bdf8', y: 1196 },
    { code: 'MISSION 003 • Mobile Emergency', desc: 'Naprawa responsywności CSS Flexbox/Grid', col: '#c084fc', y: 1284 },
  ];
  for (const cp of careerPills) {
    pushRoundRect(args, 84, cp.y, 1216, cp.y + 74, 18, 'rgba(2,6,23,0.9)', cp.col, 2);
    pushBoxedText(args, {
      x: 108,
      y: cp.y,
      w: 470,
      h: 74,
      text: cp.code,
      font: 'DejaVu-Sans-Bold',
      pointsize: 22,
      color: cp.col,
      align: 'West',
    });
    pushBoxedText(args, {
      x: 590,
      y: cp.y,
      w: 600,
      h: 74,
      text: cp.desc,
      font: 'DejaVu-Sans',
      pointsize: 21,
      color: '#e2e8f0',
      align: 'West',
    });
  }

  // Interactive Live Code Playground Window (Y=1424..2320)
  pushRoundRect(args, 44, 1424, 1246, 2320, 28, 'rgba(15,23,42,0.97)', '#6366f1', 2);
  pushRoundRect(args, 44, 1424, 1246, 1502, 28, 'rgba(30,41,59,0.98)', '#475569', 1);
  pushRoundRect(args, 76, 1451, 100, 1475, 12, '#ef4444');
  pushRoundRect(args, 114, 1451, 138, 1475, 12, '#f59e0b');
  pushRoundRect(args, 152, 1451, 176, 1475, 12, '#10b981');
  pushBoxedText(args, {
    x: 204,
    y: 1434,
    w: 720,
    h: 58,
    text: 'live-playground.tsx  •  Piaskownica Kodu na Żywo',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 22,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 956, 1438, 1218, 1488, 22, 'rgba(16,185,129,0.2)', '#34d399', 2);
  pushBoxedText(args, {
    x: 956,
    y: 1438,
    w: 262,
    h: 50,
    text: '▶ URUCHOM KOD',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });

  const codeLines = [
    { ln: '01', txt: '// Piaskownica Full Stack Academy — Kod 80% + Testy AST', col: '#64748b' },
    { ln: '02', txt: 'export async function verifyDeveloperMission(userId: string) {', col: '#38bdf8' },
    { ln: '03', txt: '  const mission = await db.missions.findById("mission-001");', col: '#e2e8f0' },
    { ln: '04', txt: '  const testsPassed = runIsolatedTests(mission.solution);', col: '#c084fc' },
    { ln: '05', txt: '  if (testsPassed.passed === testsPassed.total) {', col: '#34d399' },
    { ln: '06', txt: '    return { rank: "Junior Developer", xpAwarded: 150 };', col: '#fbbf24' },
    { ln: '07', txt: '  }', col: '#34d399' },
    { ln: '08', txt: '}', col: '#38bdf8' },
  ];
  for (let i = 0; i < codeLines.length; i++) {
    const cy = 1524 + i * 58;
    if (i === 4 || i === 5) {
      pushRoundRect(args, 64, cy - 4, 1226, cy + 48, 10, 'rgba(16,185,129,0.12)', 'none', 0);
    }
    pushBoxedText(args, {
      x: 74,
      y: cy,
      w: 60,
      h: 44,
      text: codeLines[i].ln,
      font: 'DejaVu-Sans-Mono',
      pointsize: 21,
      color: '#475569',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 140,
      y: cy,
      w: 1070,
      h: 44,
      text: codeLines[i].txt,
      font: 'DejaVu-Sans-Mono-Bold',
      pointsize: 22,
      color: codeLines[i].col,
      align: 'West',
    });
  }

  // Console Output inside IDE Window (Y=2010..2296)
  pushRoundRect(args, 72, 2010, 1218, 2292, 20, 'rgba(2,6,23,0.95)', '#10b981', 2);
  pushBoxedText(args, {
    x: 100,
    y: 2028,
    w: 1080,
    h: 44,
    text: '✓ WYNIK URUCHOMIENIA (3/3 TESTY JEDNOSTKOWE ZALICZONE • 14 ms)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 23,
    color: '#34d399',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 2088,
    w: 1080,
    h: 40,
    text: 'PASS  assert(result.rank === "Junior Developer")  —  Awans odblokowany!',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 21,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 2142,
    w: 1080,
    h: 40,
    text: 'PASS  assert(result.xpAwarded === 150)            —  +150 XP zapisane w profilu',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 21,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 2204,
    w: 1080,
    h: 44,
    text: '★ Zadanie automatycznie dodane do Twojego Portfolio Programisty + Certyfikat!',
    font: 'DejaVu-Sans-Bold',
    pointsize: 22,
    color: '#fbbf24',
    align: 'West',
  });

  // Bottom CTA Banner (Y=2348..2584)
  pushRoundRect(args, 44, 2348, 1246, 2584, 28, '#4f46e5', '#a5b4fc', 3);
  pushBoxedText(args, {
    x: 74,
    y: 2376,
    w: 1142,
    h: 56,
    text: 'ZACZNIJ NAUKĘ ZA DARMO — BEZ LOGOWANIA W BAZIE WIEDZY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 29,
    color: '#ffffff',
  });
  pushBoxedText(args, {
    x: 74,
    y: 2442,
    w: 1142,
    h: 44,
    text: '15 Modułów Full Stack  •  Developer Career 1.0  •  Strefa Junior Roblox (43 Misje)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 23,
    color: '#e0e7ff',
  });
  pushBoxedText(args, {
    x: 74,
    y: 2498,
    w: 1142,
    h: 42,
    text: 'Pełna synchronizacja postępów w chmurze pomiędzy Web, iPhone oraz iPad',
    font: 'DejaVu-Sans',
    pointsize: 22,
    color: '#c7d2fe',
  });

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function renderIphoneShot2MapAndCareer() {
  const bgPath = path.resolve('src/assets/images/dark_studio_coding_1794680584416.jpg');
  const outTmp = path.join(tmpDir, 'iphone-67-2-map.png');
  const args = [
    bgPath,
    '-resize',
    '1290x2796^',
    '-gravity',
    'center',
    '-extent',
    '1290x2796',
    '-fill',
    'rgba(2,6,23,0.89)',
    '-draw',
    'rectangle 0,0 1290,2796',
  ];

  addIphoneChrome(args, 1, 'DEVELOPER CAREER 1.0', '#fbbf24');
  addHeroHeaderBanner(
    args,
    'WIRTUALNY SOFTWARE HOUSE  •  SYMULATOR KARIERY IT',
    'DEVELOPER CAREER 1.0',
    '& MAPA 15 MODUŁÓW',
    '#fbbf24',
    'Rozwiązuj realistyczne zlecenia klientów, przechodź Code Review i awansuj.'
  );

  // Career Progression Card (Y=512..792)
  pushRoundRect(args, 44, 512, 1246, 792, 26, 'rgba(15,23,42,0.96)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 76,
    y: 534,
    w: 760,
    h: 44,
    text: 'ŚCIEŻKA AWANSU W WIRTUALNYM SOFTWARE HOUSE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#fbbf24',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 840,
    y: 534,
    w: 374,
    h: 44,
    text: 'PORTFOLIO: 2 / 3 ZLECENIA',
    font: 'DejaVu-Sans-Bold',
    pointsize: 22,
    color: '#34d399',
    align: 'East',
  });

  const ranks = [
    { title: '1. Intern Developer', sub: 'Zaliczone • Start kariery', col: '#34d399', bg: 'rgba(16,185,129,0.18)', x: 72 },
    { title: '2. Junior Developer', sub: 'AKTYWNA RANGA ★', col: '#fbbf24', bg: 'rgba(245,158,11,0.24)', x: 462 },
    { title: '3. Junior Developer II', sub: 'Wymaga: 3/3 Zleceń', col: '#38bdf8', bg: 'rgba(56,189,248,0.14)', x: 852 },
  ];
  for (const rk of ranks) {
    pushRoundRect(args, rk.x, 598, rk.x + 366, 764, 20, rk.bg, rk.col, 2);
    pushBoxedText(args, {
      x: rk.x + 12,
      y: 620,
      w: 342,
      h: 44,
      text: rk.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 24,
      color: '#ffffff',
    });
    pushBoxedText(args, {
      x: rk.x + 12,
      y: 678,
      w: 342,
      h: 38,
      text: rk.sub,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: rk.col,
    });
  }

  // 3 Client Mission Cards (Y=816..1716)
  const missions = [
    {
      badge: 'MISSION 001  •  FIX THE BUG',
      tier: 'BEZPŁATNE  •  ZALICZONO ✓  •  +150 XP',
      title: 'Naprawa formularza logowania klienta (JavaScript)',
      client: 'Klient: Anna Kowalska (PM, FinTech Cloud) — "Logowanie nie przepuszcza poprawnych haseł!"',
      meta: '✓ 3/3 Testy Automatyczne   •   ✓ Code Review: 100%   •   ✓ Dodano do Portfolio',
      color: '#34d399',
      y: 816,
    },
    {
      badge: 'MISSION 002  •  BUILD A FEATURE',
      tier: 'PREMIUM PRO  •  W TOKU  •  +250 XP',
      title: 'Implementacja koszyka zakupowego i kalkulacji zamówienia',
      client: 'Klient: Marek Nowak (CEO, PixelStore) — "Potrzebujemy dodawania produktów i sumowania koszyka."',
      meta: '✓ Zakładki mobilne: Brief | Code | Preview | Tests   •   Stopniowane podpowiedzi 1–3',
      color: '#38bdf8',
      y: 1120,
    },
    {
      badge: 'MISSION 003  •  MOBILE EMERGENCY',
      tier: 'PREMIUM PRO  •  PILNY TICKET  •  +300 XP',
      title: 'Naprawa responsywności strony na telefonach (HTML & CSS)',
      client: 'Klient: Karolina Wiśniewska (CMO, NordicHome) — "Na iPhone układ kart rozjeżdża się poza ekran!"',
      meta: '✓ Naprawa CSS Flexbox / Media Queries   •   Izolowany podgląd mobilny na żywo',
      color: '#c084fc',
      y: 1424,
    },
  ];

  for (const m of missions) {
    pushRoundRect(args, 44, m.y, 1246, m.y + 282, 26, 'rgba(15,23,42,0.96)', m.color, 2);
    pushRoundRect(args, 44, m.y, 62, m.y + 282, 9, m.color, 'none', 0);
    pushRoundRect(args, 84, m.y + 22, 570, m.y + 72, 22, 'rgba(2,6,23,0.9)', m.color, 2);
    pushBoxedText(args, {
      x: 84,
      y: m.y + 22,
      w: 486,
      h: 50,
      text: m.badge,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: m.color,
    });
    pushBoxedText(args, {
      x: 590,
      y: m.y + 22,
      w: 626,
      h: 50,
      text: m.tier,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: m.color,
      align: 'East',
    });
    pushBoxedText(args, {
      x: 84,
      y: m.y + 88,
      w: 1130,
      h: 48,
      text: m.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 28,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 84,
      y: m.y + 146,
      w: 1130,
      h: 42,
      text: m.client,
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#cbd5e1',
      align: 'West',
    });
    pushRoundRect(args, 84, m.y + 204, 1216, m.y + 258, 14, 'rgba(2,6,23,0.85)', '#334155', 1);
    pushBoxedText(args, {
      x: 104,
      y: m.y + 204,
      w: 1090,
      h: 54,
      text: m.meta,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: '#e2e8f0',
      align: 'West',
    });
  }

  // Interactive 15-Module Roadmap Section (Y=1736..2584)
  pushRoundRect(args, 44, 1736, 1246, 2584, 28, 'rgba(15,23,42,0.96)', '#818cf8', 2);
  pushBoxedText(args, {
    x: 80,
    y: 1760,
    w: 1130,
    h: 48,
    text: 'INTERAKTYWNA MAPA KURSU  •  15 MODUŁÓW  •  96 LEKCJI',
    font: 'DejaVu-Sans-Bold',
    pointsize: 28,
    color: '#818cf8',
    align: 'West',
  });

  const modRows = [
    { code: 'STREFA 01–03', name: 'Narzędzia Dev, Sieć, HTML5, CSS3, Flexbox & Grid', stat: '18/18 Lekcji ✓', col: '#34d399', y: 1828 },
    { code: 'STREFA 04–06', name: 'JavaScript ES6+, DOM, Git & GitHub, TypeScript', stat: '20/20 Lekcji ✓', col: '#34d399', y: 1966 },
    { code: 'STREFA 07–09', name: 'React 19, Hooks, State Management, Node.js & REST API', stat: 'W toku • 14/18', col: '#38bdf8', y: 2104 },
    { code: 'STREFA 10–12', name: 'PostgreSQL, Prisma ORM, OAuth 2.0, JWT, Bezpieczeństwo & Stripe', stat: 'Dostępne 0 zł', col: '#818cf8', y: 2242 },
    { code: 'STREFA 13–15', name: 'Testy Vitest/Playwright, Docker, CI/CD, Next.js App Router & Scrum', stat: 'Dostępne 0 zł', col: '#c084fc', y: 2380 },
  ];
  for (const mr of modRows) {
    pushRoundRect(args, 76, mr.y, 1214, mr.y + 118, 20, 'rgba(2,6,23,0.92)', mr.col, 2);
    pushRoundRect(args, 98, mr.y + 22, 326, mr.y + 66, 14, 'rgba(30,41,59,0.95)', mr.col, 1);
    pushBoxedText(args, {
      x: 98,
      y: mr.y + 22,
      w: 228,
      h: 44,
      text: mr.code,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: mr.col,
    });
    pushBoxedText(args, {
      x: 930,
      y: mr.y + 22,
      w: 260,
      h: 44,
      text: mr.stat,
      font: 'DejaVu-Sans-Bold',
      pointsize: 21,
      color: mr.col,
      align: 'East',
    });
    pushBoxedText(args, {
      x: 98,
      y: mr.y + 72,
      w: 1090,
      h: 36,
      text: mr.name,
      font: 'DejaVu-Sans-Bold',
      pointsize: 22,
      color: '#ffffff',
      align: 'West',
    });
  }

  pushBoxedText(args, {
    x: 80,
    y: 2518,
    w: 1130,
    h: 44,
    text: 'Każda ukończona lekcja i misja zapisuje postępy XP oraz buduje Twoje portfolio na GitHub.',
    font: 'DejaVu-Sans',
    pointsize: 21,
    color: '#94a3b8',
  });

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function renderIphoneShot3LessonAndRoblox() {
  const bgPath = path.resolve('src/assets/images/fb_post_square_kids_roblox_1796139959615.jpg');
  const outTmp = path.join(tmpDir, 'iphone-67-3-lesson.png');
  const args = [
    bgPath,
    '-resize',
    '1290x2796^',
    '-gravity',
    'center',
    '-extent',
    '1290x2796',
    '-fill',
    'rgba(2,6,23,0.89)',
    '-draw',
    'rectangle 0,0 1290,2796',
  ];

  addIphoneChrome(args, 2, 'KOD 80% + ROBLOX 43', '#818cf8');
  addHeroHeaderBanner(
    args,
    'METODYKA RUSZTOWANIA KODU 80%  +  STREFA JUNIOR ROBLOX',
    'INTERAKTYWNA LEKCJA',
    '& ROBLOX STUDIO 3D',
    '#818cf8',
    'Uzupełniaj 20% kluczowej logiki z lektorem audio + osobny kurs 43 misji Roblox!'
  );

  // Mobile Workspace Tabs Bar (Y=512..596)
  pushRoundRect(args, 44, 512, 1246, 596, 22, 'rgba(15,23,42,0.96)', '#475569', 2);
  const wTabs = [
    { t: '1. Brief & Analogia', act: false },
    { t: '2. Code (80% Szkielet)', act: true },
    { t: '3. Live Preview', act: false },
    { t: '4. Tests (3/3 ✓)', act: false },
  ];
  for (let i = 0; i < wTabs.length; i++) {
    const wx = 58 + i * 294;
    if (wTabs[i].act) {
      pushRoundRect(args, wx, 522, wx + 282, 586, 16, '#4f46e5', '#a5b4fc', 2);
    }
    pushBoxedText(args, {
      x: wx,
      y: 522,
      w: 282,
      h: 64,
      text: wTabs[i].t,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: wTabs[i].act ? '#ffffff' : '#94a3b8',
    });
  }

  // Analogy & Audio Lector Card (Y=616..796)
  pushRoundRect(args, 44, 616, 1246, 796, 24, 'rgba(15,23,42,0.96)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 78,
    y: 636,
    w: 760,
    h: 42,
    text: 'ANALOGIA Z ŻYCIA  •  MODUŁ 04: JAVASCRIPT ES6+',
    font: 'DejaVu-Sans-Bold',
    pointsize: 22,
    color: '#38bdf8',
    align: 'West',
  });
  pushRoundRect(args, 880, 632, 1216, 682, 20, 'rgba(56,189,248,0.18)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 880,
    y: 632,
    w: 336,
    h: 50,
    text: 'LEKTOR AUDIO PL/EN',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#38bdf8',
  });
  pushBoxedText(args, {
    x: 78,
    y: 694,
    w: 1136,
    h: 40,
    text: '"Funkcja z parametrami działa jak ekspres do kawy: wrzucasz ziarna (argumenty)',
    font: 'DejaVu-Sans',
    pointsize: 22,
    color: '#f1f5f9',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 78,
    y: 738,
    w: 1136,
    h: 40,
    text: 'i odbierasz gotowe espresso (return) — bez pisania całej maszyny od zera!"',
    font: 'DejaVu-Sans',
    pointsize: 22,
    color: '#cbd5e1',
    align: 'West',
  });

  // 80% Code Scaffold Editor + Automated Unit Tests (Y=818..1590)
  pushRoundRect(args, 44, 818, 1246, 1590, 26, 'rgba(15,23,42,0.97)', '#818cf8', 2);
  pushRoundRect(args, 44, 818, 1246, 892, 26, 'rgba(30,41,59,0.98)', '#475569', 1);
  pushBoxedText(args, {
    x: 80,
    y: 828,
    w: 780,
    h: 54,
    text: 'calculateOrderTotal.js  •  Uzupełnij brakujące 20% kodu',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 22,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 930, 830, 1216, 880, 20, 'rgba(16,185,129,0.2)', '#34d399', 2);
  pushBoxedText(args, {
    x: 930,
    y: 830,
    w: 286,
    h: 50,
    text: '✓ 3/3 TESTY PASS',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });

  const lessonCode = [
    { ln: '1', t: 'export function calculateOrderTotal(items, discountPct = 0) {', c: '#38bdf8' },
    { ln: '2', t: '  // [SZKIELET 80%] Oblicz sumę bazową koszyka za pomocą .reduce():', c: '#64748b' },
    { ln: '3', t: '  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);', c: '#34d399' },
    { ln: '4', t: '  // [TWOJE 20%] Uwzględnij rabat procentowy i zaokrąglij do 2 miejsc:', c: '#fbbf24' },
    { ln: '5', t: '  const finalSum = subtotal * (1 - discountPct / 100);', c: '#ffffff' },
    { ln: '6', t: '  return Number(finalSum.toFixed(2));', c: '#c084fc' },
    { ln: '7', t: '}', c: '#38bdf8' },
  ];
  for (let i = 0; i < lessonCode.length; i++) {
    const ly = 910 + i * 54;
    if (i === 2 || i === 4) {
      pushRoundRect(args, 64, ly - 4, 1226, ly + 46, 10, 'rgba(79,70,229,0.18)', 'none', 0);
    }
    pushBoxedText(args, {
      x: 76,
      y: ly,
      w: 44,
      h: 42,
      text: lessonCode[i].ln,
      font: 'DejaVu-Sans-Mono',
      pointsize: 20,
      color: '#64748b',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 128,
      y: ly,
      w: 1090,
      h: 42,
      text: lessonCode[i].t,
      font: 'DejaVu-Sans-Mono-Bold',
      pointsize: 20,
      color: lessonCode[i].c,
      align: 'West',
    });
  }

  pushRoundRect(args, 72, 1306, 1218, 1564, 20, 'rgba(2,6,23,0.95)', '#34d399', 2);
  pushBoxedText(args, {
    x: 100,
    y: 1322,
    w: 1090,
    h: 42,
    text: 'AUTOMATYCZNE TESTY JEDNOSTKOWE + CODE REVIEW (+180 XP)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 22,
    color: '#34d399',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 1378,
    w: 1090,
    h: 38,
    text: '✓ Test 1: Poprawnie sumuje 3 produkty w koszyku (oczekiwano: 240.00 zł)',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 20,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 1428,
    w: 1090,
    h: 38,
    text: '✓ Test 2: Nalicza rabat VIP 15% (240.00 zł -> 204.00 zł)',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 20,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 100,
    y: 1478,
    w: 1090,
    h: 38,
    text: '✓ Test 3: Obsługuje pusty koszyk bez błędów NaN (0.00 zł)',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 20,
    color: '#34d399',
    align: 'West',
  });

  // Strefa Junior & Roblox Studio Showcase (Y=1616..2584)
  pushRoundRect(args, 44, 1616, 1246, 2584, 28, 'rgba(15,23,42,0.97)', '#fbbf24', 3);
  pushRoundRect(args, 44, 1616, 62, 2584, 9, '#fbbf24', 'none', 0);
  pushRoundRect(args, 84, 1644, 790, 1696, 24, 'rgba(245,158,11,0.18)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 84,
    y: 1644,
    w: 706,
    h: 52,
    text: 'OSOBNA STREFA JUNIOR (7–16 LAT)  •  ROBLOX STUDIO',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#fbbf24',
  });
  pushRoundRect(args, 836, 1644, 1216, 1696, 24, 'rgba(16,185,129,0.2)', '#34d399', 2);
  pushBoxedText(args, {
    x: 836,
    y: 1644,
    w: 380,
    h: 52,
    text: '7 MODUŁÓW • 43 MISJE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });

  pushBoxedText(args, {
    x: 84,
    y: 1712,
    w: 1130,
    h: 54,
    text: 'Nowy Moduł 7: Przetrwać 99 Dni w Lesie (Survival 3D)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 34,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 84,
    y: 1770,
    w: 1130,
    h: 42,
    text: 'Klocki logiczne + skrypty Luau + eksport gotowego świata 3D (.rbxlx) do Roblox Studio!',
    font: 'DejaVu-Sans',
    pointsize: 22,
    color: '#fde68a',
    align: 'West',
  });

  const robloxCards = [
    {
      tag: 'MODUŁY 1–6 (36 MISJI)',
      title: 'Obby Parkour 3D • Fabryka Tycoon • Wyścigi & Pet Simulator',
      desc: 'Rozgrzewka Klocki -> Kod Luau, zmienne, pętle, liderbordy DataStore i efekty cząsteczkowe',
      col: '#38bdf8',
      y: 1832,
    },
    {
      tag: 'NOWOŚĆ • MODUŁ 7 (MISJE 37–43)',
      title: 'Przetrwać 99 Dni w Lesie — Kompletny Survival w Roblox',
      desc: 'Cykl dnia i nocy, ognisko (Campfire), głód, crafting siekiery, baza z drewna i przetrwanie 99 dni!',
      col: '#34d399',
      y: 2054,
    },
    {
      tag: 'EKSPORT 1-KLIKNIĘCIEM (.RBXLX)',
      title: 'Pobierz Gotowy Świat 3D i Otwórz w Roblox Studio na PC/Mac',
      desc: 'Automatyczny generator plików .rbxlx tworzy części 3D, oświetlenie i działające skrypty Luau',
      col: '#fbbf24',
      y: 2276,
    },
  ];
  for (const rc of robloxCards) {
    pushRoundRect(args, 84, rc.y, 1216, rc.y + 202, 22, 'rgba(2,6,23,0.92)', rc.col, 2);
    pushRoundRect(args, 108, rc.y + 20, 560, rc.y + 62, 16, 'rgba(30,41,59,0.95)', rc.col, 1);
    pushBoxedText(args, {
      x: 108,
      y: rc.y + 20,
      w: 452,
      h: 42,
      text: rc.tag,
      font: 'DejaVu-Sans-Bold',
      pointsize: 18,
      color: rc.col,
    });
    pushBoxedText(args, {
      x: 108,
      y: rc.y + 76,
      w: 1080,
      h: 46,
      text: rc.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 26,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 108,
      y: rc.y + 130,
      w: 1080,
      h: 42,
      text: rc.desc,
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#cbd5e1',
      align: 'West',
    });
  }

  pushBoxedText(args, {
    x: 84,
    y: 2506,
    w: 1130,
    h: 44,
    text: 'Bezpieczna nauka dla dzieci i młodzieży: zero czatu z obcymi, 100% edukacji przez grę.',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
  });

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function renderIphoneShot4GuidesAndSimulators() {
  const bgPath = path.resolve('src/assets/images/fsda_promo_simulators_1794946797724.jpg');
  const outTmp = path.join(tmpDir, 'iphone-67-4-guides.png');
  const args = [
    bgPath,
    '-resize',
    '1290x2796^',
    '-gravity',
    'center',
    '-extent',
    '1290x2796',
    '-fill',
    'rgba(2,6,23,0.89)',
    '-draw',
    'rectangle 0,0 1290,2796',
  ];

  addIphoneChrome(args, 3, '13 PORADNIKÓW • 0 ZŁ', '#34d399');
  addHeroHeaderBanner(
    args,
    'OTWARTA BAZA WIEDZY BEZ LOGOWANIA  •  /PORADNIKI & /BAZA-WIEDZY',
    '13 PORADNIKÓW IT',
    '& 7 SYMULATORÓW',
    '#34d399',
    'Eksperckie artykuły architektoniczne, ściągi kodowe, fiszki SM-2 i certyfikat.'
  );

  // 4 Featured Engineering Guides (Y=512..1556)
  const guides = [
    {
      num: 'PORADNIK 01  •  ARCHITEKTURA FULL STACK',
      time: '18 min czytania • 0 zł',
      title: 'Jak działa nowoczesna aplikacja webowa End-to-End',
      desc: 'DNS, TLS, Load Balancing, React 19 SSR, REST/GraphQL, PostgreSQL, Redis i kontenery Docker.',
      col: '#38bdf8',
      y: 512,
    },
    {
      num: 'PORADNIK 02  •  SILNIK JAVASCRIPT & ASYNC',
      time: '15 min + Wizualizator',
      title: 'JavaScript Event Loop, Call Stack, Microtasks i Promise',
      desc: 'Zrozum kolejki zadań, async/await, Web APIs oraz dlaczego kod asynchroniczny nie blokuje UI.',
      col: '#818cf8',
      y: 774,
    },
    {
      num: 'PORADNIK 03  •  BAZY DANYCH & SQL STUDIO',
      time: '20 min + Studio SQL',
      title: 'PostgreSQL w praktyce: relacje JOIN, indeksy B-Tree i ACID',
      desc: 'Optymalizacja zapytań EXPLAIN ANALYZE, migracje Prisma ORM oraz ochrona przed SQL Injection.',
      col: '#34d399',
      y: 1036,
    },
    {
      num: 'PORADNIK 04  •  SECURITY, DEVOPS & TESTY E2E',
      time: '16 min + Checklisty',
      title: 'OAuth 2.0, JWT, OWASP Top 10, Playwright oraz CI/CD GitHub',
      desc: 'Bezpieczna autoryzacja HttpOnly, automatyczne pipeline\'y wdrożeniowe i testy End-to-End.',
      col: '#c084fc',
      y: 1298,
    },
  ];

  for (const g of guides) {
    pushRoundRect(args, 44, g.y, 1246, g.y + 242, 24, 'rgba(15,23,42,0.96)', g.col, 2);
    pushRoundRect(args, 44, g.y, 62, g.y + 242, 9, g.col, 'none', 0);
    pushRoundRect(args, 84, g.y + 20, 720, g.y + 66, 18, 'rgba(2,6,23,0.9)', g.col, 1);
    pushBoxedText(args, {
      x: 84,
      y: g.y + 20,
      w: 636,
      h: 46,
      text: g.num,
      font: 'DejaVu-Sans-Bold',
      pointsize: 18,
      color: g.col,
    });
    pushBoxedText(args, {
      x: 820,
      y: g.y + 20,
      w: 396,
      h: 46,
      text: g.time,
      font: 'DejaVu-Sans-Bold',
      pointsize: 19,
      color: '#94a3b8',
      align: 'East',
    });
    pushBoxedText(args, {
      x: 84,
      y: g.y + 84,
      w: 1130,
      h: 48,
      text: g.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 28,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 84,
      y: g.y + 144,
      w: 1130,
      h: 42,
      text: g.desc,
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#cbd5e1',
      align: 'West',
    });
  }

  // 7 Interactive Engineering Simulators Matrix (Y=1568..2210)
  pushRoundRect(args, 44, 1568, 1246, 2210, 26, 'rgba(15,23,42,0.97)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 80,
    y: 1592,
    w: 1130,
    h: 46,
    text: '7 INTERAKTYWNYCH SYMULATORÓW W PRZEGLĄDARCE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 27,
    color: '#38bdf8',
    align: 'West',
  });

  const sims = [
    { name: '1. Developer Career Simulator 1.0', sub: 'Wirtualny software house: 3 misje klientów, testy, Code Review i rangi', col: '#fbbf24', y: 1656 },
    { name: '2. Terminal UNIX / Bash & Git', sub: 'Interaktywne komendy git commit, branch, merge, rebase i potoki Bash', col: '#34d399', y: 1784 },
    { name: '3. Studio Bazy Danych SQL (JOIN)', sub: 'Wykonywanie zapytań SELECT, INNER/LEFT JOIN, GROUP BY na żywo', col: '#38bdf8', y: 1912 },
    { name: '4. Studio REST API + Event Loop + Mock Interview + Kreator CV IT', sub: 'Testowanie endpointów HTTP/JSON, wizualizacja Call Stack i egzaminy Live Coding', col: '#c084fc', y: 2040 },
  ];
  for (const s of sims) {
    pushRoundRect(args, 76, s.y, 1214, s.y + 112, 18, 'rgba(2,6,23,0.92)', s.col, 2);
    pushBoxedText(args, {
      x: 100,
      y: s.y + 14,
      w: 1090,
      h: 42,
      text: s.name,
      font: 'DejaVu-Sans-Bold',
      pointsize: 24,
      color: s.col,
      align: 'West',
    });
    pushBoxedText(args, {
      x: 100,
      y: s.y + 60,
      w: 1090,
      h: 36,
      text: s.sub,
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#e2e8f0',
      align: 'West',
    });
  }

  // Verified Certificate & Portfolio Card (Y=2236..2584)
  pushRoundRect(args, 44, 2236, 1246, 2584, 28, 'rgba(30,27,75,0.96)', '#fbbf24', 3);
  pushRoundRect(args, 84, 2264, 620, 2314, 22, 'rgba(245,158,11,0.2)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 84,
    y: 2264,
    w: 536,
    h: 50,
    text: '12 PROJEKTÓW DO CV  +  CERTYFIKAT',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#fbbf24',
  });
  pushBoxedText(args, {
    x: 84,
    y: 2334,
    w: 1130,
    h: 52,
    text: 'Imienny Dyplom Full Stack Developer z Identyfikatorem',
    font: 'DejaVu-Sans-Bold',
    pointsize: 33,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 84,
    y: 2396,
    w: 1130,
    h: 42,
    text: 'Zbuduj 12 projektów na GitHub, zalicz zlecenia Developer Career 1.0 i pobierz',
    font: 'DejaVu-Sans',
    pointsize: 23,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 84,
    y: 2444,
    w: 1130,
    h: 42,
    text: 'certyfikat PDF gotowy do udostępnienia rekruterom na LinkedIn.',
    font: 'DejaVu-Sans',
    pointsize: 23,
    color: '#cbd5e1',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 84,
    y: 2510,
    w: 1130,
    h: 42,
    text: '✓ Fiszki SM-2   •   ✓ 288 Pytań Quizowych   •   ✓ Kreator CV IT   •   ✓ 100% Za Darmo',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
    align: 'West',
  });

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function addIpadChrome(args, activeNavIdx, rightBadgeText, rightBadgeColor) {
  // iPadOS Status Bar (Y=20..64)
  pushBoxedText(args, {
    x: 64,
    y: 20,
    w: 320,
    h: 44,
    text: '09:41  •  iPad Pro 13"',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 1640,
    y: 20,
    w: 344,
    h: 44,
    text: 'Wi-Fi 6E  •  100%',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#e2e8f0',
    align: 'East',
  });

  // Top Desktop/Tablet Navbar (X=56..1992, Y=78..180)
  pushRoundRect(args, 56, 78, 1992, 180, 26, 'rgba(15,23,42,0.96)', '#334155', 2);
  pushRoundRect(args, 80, 94, 150, 164, 18, '#4f46e5', '#818cf8', 2);
  pushBoxedText(args, {
    x: 80,
    y: 94,
    w: 70,
    h: 70,
    text: '</>',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 28,
    color: '#ffffff',
  });
  pushBoxedText(args, {
    x: 168,
    y: 92,
    w: 420,
    h: 42,
    text: 'FULL STACK ACADEMY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 25,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 168,
    y: 132,
    w: 420,
    h: 32,
    text: 'FSDA.TECH • v3.2.3 iPadOS Split-View',
    font: 'DejaVu-Sans',
    pointsize: 18,
    color: '#94a3b8',
    align: 'West',
  });

  const navItems = ['1. Start & IDE', '2. Career 1.0', '3. Mapa 15', '4. Roblox (43)', '5. Poradniki'];
  for (let i = 0; i < navItems.length; i++) {
    const nx = 600 + i * 204;
    const isAct = i === activeNavIdx;
    pushRoundRect(
      args,
      nx,
      98,
      nx + 192,
      160,
      18,
      isAct ? 'rgba(79,70,229,0.32)' : 'rgba(2,6,23,0.75)',
      isAct ? '#818cf8' : '#334155',
      2
    );
    pushBoxedText(args, {
      x: nx,
      y: 98,
      w: 192,
      h: 62,
      text: navItems[i],
      font: 'DejaVu-Sans-Bold',
      pointsize: 18,
      color: isAct ? '#ffffff' : '#cbd5e1',
    });
  }

  pushRoundRect(args, 1636, 98, 1968, 160, 24, 'rgba(30,41,59,0.96)', rightBadgeColor, 2);
  pushBoxedText(args, {
    x: 1636,
    y: 98,
    w: 332,
    h: 62,
    text: rightBadgeText,
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: rightBadgeColor,
  });

  // Bottom iPadOS Dock / Status Bar (X=56..1992, Y=2560..2684)
  pushRoundRect(args, 56, 2560, 1992, 2684, 26, 'rgba(15,23,42,0.97)', '#334155', 2);
  const dockCols = [
    { k: '15 MODUŁÓW KURSU', v: '96 Interaktywnych Lekcji (Kod 80%)', c: '#38bdf8' },
    { k: 'DEVELOPER CAREER 1.0', v: 'Wirtualny Software House & Zlecenia', c: '#fbbf24' },
    { k: 'STREFA JUNIOR ROBLOX', v: '7 Modułów • 43 Misje • 99 Dni w Lesie', c: '#34d399' },
    { k: '7 SYMULATORÓW & DYPLOM', v: 'SQL, Bash/Git, API, Event Loop, 12 Projektów', c: '#c084fc' },
  ];
  for (let i = 0; i < dockCols.length; i++) {
    const dx = 76 + i * 476;
    pushRoundRect(args, dx, 2576, dx + 456, 2668, 18, 'rgba(2,6,23,0.88)', dockCols[i].c, 1);
    pushBoxedText(args, {
      x: dx + 16,
      y: 2584,
      w: 424,
      h: 38,
      text: dockCols[i].k,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: dockCols[i].c,
      align: 'West',
    });
    pushBoxedText(args, {
      x: dx + 16,
      y: 2624,
      w: 424,
      h: 34,
      text: dockCols[i].v,
      font: 'DejaVu-Sans',
      pointsize: 17,
      color: '#e2e8f0',
      align: 'West',
    });
  }
  pushRoundRect(args, 824, 2704, 1224, 2714, 5, '#64748b', 'none', 0);
}

function renderIpadShot1Landing() {
  const bgPath = path.resolve('src/assets/images/dark_studio_coding_1794680584416.jpg');
  const outTmp = path.join(tmpDir, 'ipad-13-1-landing.png');
  const args = [
    bgPath,
    '-resize',
    '2048x2732^',
    '-gravity',
    'center',
    '-extent',
    '2048x2732',
    '-fill',
    'rgba(2,6,23,0.89)',
    '-draw',
    'rectangle 0,0 2048,2732',
  ];

  addIpadChrome(args, 0, 'EDYCJA OTWARTA • 0 ZŁ', '#34d399');

  // Top Wide Hero Banner (X=56..1992, Y=204..468)
  pushRoundRect(args, 56, 204, 1992, 468, 28, 'rgba(15,23,42,0.95)', '#38bdf8', 2);
  pushRoundRect(args, 92, 226, 1180, 276, 22, 'rgba(2,6,23,0.92)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 92,
    y: 226,
    w: 1088,
    h: 50,
    text: 'KOMPLETNA PLATFORMA FULL STACK & AI  •  100% W PRZEGLĄDARCE I NA IPADZIE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#38bdf8',
  });
  pushBoxedText(args, {
    x: 92,
    y: 292,
    w: 1860,
    h: 64,
    text: 'ZOSTAŃ FULL STACK DEVELOPEREM — OD ZERA DO PORTFOLIO',
    font: 'DejaVu-Sans-Bold',
    pointsize: 44,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 364,
    w: 1860,
    h: 44,
    text: '15 modułów (96 lekcji z kodem 80%), Developer Career Simulator 1.0, 7 symulatorów oraz Strefa Junior Roblox (43 misje).',
    font: 'DejaVu-Sans',
    pointsize: 24,
    color: '#cbd5e1',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 412,
    w: 1860,
    h: 40,
    text: '★ Don\'t just learn to code. Experience being a developer.  •  Darmowy dostęp bez podpinania karty.',
    font: 'DejaVu-Sans-Bold',
    pointsize: 22,
    color: '#fbbf24',
    align: 'West',
  });

  // Left Column (X=56..1004, Y=496..2532): Developer Career Simulator 1.0 + Roblox Junior 43 Missions
  pushRoundRect(args, 56, 496, 1004, 1540, 28, 'rgba(15,23,42,0.96)', '#fbbf24', 3);
  pushRoundRect(args, 92, 524, 720, 574, 22, 'rgba(245,158,11,0.2)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 92,
    y: 524,
    w: 628,
    h: 50,
    text: 'NOWOŚĆ  •  DEVELOPER CAREER SIMULATOR 1.0',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#fbbf24',
  });
  pushBoxedText(args, {
    x: 92,
    y: 592,
    w: 880,
    h: 50,
    text: 'Wirtualny Software House & Zlecenia IT',
    font: 'DejaVu-Sans-Bold',
    pointsize: 32,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 648,
    w: 880,
    h: 40,
    text: 'Awansuj: Intern Developer -> Junior Developer -> Junior II',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#38bdf8',
    align: 'West',
  });

  const leftMissions = [
    {
      code: 'MISSION 001 • FIX THE BUG (FREE • +150 XP)',
      title: 'Naprawa formularza logowania klienta w JS',
      sub: 'Wiadomość od PM + analiza kodu + 3/3 testy + Code Review',
      col: '#34d399',
      y: 712,
    },
    {
      code: 'MISSION 002 • BUILD A FEATURE (PRO • +250 XP)',
      title: 'Koszyk zakupowy e-commerce i rabaty',
      sub: 'Implementacja dodawania produktów i podglądu na żywo',
      col: '#38bdf8',
      y: 974,
    },
    {
      code: 'MISSION 003 • MOBILE EMERGENCY (PRO • +300 XP)',
      title: 'Naprawa responsywności strony (HTML/CSS)',
      sub: 'Naprawa układu Flexbox/Grid i Media Queries + Portfolio',
      col: '#c084fc',
      y: 1236,
    },
  ];
  for (const lm of leftMissions) {
    pushRoundRect(args, 92, lm.y, 968, lm.y + 240, 22, 'rgba(2,6,23,0.92)', lm.col, 2);
    pushBoxedText(args, {
      x: 118,
      y: lm.y + 22,
      w: 820,
      h: 40,
      text: lm.code,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: lm.col,
      align: 'West',
    });
    pushBoxedText(args, {
      x: 118,
      y: lm.y + 76,
      w: 820,
      h: 48,
      text: lm.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 25,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 118,
      y: lm.y + 138,
      w: 820,
      h: 42,
      text: lm.sub,
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#cbd5e1',
      align: 'West',
    });
  }

  // Left Bottom Card: Strefa Junior & Roblox Studio (43 Misje) (Y=1568..2532)
  pushRoundRect(args, 56, 1568, 1004, 2532, 28, 'rgba(15,23,42,0.96)', '#34d399', 3);
  pushRoundRect(args, 92, 1596, 820, 1646, 22, 'rgba(16,185,129,0.2)', '#34d399', 2);
  pushBoxedText(args, {
    x: 92,
    y: 1596,
    w: 728,
    h: 50,
    text: 'STREFA JUNIOR & ROBLOX STUDIO  •  7 MODUŁÓW  •  43 MISJE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 18,
    color: '#34d399',
  });
  pushBoxedText(args, {
    x: 92,
    y: 1664,
    w: 880,
    h: 50,
    text: 'Moduł 7: Przetrwać 99 Dni w Lesie (Survival 3D)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 30,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 1720,
    w: 880,
    h: 40,
    text: 'Klocki logiczne + skrypty Luau + eksport świata 3D (.rbxlx) do Roblox Studio!',
    font: 'DejaVu-Sans',
    pointsize: 20,
    color: '#a7f3d0',
    align: 'West',
  });

  const jrList = [
    { m: 'Moduły 1–3: Pierwszy Świat 3D, Obby Parkour & Skrypty Luau', s: '18 Misji • Klocki + Kod Luau', c: '#38bdf8', y: 1784 },
    { m: 'Moduły 4–6: Fabryka Tycoon, Wyścigi, Efekty & Pet Simulator', s: '18 Misji • DataStore & GUI', c: '#818cf8', y: 1964 },
    { m: 'Moduł 7: Przetrwać 99 Dni w Lesie (Ognisko, Głód, Crafting)', s: '7 Nowych Misji Survival 3D!', c: '#fbbf24', y: 2144 },
    { m: 'Generator .RBXLX: Pobierz gotowy świat 3D do Roblox Studio', s: 'Eksport 1-Kliknięciem na PC/Mac', c: '#34d399', y: 2324 },
  ];
  for (const jl of jrList) {
    pushRoundRect(args, 92, jl.y, 968, jl.y + 158, 20, 'rgba(2,6,23,0.92)', jl.c, 2);
    pushBoxedText(args, {
      x: 118,
      y: jl.y + 24,
      w: 825,
      h: 44,
      text: jl.m,
      font: 'DejaVu-Sans-Bold',
      pointsize: 22,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 118,
      y: jl.y + 84,
      w: 825,
      h: 40,
      text: jl.s,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: jl.c,
      align: 'West',
    });
  }

  // Right Column (X=1036..1992, Y=496..2532): Multi-Tab Live IDE + Preview + 7 Simulators
  pushRoundRect(args, 1036, 496, 1992, 2532, 28, 'rgba(15,23,42,0.97)', '#818cf8', 3);
  pushRoundRect(args, 1036, 496, 1992, 578, 28, 'rgba(30,41,59,0.98)', '#475569', 1);
  pushRoundRect(args, 1068, 524, 1094, 550, 13, '#ef4444');
  pushRoundRect(args, 1108, 524, 1134, 550, 13, '#f59e0b');
  pushRoundRect(args, 1148, 524, 1174, 550, 13, '#10b981');
  pushBoxedText(args, {
    x: 1196,
    y: 508,
    w: 530,
    h: 54,
    text: 'CareerWorkspace.tsx  •  Live IDE & Testy',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 21,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 1740, 512, 1964, 562, 20, 'rgba(16,185,129,0.22)', '#34d399', 2);
  pushBoxedText(args, {
    x: 1740,
    y: 512,
    w: 224,
    h: 50,
    text: '✓ 3/3 PASS',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });

  const ipadCode = [
    { ln: '01', t: '// Mission 002 — Build a Feature: Koszyk Zakupowy Klienta', c: '#64748b' },
    { ln: '02', t: 'export function calculateCartSummary(items, coupon) {', c: '#38bdf8' },
    { ln: '03', t: '  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);', c: '#e2e8f0' },
    { ln: '04', t: '  const discount = coupon === "FSDA20" ? subtotal * 0.20 : 0;', c: '#34d399' },
    { ln: '05', t: '  const shipping = subtotal - discount >= 200 ? 0 : 19.99;', c: '#fbbf24' },
    { ln: '06', t: '  return {', c: '#e2e8f0' },
    { ln: '07', t: '    subtotal: Number(subtotal.toFixed(2)),', c: '#c084fc' },
    { ln: '08', t: '    discount: Number(discount.toFixed(2)),', c: '#c084fc' },
    { ln: '09', t: '    total: Number((subtotal - discount + shipping).toFixed(2)),', c: '#34d399' },
    { ln: '10', t: '  };', c: '#e2e8f0' },
    { ln: '11', t: '}', c: '#38bdf8' },
  ];
  for (let i = 0; i < ipadCode.length; i++) {
    const cy = 604 + i * 54;
    if (i === 3 || i === 8) {
      pushRoundRect(args, 1060, cy - 4, 1968, cy + 46, 10, 'rgba(16,185,129,0.14)', 'none', 0);
    }
    pushBoxedText(args, {
      x: 1072,
      y: cy,
      w: 50,
      h: 42,
      text: ipadCode[i].ln,
      font: 'DejaVu-Sans-Mono',
      pointsize: 20,
      color: '#64748b',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 1130,
      y: cy,
      w: 825,
      h: 42,
      text: ipadCode[i].t,
      font: 'DejaVu-Sans-Mono-Bold',
      pointsize: 19,
      color: ipadCode[i].c,
      align: 'West',
    });
  }

  // Live Preview + Automated Unit Tests Box (Y=1224..1850)
  pushRoundRect(args, 1068, 1224, 1960, 1850, 22, 'rgba(2,6,23,0.95)', '#34d399', 2);
  pushBoxedText(args, {
    x: 1096,
    y: 1244,
    w: 840,
    h: 44,
    text: 'PODGLĄD NA ŻYWO & AUTOMATYCZNE TESTY JEDNOSTKOWE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
    align: 'West',
  });
  const testRows = [
    { t: '✓ Test 1: Oblicza subtotal = 300.00 zł dla 2 produktów w koszyku', c: '#34d399', y: 1310 },
    { t: '✓ Test 2: Nalicza rabat kuponu FSDA20 (-60 zł) i darmową dostawę', c: '#34d399', y: 1410 },
    { t: '✓ Test 3: Dolicza dostawę 19.99 zł dla zamówień poniżej 200 zł', c: '#34d399', y: 1510 },
    { t: '★ Code Review: Czysta funkcja (+250 XP • Dodano do Portfolio ✓)', c: '#fbbf24', y: 1610 },
  ];
  for (const tr of testRows) {
    pushRoundRect(args, 1096, tr.y, 1932, tr.y + 82, 14, 'rgba(15,23,42,0.94)', tr.c, 1);
    pushBoxedText(args, {
      x: 1116,
      y: tr.y,
      w: 796,
      h: 82,
      text: tr.t,
      font: 'DejaVu-Sans-Bold',
      pointsize: 19,
      color: '#f8fafc',
      align: 'West',
    });
  }
  pushBoxedText(args, {
    x: 1096,
    y: 1730,
    w: 836,
    h: 90,
    text: 'Ranga odblokowana: Junior Developer • Zlecenie zapisane w Portfolio.',
    font: 'DejaVu-Sans-Bold',
    pointsize: 20,
    color: '#38bdf8',
    align: 'West',
  });

  // 7 Simulators Hub inside Right Column (Y=1880..2500)
  pushRoundRect(args, 1068, 1880, 1960, 2500, 22, 'rgba(2,6,23,0.95)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 1096,
    y: 1900,
    w: 840,
    h: 44,
    text: '7 INTERAKTYWNYCH SYMULATORÓW INŻYNIERSKICH W PAKIECIE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#38bdf8',
    align: 'West',
  });
  const simGrid = [
    { name: '1. Developer Career 1.0', sub: 'Zlecenia klientów IT', col: '#fbbf24', x: 1096, y: 1964 },
    { name: '2. Terminal Bash & Git', sub: 'Commit, branch, merge', col: '#34d399', x: 1524, y: 1964 },
    { name: '3. Studio SQL (JOIN)', sub: 'PostgreSQL na żywo', col: '#38bdf8', x: 1096, y: 2134 },
    { name: '4. Studio REST API', sub: 'Requesty HTTP / JSON', col: '#818cf8', x: 1524, y: 2134 },
    { name: '5. Wizualizator Event Loop', sub: 'Call Stack & Promise', col: '#c084fc', x: 1096, y: 2304 },
    { name: '6. Live Coding & CV IT', sub: '14 wyzwań + Kreator CV', col: '#f472b6', x: 1524, y: 2304 },
  ];
  for (const sg of simGrid) {
    pushRoundRect(args, sg.x, sg.y, sg.x + 408, sg.y + 150, 18, 'rgba(15,23,42,0.95)', sg.col, 2);
    pushBoxedText(args, {
      x: sg.x + 20,
      y: sg.y + 24,
      w: 368,
      h: 44,
      text: sg.name,
      font: 'DejaVu-Sans-Bold',
      pointsize: 21,
      color: sg.col,
      align: 'West',
    });
    pushBoxedText(args, {
      x: sg.x + 20,
      y: sg.y + 80,
      w: 368,
      h: 40,
      text: sg.sub,
      font: 'DejaVu-Sans',
      pointsize: 19,
      color: '#e2e8f0',
      align: 'West',
    });
  }

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function renderIpadShot2Guides() {
  const bgPath = path.resolve('src/assets/images/fsda_promo_simulators_1794946797724.jpg');
  const outTmp = path.join(tmpDir, 'ipad-13-2-guides.png');
  const args = [
    bgPath,
    '-resize',
    '2048x2732^',
    '-gravity',
    'center',
    '-extent',
    '2048x2732',
    '-fill',
    'rgba(2,6,23,0.90)',
    '-draw',
    'rectangle 0,0 2048,2732',
  ];

  addIpadChrome(args, 4, '13 PORADNIKÓW • 0 ZŁ', '#38bdf8');

  // Header Banner (X=56..1992, Y=204..440)
  pushRoundRect(args, 56, 204, 1992, 440, 28, 'rgba(15,23,42,0.95)', '#34d399', 2);
  pushBoxedText(args, {
    x: 92,
    y: 228,
    w: 1860,
    h: 44,
    text: 'OTWARTA BAZA WIEDZY TECHNICZNEJ BEZ BARIER LOGOWANIA  •  /PORADNIKI & /BAZA-WIEDZY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 284,
    w: 1860,
    h: 64,
    text: '13 PORADNIKÓW EKSPERCKICH & ARCHITEKTURA FULL STACK',
    font: 'DejaVu-Sans-Bold',
    pointsize: 42,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 358,
    w: 1860,
    h: 48,
    text: 'Produkcyjne wzorce projektowe, schematy architektury, gotowe snippety kodu oraz bezpośrednie przejścia do symulatorów.',
    font: 'DejaVu-Sans',
    pointsize: 24,
    color: '#cbd5e1',
    align: 'West',
  });

  // 2-Column Grid of 6 Featured Engineering Guides (Y=468..2100)
  const guideCards = [
    {
      badge: 'PORADNIK 01  •  ARCHITEKTURA SYSTEMÓW',
      title1: 'Architektura Nowoczesnej Aplikacji',
      title2: 'Full Stack End-to-End (DNS, React, SQL)',
      desc1: 'Przepływ żądania od DNS/CDN, przez React 19 i API Gateway,',
      desc2: 'aż po transakcje PostgreSQL, cache Redis i kontenery Docker.',
      meta: '18 min czytania  •  Schematy + Kod  •  Moduł 01, 09, 10',
      col: '#38bdf8',
      x: 56,
      y: 468,
    },
    {
      badge: 'PORADNIK 02  •  SILNIK JAVASCRIPT V8',
      title1: 'JavaScript Event Loop, Call Stack,',
      title2: 'Kolejki Microtasks oraz Async/Await',
      desc1: 'Dlaczego jednowątkowy JS obsługuje tysiące połączeń oraz',
      desc2: 'jak unikać wycieków pamięci i blokowania głównego wątku UI.',
      meta: '15 min czytania  •  Wizualizator Event Loop  •  Moduł 04',
      col: '#818cf8',
      x: 1036,
      y: 468,
    },
    {
      badge: 'PORADNIK 03  •  FRONT-END & REACT 19',
      title1: 'Nowoczesny React 19, TypeScript,',
      title2: 'Custom Hooks i Zarządzanie Stanem',
      desc1: 'Kompozycja komponentów, optymalizacja renderowania,',
      desc2: 'Server Actions oraz bezpieczne typowanie danych i formularzy.',
      meta: '20 min czytania  •  Piaskownica React/TS  •  Moduł 06–08',
      col: '#34d399',
      x: 56,
      y: 1018,
    },
    {
      badge: 'PORADNIK 04  •  RELACYJNE BAZY DANYCH',
      title1: 'PostgreSQL & Prisma ORM: Relacje JOIN,',
      title2: 'Indeksy B-Tree oraz Transakcje ACID',
      desc1: 'Projektowanie schematów 3NF, analiza zapytań EXPLAIN ANALYZE',
      desc2: 'oraz eliminacja problemu N+1 w aplikacjach produkcyjnych.',
      meta: '22 min czytania  •  Interaktywne Studio SQL  •  Moduł 10',
      col: '#fbbf24',
      x: 1036,
      y: 1018,
    },
    {
      badge: 'PORADNIK 05  •  CYBERBEZPIECZEŃSTWO WEB',
      title1: 'OAuth 2.0, JWT, Sesje HttpOnly oraz',
      title2: 'Praktyczna Ochrona przed OWASP Top 10',
      desc1: 'Obrona przed XSS, CSRF, SQL Injection, bezpieczne hashowanie',
      desc2: 'haseł Argon2/bcrypt, nagłówki CSP oraz konfiguracja CORS.',
      meta: '17 min czytania  •  Checklista Security  •  Moduł 11',
      col: '#f472b6',
      x: 56,
      y: 1568,
    },
    {
      badge: 'PORADNIK 06  •  DEVOPS, TESTY & CI/CD',
      title1: 'Testy Jednostkowe Vitest, E2E Playwright,',
      title2: 'Kontenery Docker oraz GitHub Actions',
      desc1: 'Budowanie niezawodnych pipeline\'ów CI/CD, multi-stage Docker',
      desc2: 'oraz automatyczne wdrożenia Zero-Downtime na produkcję.',
      meta: '19 min czytania  •  Gotowe pliki Dockerfile & YAML  •  Moduł 13–14',
      col: '#c084fc',
      x: 1036,
      y: 1568,
    },
  ];

  for (const gc of guideCards) {
    pushRoundRect(args, gc.x, gc.y, gc.x + 956, gc.y + 520, 26, 'rgba(15,23,42,0.96)', gc.col, 2);
    pushRoundRect(args, gc.x, gc.y, gc.x + 18, gc.y + 520, 9, gc.col, 'none', 0);
    pushRoundRect(args, gc.x + 44, gc.y + 30, gc.x + 640, gc.y + 82, 22, 'rgba(2,6,23,0.9)', gc.col, 2);
    pushBoxedText(args, {
      x: gc.x + 44,
      y: gc.y + 30,
      w: 596,
      h: 52,
      text: gc.badge,
      font: 'DejaVu-Sans-Bold',
      pointsize: 19,
      color: gc.col,
    });
    pushBoxedText(args, {
      x: gc.x + 44,
      y: gc.y + 106,
      w: 880,
      h: 44,
      text: gc.title1,
      font: 'DejaVu-Sans-Bold',
      pointsize: 28,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: gc.x + 44,
      y: gc.y + 154,
      w: 880,
      h: 44,
      text: gc.title2,
      font: 'DejaVu-Sans-Bold',
      pointsize: 27,
      color: '#f1f5f9',
      align: 'West',
    });
    pushBoxedText(args, {
      x: gc.x + 44,
      y: gc.y + 234,
      w: 880,
      h: 38,
      text: gc.desc1,
      font: 'DejaVu-Sans',
      pointsize: 21,
      color: '#cbd5e1',
      align: 'West',
    });
    pushBoxedText(args, {
      x: gc.x + 44,
      y: gc.y + 278,
      w: 880,
      h: 38,
      text: gc.desc2,
      font: 'DejaVu-Sans',
      pointsize: 21,
      color: '#cbd5e1',
      align: 'West',
    });
    pushRoundRect(args, gc.x + 44, gc.y + 396, gc.x + 920, gc.y + 480, 18, 'rgba(2,6,23,0.92)', '#334155', 1);
    pushBoxedText(args, {
      x: gc.x + 68,
      y: gc.y + 396,
      w: 828,
      h: 84,
      text: gc.meta,
      font: 'DejaVu-Sans-Bold',
      pointsize: 19,
      color: gc.col,
      align: 'West',
    });
  }

  // Bottom Wide Banner: Open Knowledge Base + SM-2 Flashcards + Certificate (Y=2120..2532)
  pushRoundRect(args, 56, 2120, 1992, 2532, 28, 'rgba(30,27,75,0.96)', '#fbbf24', 3);
  pushBoxedText(args, {
    x: 96,
    y: 2152,
    w: 1850,
    h: 54,
    text: '12 PROJEKTÓW PORTFOLIO GITHUB  •  FISZKI SM-2  •  288 PYTAŃ QUIZOWYCH  •  CERTYFIKAT PDF',
    font: 'DejaVu-Sans-Bold',
    pointsize: 29,
    color: '#fbbf24',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 96,
    y: 2224,
    w: 1850,
    h: 48,
    text: 'Wszystkie 96 lekcji w /baza-wiedzy oraz 13 poradników eksperckich w /poradniki są dostępne od ręki bez wymogu logowania.',
    font: 'DejaVu-Sans',
    pointsize: 24,
    color: '#f1f5f9',
    align: 'West',
  });

  const bottomPills = [
    { t: '✓ 13 Poradników Eksperckich', c: '#34d399', x: 96 },
    { t: '✓ Developer Career 1.0', c: '#fbbf24', x: 566 },
    { t: '✓ Junior Roblox (43 Misje)', c: '#38bdf8', x: 1036 },
    { t: '✓ Imienny Certyfikat PDF', c: '#c084fc', x: 1506 },
  ];
  for (const bp of bottomPills) {
    pushRoundRect(args, bp.x, 2310, bp.x + 446, 2486, 22, 'rgba(2,6,23,0.92)', bp.c, 2);
    pushBoxedText(args, {
      x: bp.x + 16,
      y: 2310,
      w: 414,
      h: 176,
      text: bp.t,
      font: 'DejaVu-Sans-Bold',
      pointsize: 22,
      color: bp.c,
    });
  }

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

function renderIpadShot3Lesson() {
  const bgPath = path.resolve('src/assets/images/showcase_certificate_desk_1794679573054.jpg');
  const outTmp = path.join(tmpDir, 'ipad-13-3-lesson.png');
  const args = [
    bgPath,
    '-resize',
    '2048x2732^',
    '-gravity',
    'center',
    '-extent',
    '2048x2732',
    '-fill',
    'rgba(2,6,23,0.90)',
    '-draw',
    'rectangle 0,0 2048,2732',
  ];

  addIpadChrome(args, 1, 'SPLIT-VIEW IDE + TESTY', '#818cf8');

  // Top Lesson & Career Header Banner (X=56..1992, Y=204..432)
  pushRoundRect(args, 56, 204, 1992, 432, 28, 'rgba(15,23,42,0.95)', '#818cf8', 2);
  pushBoxedText(args, {
    x: 92,
    y: 226,
    w: 1380,
    h: 44,
    text: 'TRYB SPLIT-VIEW IPADOS  •  BRIEF KLIENTA + EDYTOR KODU 80% + PODGLĄD NA ŻYWO + TESTY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 20,
    color: '#818cf8',
    align: 'West',
  });
  pushRoundRect(args, 1520, 224, 1956, 276, 22, 'rgba(16,185,129,0.2)', '#34d399', 2);
  pushBoxedText(args, {
    x: 1520,
    y: 224,
    w: 436,
    h: 52,
    text: 'LEKTOR AUDIO PL/EN  •  +250 XP',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#34d399',
  });
  pushBoxedText(args, {
    x: 92,
    y: 284,
    w: 1860,
    h: 62,
    text: 'INTERAKTYWNY WARSZTAT KODOWANIA & CODE REVIEW NA ŻYWO',
    font: 'DejaVu-Sans-Bold',
    pointsize: 42,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 92,
    y: 356,
    w: 1860,
    h: 46,
    text: 'Po lewej: wiadomość od klienta, analogia z życia i podpowiedzi. Po prawej: edytor kodu, podgląd i automatyczne testy.',
    font: 'DejaVu-Sans',
    pointsize: 24,
    color: '#cbd5e1',
    align: 'West',
  });

  // Left Panel (X=56..860, Y=460..2532): Client Brief, Analogy, Graded Hints & Portfolio Skills
  pushRoundRect(args, 56, 460, 860, 2532, 28, 'rgba(15,23,42,0.96)', '#38bdf8', 2);
  pushRoundRect(args, 88, 492, 580, 542, 20, 'rgba(56,189,248,0.18)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 88,
    y: 492,
    w: 492,
    h: 50,
    text: '1. WIADOMOŚĆ OD KLIENTA (BRIEF)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#38bdf8',
  });
  pushBoxedText(args, {
    x: 88,
    y: 562,
    w: 740,
    h: 48,
    text: 'Mission 001 — Fix the Bug (Logowanie)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 27,
    color: '#ffffff',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 88,
    y: 618,
    w: 740,
    h: 36,
    text: 'Od: Anna Kowalska (Product Manager, FinTech Cloud)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 20,
    color: '#fbbf24',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 88,
    y: 668,
    w: 740,
    h: 36,
    text: '"Użytkownicy zgłaszają, że formularz logowania odrzuca',
    font: 'DejaVu-Sans',
    pointsize: 20,
    color: '#e2e8f0',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 88,
    y: 708,
    w: 740,
    h: 36,
    text: 'adresy e-mail z wielkimi literami oraz hasła o długości 8 znaków."',
    font: 'DejaVu-Sans',
    pointsize: 20,
    color: '#e2e8f0',
    align: 'West',
  });

  // Analogy Box inside Left Panel (Y=780..1120)
  pushRoundRect(args, 88, 780, 828, 1120, 22, 'rgba(2,6,23,0.92)', '#fbbf24', 2);
  pushBoxedText(args, {
    x: 116,
    y: 804,
    w: 684,
    h: 42,
    text: 'ANALOGIA Z ŻYCIA CODZIENNEGO',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#fbbf24',
    align: 'West',
  });
  const analogyLines = [
    'Walidacja formularza działa jak bramka na lotnisku:',
    '1. Najpierw usuwasz przypadkowe spacje (.trim()),',
    '2. Ujednolicasz wielkość liter (.toLowerCase()),',
    '3. Sprawdzasz dokument (długość hasła >= 8 znaków).',
  ];
  for (let i = 0; i < analogyLines.length; i++) {
    pushBoxedText(args, {
      x: 116,
      y: 864 + i * 54,
      w: 684,
      h: 44,
      text: analogyLines[i],
      font: 'DejaVu-Sans',
      pointsize: 20,
      color: '#f1f5f9',
      align: 'West',
    });
  }

  // Graded Hints 1-3 inside Left Panel (Y=1152..1820)
  pushRoundRect(args, 88, 1152, 828, 1820, 22, 'rgba(2,6,23,0.92)', '#818cf8', 2);
  pushBoxedText(args, {
    x: 116,
    y: 1176,
    w: 684,
    h: 42,
    text: 'STOPNIOWANE PODPOWIEDZI MENTORA (1 / 2 / 3)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#818cf8',
    align: 'West',
  });
  const hints = [
    {
      h1: 'Podpowiedź 1: Sprawdź operator porównania',
      h2: 'długości hasła (użyj >= 8 zamiast > 8).',
      c: '#38bdf8',
      y: 1244,
    },
    {
      h1: 'Podpowiedź 2: Wywołaj email.trim().toLowerCase()',
      h2: 'przed sprawdzeniem obecności znaku "@".',
      c: '#818cf8',
      y: 1424,
    },
    {
      h1: 'Podpowiedź 3: Zwróć obiekt { valid: true, email }',
      h2: 'gdy oba warunki walidacji są spełnione.',
      c: '#34d399',
      y: 1604,
    },
  ];
  for (const ht of hints) {
    pushRoundRect(args, 116, ht.y, 800, ht.y + 156, 18, 'rgba(15,23,42,0.95)', ht.c, 2);
    pushBoxedText(args, {
      x: 140,
      y: ht.y + 28,
      w: 636,
      h: 44,
      text: ht.h1,
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: '#ffffff',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 140,
      y: ht.y + 82,
      w: 636,
      h: 44,
      text: ht.h2,
      font: 'DejaVu-Sans',
      pointsize: 19,
      color: '#cbd5e1',
      align: 'West',
    });
  }

  // Code Review & Skills Earned Box (Y=1852..2500)
  pushRoundRect(args, 88, 1852, 828, 2500, 22, 'rgba(2,6,23,0.92)', '#34d399', 2);
  pushBoxedText(args, {
    x: 116,
    y: 1878,
    w: 684,
    h: 42,
    text: 'PODSUMOWANIE CODE REVIEW & PORTFOLIO',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
    align: 'West',
  });
  const reviewItems = [
    '✓ Walidacja brzegowa (8 znaków) naprawiona',
    '✓ Normalizacja adresu e-mail (trim + lowercase)',
    '✓ Zaliczone 3/3 automatyczne testy jednostkowe',
    '✓ Zdobyte umiejętności: JS Validation, Debugging',
    '✓ Nagroda: +150 XP + Wpis w Portfolio Kariery',
  ];
  for (let i = 0; i < reviewItems.length; i++) {
    const ry = 1948 + i * 102;
    pushRoundRect(args, 116, ry, 800, ry + 84, 14, 'rgba(15,23,42,0.95)', '#334155', 1);
    pushBoxedText(args, {
      x: 140,
      y: ry,
      w: 636,
      h: 84,
      text: reviewItems[i],
      font: 'DejaVu-Sans-Bold',
      pointsize: 20,
      color: i === 4 ? '#fbbf24' : '#34d399',
      align: 'West',
    });
  }

  // Right Panel (X=892..1992, Y=460..2532): Code Editor + Live Component Preview + Automated Test Suite
  pushRoundRect(args, 892, 460, 1992, 2532, 28, 'rgba(15,23,42,0.97)', '#34d399', 3);
  pushRoundRect(args, 892, 460, 1992, 542, 28, 'rgba(30,41,59,0.98)', '#475569', 1);
  pushRoundRect(args, 924, 488, 950, 514, 13, '#ef4444');
  pushRoundRect(args, 964, 488, 990, 514, 13, '#f59e0b');
  pushRoundRect(args, 1004, 488, 1030, 514, 13, '#10b981');
  pushBoxedText(args, {
    x: 1056,
    y: 472,
    w: 620,
    h: 54,
    text: 'validateLoginForm.js  •  Edytor Kodu + Sandbox',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 21,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 1700, 476, 1960, 526, 20, '#10b981', '#a7f3d0', 2);
  pushBoxedText(args, {
    x: 1700,
    y: 476,
    w: 260,
    h: 50,
    text: '▶ URUCHOM TESTY',
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: '#020617',
  });

  const rightCode = [
    { ln: '01', t: '// Mission 001 — Fix the Bug: Walidacja formularza logowania', c: '#64748b' },
    { ln: '02', t: 'export function validateLoginForm(rawEmail, password) {', c: '#38bdf8' },
    { ln: '03', t: '  const email = String(rawEmail || "").trim().toLowerCase();', c: '#34d399' },
    { ln: '04', t: '  const isEmailOk = email.includes("@") && email.includes(".");', c: '#e2e8f0' },
    { ln: '05', t: '  // Naprawiony warunek brzegowy: >= 8 zamiast > 8', c: '#fbbf24' },
    { ln: '06', t: '  const isPassOk = typeof password === "string" && password.length >= 8;', c: '#34d399' },
    { ln: '07', t: '  if (!isEmailOk || !isPassOk) {', c: '#c084fc' },
    { ln: '08', t: '    return { valid: false, error: "Błędny e-mail lub hasło (< 8 znaków)" };', c: '#f472b6' },
    { ln: '09', t: '  }', c: '#c084fc' },
    { ln: '10', t: '  return { valid: true, email, error: null };', c: '#34d399' },
    { ln: '11', t: '}', c: '#38bdf8' },
  ];
  for (let i = 0; i < rightCode.length; i++) {
    const cy = 568 + i * 56;
    if (i === 2 || i === 5 || i === 9) {
      pushRoundRect(args, 916, cy - 4, 1968, cy + 48, 10, 'rgba(16,185,129,0.15)', 'none', 0);
    }
    pushBoxedText(args, {
      x: 928,
      y: cy,
      w: 50,
      h: 44,
      text: rightCode[i].ln,
      font: 'DejaVu-Sans-Mono',
      pointsize: 20,
      color: '#64748b',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 986,
      y: cy,
      w: 970,
      h: 44,
      text: rightCode[i].t,
      font: 'DejaVu-Sans-Mono-Bold',
      pointsize: 19,
      color: rightCode[i].c,
      align: 'West',
    });
  }

  // Live UI Preview Panel inside Right Column (Y=1204..1790)
  pushRoundRect(args, 924, 1204, 1960, 1790, 22, 'rgba(2,6,23,0.95)', '#38bdf8', 2);
  pushBoxedText(args, {
    x: 956,
    y: 1226,
    w: 970,
    h: 42,
    text: 'PODGLĄD KOMPONENTU KLIENTA NA ŻYWO (FINTECH CLOUD LOGIN)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#38bdf8',
    align: 'West',
  });
  pushRoundRect(args, 964, 1290, 1920, 1384, 16, 'rgba(15,23,42,0.96)', '#34d399', 2);
  pushBoxedText(args, {
    x: 990,
    y: 1290,
    w: 910,
    h: 94,
    text: 'E-mail: Anna.Kowalska@FinTech.pl  ->  anna.kowalska@fintech.pl ✓',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 19,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 964, 1408, 1920, 1502, 16, 'rgba(15,23,42,0.96)', '#34d399', 2);
  pushBoxedText(args, {
    x: 990,
    y: 1408,
    w: 910,
    h: 94,
    text: 'Hasło:  •••••••• (8 znaków)       ->  długość >= 8: POPRAWNE ✓',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 19,
    color: '#e2e8f0',
    align: 'West',
  });
  pushRoundRect(args, 964, 1532, 1920, 1756, 18, 'rgba(16,185,129,0.16)', '#34d399', 2);
  pushBoxedText(args, {
    x: 996,
    y: 1554,
    w: 900,
    h: 52,
    text: '✓ STATUS LOGOWANIA: 200 OK — FORMULARZ DZIAŁA!',
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#34d399',
    align: 'West',
  });
  pushBoxedText(args, {
    x: 996,
    y: 1620,
    w: 900,
    h: 100,
    text: 'Wynik: { valid: true, email: "anna.kowalska@fintech.pl", error: null }',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 19,
    color: '#ffffff',
    align: 'West',
  });

  // Automated Test Runner Results inside Right Column (Y=1822..2500)
  pushRoundRect(args, 924, 1822, 1960, 2500, 22, 'rgba(2,6,23,0.95)', '#34d399', 2);
  pushBoxedText(args, {
    x: 956,
    y: 1846,
    w: 970,
    h: 44,
    text: 'RZECZYWISTE AUTOMATYCZNE TESTY JEDNOSTKOWE (3/3 ZALICZONE)',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#34d399',
    align: 'West',
  });

  const assertions = [
    {
      title: 'PASS  Test #1: Akceptuje poprawne hasło o długości 8 znaków',
      detail: 'expect(validateLoginForm("dev@fsda.tech", "Secret12").valid).toBe(true)',
      y: 1914,
    },
    {
      title: 'PASS  Test #2: Normalizuje wielkie litery i spacje w adresie e-mail',
      detail: 'expect(validateLoginForm(" Anna@FSDA.tech ", "Secret12").email).toBe("anna@fsda.tech")',
      y: 2096,
    },
    {
      title: 'PASS  Test #3: Odrzuca zbyt krótkie hasło (< 8 znaków) i zwraca błąd',
      detail: 'expect(validateLoginForm("dev@fsda.tech", "12345").valid).toBe(false)',
      y: 2278,
    },
  ];
  for (const as of assertions) {
    pushRoundRect(args, 956, as.y, 1928, as.y + 158, 16, 'rgba(15,23,42,0.96)', '#34d399', 2);
    pushBoxedText(args, {
      x: 984,
      y: as.y + 22,
      w: 920,
      h: 44,
      text: as.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 21,
      color: '#34d399',
      align: 'West',
    });
    pushBoxedText(args, {
      x: 984,
      y: as.y + 82,
      w: 920,
      h: 44,
      text: as.detail,
      font: 'DejaVu-Sans-Mono-Bold',
      pointsize: 18,
      color: '#cbd5e1',
      align: 'West',
    });
  }

  args.push(`PNG24:${outTmp}`);
  execFileSync('convert', args, { stdio: 'inherit' });
  return outTmp;
}

const iphoneRenderers = [
  { slug: '1-landing', render: renderIphoneShot1Landing },
  { slug: '2-map', render: renderIphoneShot2MapAndCareer },
  { slug: '3-lesson', render: renderIphoneShot3LessonAndRoblox },
  { slug: '4-guides', render: renderIphoneShot4GuidesAndSimulators },
];

const targetSpecs = [
  { prefix: 'iphone-67', width: 1290, height: 2796 },
  { prefix: 'iphone-63', width: 1206, height: 2622 },
  { prefix: 'iphone-61', width: 1179, height: 2556 },
];

for (const item of iphoneRenderers) {
  const tmpPng = item.render();
  const decoded = decodePngToRgb(fs.readFileSync(tmpPng));

  for (const spec of targetSpecs) {
    const outName = `${spec.prefix}-${item.slug}.png`;
    const outPath = path.join(appStoreDir, outName);
    const pngBuf = resizeRgbToOpaquePng(decoded, spec.width, spec.height);
    fs.writeFileSync(outPath, pngBuf);
    console.log(`Generated ${outName} (${spec.width}x${spec.height} RGB colorType=${pngBuf[25]}, ${pngBuf.length} bytes)`);
  }
}

const ipadRenderers = [
  { slug: '1-landing', render: renderIpadShot1Landing },
  { slug: '2-guides', render: renderIpadShot2Guides },
  { slug: '3-lesson', render: renderIpadShot3Lesson },
];

for (const item of ipadRenderers) {
  const tmpPng = item.render();
  const decoded = decodePngToRgb(fs.readFileSync(tmpPng));
  const outName = `ipad-13-${item.slug}.png`;
  const outPath = path.join(appStoreDir, outName);
  const pngBuf = resizeRgbToOpaquePng(decoded, 2048, 2732);
  fs.writeFileSync(outPath, pngBuf);
  console.log(`Generated ${outName} (2048x2732 RGB colorType=${pngBuf[25]}, ${pngBuf.length} bytes)`);
}
