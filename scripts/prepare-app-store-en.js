import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const APP_STORE_DIR = path.join(ROOT, 'public', 'app-store');
const EN_DIR = path.join(APP_STORE_DIR, 'en');
const EXPO_APP_JSON = path.join(ROOT, 'expo-mobile-app', 'app.json');
const EN_ZIP_OUT = path.join(ROOT, 'public', 'fullstack-academy-app-store-en.zip');

const FONTS = {
  regular: 'DejaVu-Sans',
  bold: 'DejaVu-Sans-Bold',
  mono: 'DejaVu-Sans-Mono',
  monoBold: 'DejaVu-Sans-Mono-Bold',
};

const BG = {
  heroVertical: path.join(ROOT, 'src', 'assets', 'images', 'fb_story_vertical_fsda_1796139962142.jpg'),
  studioCoding: path.join(ROOT, 'src', 'assets', 'images', 'dark_studio_coding_1794680584416.jpg'),
  robloxJunior: path.join(ROOT, 'src', 'assets', 'images', 'fb_post_square_kids_roblox_1796139959615.jpg'),
  simulators: path.join(ROOT, 'src', 'assets', 'images', 'fsda_promo_simulators_1794946797724.jpg'),
  certificate: path.join(ROOT, 'src', 'assets', 'images', 'showcase_certificate_desk_1794679573054.jpg'),
};

const expoCfg = JSON.parse(fs.readFileSync(EXPO_APP_JSON, 'utf8'));
const APP_VERSION = expoCfg?.expo?.version || '3.2.5';
const IOS_BUILD = String(expoCfg?.expo?.ios?.buildNumber || '18');
const BUNDLE_ID = expoCfg?.expo?.ios?.bundleIdentifier || 'com.fullstackacademy.app';

// ---- Pure-Node CRC32 + Opaque 24-bit RGB PNG (colorType=2) encoder/resizer ----
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodeRgbPng(width, height, rgbBuffer) {
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgbBuffer.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth 8
  ihdr[9] = 2; // Truecolor RGB (no alpha channel — required by App Store Connect)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngToRgb(pngPath) {
  const buf = fs.readFileSync(pngPath);
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 2;
  const idatChunks = [];
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const recon = Buffer.alloc(height * stride);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const dstStart = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const val = raw[rowStart + x];
      const a = x >= bpp ? recon[dstStart + x - bpp] : 0;
      const b = y > 0 ? recon[dstStart - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[dstStart - stride + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + a) & 0xff;
      else if (filter === 2) out = (val + b) & 0xff;
      else if (filter === 3) out = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paethPredictor(a, b, c)) & 0xff;
      recon[dstStart + x] = out;
    }
  }

  if (bpp === 3) {
    return { width, height, rgb: recon };
  }

  const rgb = Buffer.alloc(width * height * 3);
  for (let i = 0, j = 0; i < recon.length; i += 4, j += 3) {
    rgb[j] = recon[i];
    rgb[j + 1] = recon[i + 1];
    rgb[j + 2] = recon[i + 2];
  }
  return { width, height, rgb };
}

function resizeRgbPng(srcPath, dstPath, dstW, dstH) {
  const { width: srcW, height: srcH, rgb: src } = decodePngToRgb(srcPath);
  if (srcW === dstW && srcH === dstH) {
    fs.writeFileSync(dstPath, encodeRgbPng(dstW, dstH, src));
    return;
  }

  const dst = Buffer.alloc(dstW * dstH * 3);
  for (let y = 0; y < dstH; y += 1) {
    const fy = ((y + 0.5) * srcH) / dstH - 0.5;
    const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(fy)));
    const y1 = Math.max(0, Math.min(srcH - 1, y0 + 1));
    const wy = Math.max(0, Math.min(1, fy - y0));

    for (let x = 0; x < dstW; x += 1) {
      const fx = ((x + 0.5) * srcW) / dstW - 0.5;
      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(fx)));
      const x1 = Math.max(0, Math.min(srcW - 1, x0 + 1));
      const wx = Math.max(0, Math.min(1, fx - x0));

      const i00 = (y0 * srcW + x0) * 3;
      const i10 = (y0 * srcW + x1) * 3;
      const i01 = (y1 * srcW + x0) * 3;
      const i11 = (y1 * srcW + x1) * 3;
      const o = (y * dstW + x) * 3;

      for (let ch = 0; ch < 3; ch += 1) {
        const top = src[i00 + ch] * (1 - wx) + src[i10 + ch] * wx;
        const bot = src[i01 + ch] * (1 - wx) + src[i11 + ch] * wx;
        dst[o + ch] = Math.round(top * (1 - wy) + bot * wy);
      }
    }
  }

  fs.writeFileSync(dstPath, encodeRgbPng(dstW, dstH, dst));
}

function runConvert(args) {
  execFileSync('convert', args, { stdio: 'inherit' });
}

function makeBackdrop(srcImage, width, height, outPath, darkOverlay = 'rgba(2,6,23,0.78)', blur = '0x8') {
  runConvert([
    srcImage,
    '-resize', `${width}x${height}^`,
    '-gravity', 'center',
    '-extent', `${width}x${height}`,
    '-blur', blur,
    '-fill', darkOverlay,
    '-colorize', '76%',
    '-background', '#020617',
    '-alpha', 'remove',
    '-alpha', 'off',
    `PNG24:${outPath}`,
  ]);
}

function makeCroppedImage(srcImage, width, height, outPath, radius = 24) {
  const maskArgs = [
    srcImage,
    '-resize', `${width}x${height}^`,
    '-gravity', 'center',
    '-extent', `${width}x${height}`,
    '(',
    '+clone',
    '-alpha', 'extract',
    '-draw', `fill black polygon 0,0 0,${radius} ${radius},0 fill white circle ${radius},${radius} ${radius},0`,
    '(', '+clone', '-flip', ')', '-compose', 'Multiply', '-composite',
    '(', '+clone', '-flop', ')', '-compose', 'Multiply', '-composite',
    ')',
    '-alpha', 'off',
    '-compose', 'CopyOpacity',
    '-composite',
    outPath,
  ];
  runConvert(maskArgs);
}

function addText(args, x, y, text, {
  font = FONTS.regular,
  size = 32,
  fill = '#ffffff',
  gravity = 'NorthWest',
} = {}) {
  const escaped = String(text).replace(/%/g, '%%');
  args.push('-gravity', gravity, '-font', font, '-pointsize', String(size), '-fill', fill, '-annotate', `+${x}+${y}`, escaped);
}

function addRect(args, x1, y1, x2, y2, {
  fill = '#0f172a',
  stroke = 'none',
  strokeWidth = 0,
  radius = 24,
} = {}) {
  args.push('-fill', fill, '-stroke', stroke, '-strokewidth', String(strokeWidth), '-draw', `roundrectangle ${x1},${y1} ${x2},${y2} ${radius},${radius}`);
  args.push('-stroke', 'none', '-strokewidth', '0');
}

function addPill(args, x, y, w, h, label, {
  fill = 'rgba(79,70,229,0.28)',
  stroke = '#6366f1',
  textColor = '#c7d2fe',
  fontSize = 24,
  textXOffset = 24,
  textYOffset = 14,
} = {}) {
  addRect(args, x, y, x + w, y + h, { fill, stroke, strokeWidth: 2, radius: Math.floor(h / 2) });
  addText(args, x + textXOffset, y + textYOffset, label, { font: FONTS.bold, size: fontSize, fill: textColor });
}

function addPhoneStatusBar(args, width, timeStr = '9:41') {
  addText(args, 72, 42, timeStr, { font: FONTS.bold, size: 32, fill: '#f8fafc' });
  addRect(args, Math.floor(width / 2) - 145, 32, Math.floor(width / 2) + 145, 92, {
    fill: '#020617',
    stroke: '#1e293b',
    strokeWidth: 2,
    radius: 30,
  });
  addText(args, width - 270, 44, '5G   100%', { font: FONTS.bold, size: 28, fill: '#cbd5e1' });
}

function addBrandHeader(args, x, y, subtitle = `v${APP_VERSION} • Free Open Edition`) {
  addRect(args, x, y, x + 76, y + 76, { fill: '#4f46e5', stroke: '#818cf8', strokeWidth: 2, radius: 22 });
  addText(args, x + 15, y + 20, '</>', { font: FONTS.monoBold, size: 30, fill: '#ffffff' });
  addText(args, x + 98, y + 4, 'Full Stack Academy', { font: FONTS.bold, size: 36, fill: '#ffffff' });
  addText(args, x + 98, y + 48, subtitle, { font: FONTS.regular, size: 22, fill: '#94a3b8' });
}

function ensureOpaqueRgb24(pngPath) {
  const { width, height, rgb } = decodePngToRgb(pngPath);
  fs.writeFileSync(pngPath, encodeRgbPng(width, height, rgb));
}

// ---- iPhone 6.7" (1290x2796) English Master Screens ----
function renderIphone1Landing(tmpDir, outPath) {
  const W = 1290;
  const H = 2796;
  const bgPath = path.join(tmpDir, 'en-ip1-bg.png');
  const thumbPath = path.join(tmpDir, 'en-ip1-thumb.png');
  makeBackdrop(BG.heroVertical, W, H, bgPath, 'rgba(2,6,23,0.78)', '0x12');
  makeCroppedImage(BG.studioCoding, 1130, 340, thumbPath, 34);

  const args = [bgPath];
  addPhoneStatusBar(args, W);

  addPill(args, 68, 134, 670, 56, '100% FREE OPEN EDITION • NO PAYWALLS', {
    fill: 'rgba(16,185,129,0.22)',
    stroke: '#34d399',
    textColor: '#a7f3d0',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 15,
  });

  addText(args, 68, 224, 'Learn Full-Stack Coding.', { font: FONTS.bold, size: 70, fill: '#ffffff' });
  addText(args, 68, 308, 'Build Real Projects.', { font: FONTS.bold, size: 70, fill: '#38bdf8' });
  addText(args, 68, 404, '96 lessons, 30 Debug Lab bugs, Career Simulator 1.0,', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });
  addText(args, 68, 444, 'Roblox Studio 3D & 7 interactive sandboxes — all $0.', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });

  // Phone UI Frame
  addRect(args, 50, 520, W - 50, H - 72, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 52 });
  addBrandHeader(args, 86, 566, `v${APP_VERSION} • iOS & iPadOS • EN / PL`);
  addPill(args, W - 270, 580, 184, 52, 'FREE • $0', {
    fill: 'rgba(16,185,129,0.2)',
    stroke: '#10b981',
    textColor: '#6ee7b7',
    fontSize: 23,
    textXOffset: 30,
    textYOffset: 12,
  });

  // Studio visual card
  args.push(thumbPath, '-geometry', '+80+678', '-composite');
  addRect(args, 80, 678, 1210, 1018, { fill: 'rgba(2,6,23,0.44)', stroke: '#334155', strokeWidth: 2, radius: 34 });
  addPill(args, 114, 712, 410, 48, 'REAL CODE • ZERO BOILERPLATE', {
    fill: 'rgba(15,23,42,0.86)',
    stroke: '#38bdf8',
    textColor: '#bae6fd',
    fontSize: 20,
    textXOffset: 22,
    textYOffset: 12,
  });
  addText(args, 114, 792, 'Code Inside Your Phone or iPad', { font: FONTS.bold, size: 44, fill: '#ffffff' });
  addText(args, 114, 854, '80% pre-built code scaffolding + instant unit tests +', { font: FONTS.regular, size: 26, fill: '#e2e8f0' });
  addText(args, 114, 892, 'built-in English & Polish audio narrator for every lesson.', { font: FONTS.regular, size: 26, fill: '#e2e8f0' });
  addPill(args, 114, 944, 336, 48, 'Start Learning Free  ->', {
    fill: '#4f46e5',
    stroke: '#818cf8',
    textColor: '#ffffff',
    fontSize: 22,
    textXOffset: 28,
    textYOffset: 11,
  });
  addPill(args, 470, 944, 310, 48, 'Guest Mode Ready', {
    fill: 'rgba(15,23,42,0.85)',
    stroke: '#475569',
    textColor: '#e2e8f0',
    fontSize: 22,
    textXOffset: 34,
    textYOffset: 11,
  });

  // 4 Key Metric Cards
  const stats = [
    { x: 80, y: 1054, val: '96 Lessons', sub: '15 full-stack modules', accent: '#38bdf8' },
    { x: 660, y: 1054, val: '30 Debug Bugs', sub: 'Debug Lab + smart hints', accent: '#f59e0b' },
    { x: 80, y: 1216, val: 'Career Sim 1.0', sub: 'Virtual software house', accent: '#34d399' },
    { x: 660, y: 1216, val: '43 Missions', sub: 'Junior & Roblox 3D', accent: '#c084fc' },
  ];
  for (const s of stats) {
    addRect(args, s.x, s.y, s.x + 550, s.y + 138, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 26 });
    addRect(args, s.x + 22, s.y + 24, s.x + 34, s.y + 114, { fill: s.accent, radius: 6 });
    addText(args, s.x + 54, s.y + 24, s.val, { font: FONTS.bold, size: 38, fill: '#ffffff' });
    addText(args, s.x + 54, s.y + 80, s.sub, { font: FONTS.regular, size: 24, fill: '#94a3b8' });
  }

  // Live Interactive IDE Preview Card
  addRect(args, 80, 1390, 1210, 1986, { fill: '#020617', stroke: '#334155', strokeWidth: 2, radius: 30 });
  addRect(args, 80, 1390, 1210, 1468, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 30 });
  addText(args, 114, 1412, 'LIVE CODE SANDBOX • PriceBadge.tsx', { font: FONTS.monoBold, size: 24, fill: '#38bdf8' });
  addPill(args, 944, 1406, 236, 46, '3/3 Tests Pass', {
    fill: 'rgba(16,185,129,0.2)',
    stroke: '#10b981',
    textColor: '#6ee7b7',
    fontSize: 21,
    textXOffset: 24,
    textYOffset: 10,
  });

  const codeLines = [
    { t: 'export function formatDiscount(price: number, pct: number) {', c: '#93c5fd' },
    { t: '  const safePct = Math.min(Math.max(pct, 0), 90);', c: '#e2e8f0' },
    { t: '  const finalPrice = +(price * (1 - safePct / 100)).toFixed(2);', c: '#34d399' },
    { t: '  return `$${finalPrice.toFixed(2)} USD`;', c: '#fcd34d' },
    { t: '}', c: '#93c5fd' },
    { t: '', c: '#e2e8f0' },
    { t: '// Automated Unit Verification:', c: '#64748b' },
    { t: 'PASS  formatDiscount(100, 20) === "$80.00 USD"', c: '#34d399' },
    { t: 'PASS  formatDiscount(50, 0)   === "$50.00 USD"', c: '#34d399' },
    { t: 'PASS  clamps discount above 90% safely', c: '#34d399' },
  ];
  let cy = 1498;
  for (const line of codeLines) {
    if (line.t) addText(args, 114, cy, line.t, { font: FONTS.mono, size: 24, fill: line.c });
    cy += 44;
  }

  // Bottom Highlights Strip
  addRect(args, 80, 2022, 1210, 2348, { fill: '#111c33', stroke: '#312e81', strokeWidth: 2, radius: 30 });
  addText(args, 114, 2054, 'What You Unlock From Day One', { font: FONTS.bold, size: 34, fill: '#ffffff' });
  const bullets = [
    '• 15 Modules: HTML, CSS, JS, TypeScript, React, Node.js, SQL, Docker',
    '• 7 Simulators: Bash/Git, SQL Studio, REST API, Event Loop, Interviews',
    '• 13 Engineering Guides + 12 GitHub Portfolio Projects + PDF Certificate',
    '• Optional Cloud Sync (Apple, Google or Email) — learn offline too',
  ];
  let by = 2116;
  for (const b of bullets) {
    addText(args, 114, by, b, { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
    by += 52;
  }

  // Bottom Tab Bar
  addRect(args, 80, 2394, 1210, 2504, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 28 });
  const tabs = ['Home', 'Roadmap', 'Debug Lab', 'Career', 'Simulators'];
  tabs.forEach((tab, idx) => {
    const tx = 114 + idx * 218;
    if (idx === 0) {
      addRect(args, tx - 16, 2412, tx + 168, 2486, { fill: '#4f46e5', radius: 20 });
    }
    addText(args, tx + 10, 2434, tab, {
      font: idx === 0 ? FONTS.bold : FONTS.regular,
      size: 25,
      fill: idx === 0 ? '#ffffff' : '#94a3b8',
    });
  });

  // Footer
  addText(args, 88, 2556, 'fsda.tech  •  iPhone & iPad  •  No Subscription Required', {
    font: FONTS.bold,
    size: 27,
    fill: '#94a3b8',
  });
  addRect(args, Math.floor(W / 2) - 180, H - 36, Math.floor(W / 2) + 180, H - 22, { fill: '#475569', radius: 7 });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

function renderIphone2CareerMap(tmpDir, outPath) {
  const W = 1290;
  const H = 2796;
  const bgPath = path.join(tmpDir, 'en-ip2-bg.png');
  makeBackdrop(BG.studioCoding, W, H, bgPath, 'rgba(2,6,23,0.82)', '0x12');

  const args = [bgPath];
  addPhoneStatusBar(args, W);

  addPill(args, 68, 134, 590, 56, 'VIRTUAL SOFTWARE HOUSE • CAREER 1.0', {
    fill: 'rgba(16,185,129,0.22)',
    stroke: '#34d399',
    textColor: '#a7f3d0',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 15,
  });

  addText(args, 68, 224, 'Developer Career', { font: FONTS.bold, size: 70, fill: '#ffffff' });
  addText(args, 68, 308, '& 15-Module Roadmap', { font: FONTS.bold, size: 70, fill: '#34d399' });
  addText(args, 68, 404, 'Solve realistic client tickets, pass senior PR reviews,', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });
  addText(args, 68, 444, 'and climb from Intern to Junior Full-Stack Engineer.', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });

  addRect(args, 50, 520, W - 50, H - 72, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 52 });
  addBrandHeader(args, 86, 566, 'Developer Career Simulator 1.0');

  // Career Level Card
  addRect(args, 80, 676, 1210, 916, { fill: '#111c33', stroke: '#34d399', strokeWidth: 2, radius: 30 });
  addText(args, 114, 708, 'Current Rank: Junior Developer I', { font: FONTS.bold, size: 36, fill: '#ffffff' });
  addText(args, 114, 758, 'XP: 4,250 / 5,000  •  PR Approval Rate: 94%  •  Streak: 12 Days', { font: FONTS.regular, size: 24, fill: '#a7f3d0' });
  addRect(args, 114, 814, 1170, 842, { fill: '#020617', stroke: '#1e293b', strokeWidth: 2, radius: 14 });
  addRect(args, 114, 814, 990, 842, { fill: '#10b981', radius: 14 });
  addText(args, 114, 862, 'Intern  --->  Junior I (Active)  --->  Junior II  --->  Mid Full-Stack', { font: FONTS.bold, size: 22, fill: '#94a3b8' });

  // Client Tickets Section
  addText(args, 86, 954, 'Active Client Sprint Tickets (Jira-Style)', { font: FONTS.bold, size: 34, fill: '#ffffff' });

  const tickets = [
    {
      y: 1012,
      code: 'TICKET #104 • FINTECH CLOUD',
      title: 'Fix Checkout Tax Rounding & Promo Code Edge Case',
      meta: 'Client: Anna Smith  •  TypeScript + Vitest  •  +250 XP',
      badge: 'PR MERGED',
      badgeColor: '#10b981',
      badgeBg: 'rgba(16,185,129,0.2)',
    },
    {
      y: 1218,
      code: 'TICKET #108 • PIXELSTORE',
      title: 'Build Accessible Product Filter & Debounced Search',
      meta: 'Client: Mark Davis  •  React 19 + Tailwind  •  +320 XP',
      badge: 'IN REVIEW',
      badgeColor: '#38bdf8',
      badgeBg: 'rgba(56,189,248,0.2)',
    },
    {
      y: 1424,
      code: 'TICKET #112 • NORDICHOME API',
      title: 'Optimize PostgreSQL Order History Query & Pagination',
      meta: 'Client: Claire Wilson  •  Node.js + SQL  •  +400 XP',
      badge: 'NEW BRIEF',
      badgeColor: '#f59e0b',
      badgeBg: 'rgba(245,158,11,0.2)',
    },
  ];

  for (const t of tickets) {
    addRect(args, 80, t.y, 1210, t.y + 182, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 26 });
    addText(args, 114, t.y + 24, t.code, { font: FONTS.monoBold, size: 22, fill: '#818cf8' });
    addPill(args, 954, t.y + 18, 224, 44, t.badge, {
      fill: t.badgeBg,
      stroke: t.badgeColor,
      textColor: '#ffffff',
      fontSize: 19,
      textXOffset: 30,
      textYOffset: 10,
    });
    addText(args, 114, t.y + 72, t.title, { font: FONTS.bold, size: 29, fill: '#ffffff' });
    addText(args, 114, t.y + 124, t.meta, { font: FONTS.regular, size: 23, fill: '#94a3b8' });
  }

  // 15-Module Full-Stack Curriculum Map
  addText(args, 86, 1650, 'Complete 15-Module Full-Stack Curriculum (96 Lessons)', { font: FONTS.bold, size: 33, fill: '#ffffff' });

  const stages = [
    { y: 1712, num: '01–04', title: 'Web Foundations: HTML5, CSS Grid/Flex, Responsive UI', status: '24 Lessons', color: '#38bdf8' },
    { y: 1852, num: '05–08', title: 'Modern JavaScript ES2025, Async/Await & TypeScript', status: '26 Lessons', color: '#fbbf24' },
    { y: 1992, num: '09–11', title: 'React 19 Hooks, State Architecture & Testing', status: '22 Lessons', color: '#818cf8' },
    { y: 2132, num: '12–13', title: 'Node.js REST APIs, Auth Security & SQL Databases', status: '14 Lessons', color: '#34d399' },
    { y: 2272, num: '14–15', title: 'Git Workflows, Docker, CI/CD & Production Deploy', status: '10 Lessons', color: '#f472b6' },
  ];

  for (const st of stages) {
    addRect(args, 80, st.y, 1210, st.y + 118, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 24 });
    addRect(args, 104, st.y + 24, 272, st.y + 94, { fill: 'rgba(15,23,42,0.9)', stroke: st.color, strokeWidth: 2, radius: 18 });
    addText(args, 122, st.y + 45, `MOD ${st.num}`, { font: FONTS.monoBold, size: 22, fill: st.color });
    addText(args, 294, st.y + 26, st.title, { font: FONTS.bold, size: 24, fill: '#ffffff' });
    addText(args, 294, st.y + 68, `${st.status}  •  Interactive IDE + Quiz + Exam`, { font: FONTS.regular, size: 22, fill: '#94a3b8' });
  }

  addRect(args, 80, 2430, 1210, 2554, { fill: 'rgba(79,70,229,0.22)', stroke: '#6366f1', strokeWidth: 2, radius: 26 });
  addText(args, 116, 2458, 'Every module ends with a real coding exam & verifiable XP.', { font: FONTS.bold, size: 28, fill: '#ffffff' });
  addText(args, 116, 2502, 'Track your progress across iPhone, iPad, Android & Web.', { font: FONTS.regular, size: 24, fill: '#c7d2fe' });

  addText(args, 88, 2600, 'Full Stack Academy  •  Career Simulator 1.0  •  v' + APP_VERSION, { font: FONTS.bold, size: 26, fill: '#94a3b8' });
  addRect(args, Math.floor(W / 2) - 180, H - 36, Math.floor(W / 2) + 180, H - 22, { fill: '#475569', radius: 7 });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

function renderIphone3DebugRoblox(tmpDir, outPath) {
  const W = 1290;
  const H = 2796;
  const bgPath = path.join(tmpDir, 'en-ip3-bg.png');
  const robloxThumb = path.join(tmpDir, 'en-ip3-roblox.png');
  makeBackdrop(BG.robloxJunior, W, H, bgPath, 'rgba(2,6,23,0.82)', '0x12');
  makeCroppedImage(BG.robloxJunior, 340, 290, robloxThumb, 26);

  const args = [bgPath];
  addPhoneStatusBar(args, W);

  addPill(args, 68, 134, 660, 56, 'NEW IN v3.2.5 • DEBUG LAB + ROBLOX 3D', {
    fill: 'rgba(245,158,11,0.22)',
    stroke: '#f59e0b',
    textColor: '#fde68a',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 15,
  });

  addText(args, 68, 224, 'Fix 30 Real Bugs.', { font: FONTS.bold, size: 70, fill: '#ffffff' });
  addText(args, 68, 308, 'Code Roblox 3D.', { font: FONTS.bold, size: 70, fill: '#fbbf24' });
  addText(args, 68, 404, 'Sharpen debugging with step-by-step hints & unit tests,', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });
  addText(args, 68, 444, 'plus 43 Junior & Roblox Studio Luau game missions.', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });

  addRect(args, 50, 520, W - 50, H - 72, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 52 });
  addBrandHeader(args, 86, 566, 'Debug Lab (30) & Junior Track (43)');

  // Debug Lab Card
  addRect(args, 80, 678, 1210, 1528, { fill: '#020617', stroke: '#f59e0b', strokeWidth: 2, radius: 32 });
  addRect(args, 80, 678, 1210, 766, { fill: '#111827', stroke: '#334155', strokeWidth: 2, radius: 32 });
  addText(args, 114, 706, 'DEBUG LAB • Challenge 14 / 30 (Async Race Bug)', { font: FONTS.monoBold, size: 24, fill: '#fbbf24' });

  addText(args, 114, 798, 'Broken Code — Spot & Fix the State Mutation:', { font: FONTS.bold, size: 28, fill: '#ffffff' });

  const bugLines = [
    { t: '1  async function syncCartTotal(items: CartItem[]) {', c: '#93c5fd' },
    { t: '2    let total = 0;', c: '#e2e8f0' },
    { t: '3  - items.forEach(async (item) => { total += await fetchTax(item); });', c: '#f87171' },
    { t: '4  + for (const item of items) {', c: '#34d399' },
    { t: '5  +   total += await fetchTax(item);', c: '#34d399' },
    { t: '6  + }', c: '#34d399' },
    { t: '7    return Math.round(total * 100) / 100;', c: '#e2e8f0' },
    { t: '8  }', c: '#93c5fd' },
  ];
  let ly = 856;
  for (const l of bugLines) {
    addText(args, 114, ly, l.t, { font: FONTS.mono, size: 22, fill: l.c });
    ly += 44;
  }

  // Progressive Hint + Verification box
  addRect(args, 112, 1226, 1178, 1364, { fill: 'rgba(245,158,11,0.14)', stroke: '#d97706', strokeWidth: 2, radius: 22 });
  addText(args, 140, 1248, 'SMART HINT #1 UNLOCKED', { font: FONTS.bold, size: 22, fill: '#fbbf24' });
  addText(args, 140, 1286, 'Array.forEach ignores returned Promises. Use a for...of loop or', { font: FONTS.regular, size: 24, fill: '#fef3c7' });
  addText(args, 140, 1320, 'Promise.all() so total awaits every tax calculation before returning.', { font: FONTS.regular, size: 24, fill: '#fef3c7' });

  addPill(args, 112, 1396, 460, 56, 'Run Tests  (4/4 Passed +120 XP)', {
    fill: '#059669',
    stroke: '#34d399',
    textColor: '#ffffff',
    fontSize: 22,
    textXOffset: 28,
    textYOffset: 15,
  });
  addPill(args, 594, 1396, 330, 56, 'Audio Narrator (EN)', {
    fill: '#1e293b',
    stroke: '#475569',
    textColor: '#e2e8f0',
    fontSize: 22,
    textXOffset: 34,
    textYOffset: 15,
  });

  // Junior & Roblox Studio 3D Section
  addRect(args, 80, 1568, 1210, 2418, { fill: '#111c33', stroke: '#a855f7', strokeWidth: 2, radius: 32 });
  addPill(args, 114, 1604, 490, 48, 'JUNIOR & ROBLOX STUDIO 3D TRACK', {
    fill: 'rgba(168,85,247,0.24)',
    stroke: '#c084fc',
    textColor: '#f3e8ff',
    fontSize: 21,
    textXOffset: 24,
    textYOffset: 11,
  });
  addText(args, 114, 1676, 'Build Your First 3D Survival Game', { font: FONTS.bold, size: 42, fill: '#ffffff' });
  addText(args, 114, 1734, '7 Modules • 43 Guided Missions • Real Luau Scripts', { font: FONTS.regular, size: 26, fill: '#e9d5ff' });

  // Roblox Thumbnail + Details
  args.push(robloxThumb, '-geometry', '+114+1798', '-composite');
  addText(args, 484, 1806, 'Survive 99 Days in the Forest', { font: FONTS.bold, size: 32, fill: '#ffffff' });
  addText(args, 484, 1854, '• Campfire fuel & day/night cycle', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 484, 1894, '• Forest terrain, trees & AI deer', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 484, 1934, '• Leaderstats, inventory & coins', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 484, 1974, '• 1-Click .rbxlx World Export', { font: FONTS.bold, size: 24, fill: '#34d399' });
  addPill(args, 484, 2028, 436, 52, 'Export .rbxlx for Roblox Studio', {
    fill: '#7c3aed',
    stroke: '#c084fc',
    textColor: '#ffffff',
    fontSize: 21,
    textXOffset: 28,
    textYOffset: 13,
  });

  // Luau Snippet Box
  addRect(args, 114, 2124, 1176, 2376, { fill: '#020617', stroke: '#334155', strokeWidth: 2, radius: 22 });
  addText(args, 142, 2148, '-- ServerScriptService/CampfireController.lua', { font: FONTS.monoBold, size: 21, fill: '#c084fc' });
  addText(args, 142, 2190, 'local fuel = 100', { font: FONTS.mono, size: 22, fill: '#e2e8f0' });
  addText(args, 142, 2228, 'local function addLog(player, amount)', { font: FONTS.mono, size: 22, fill: '#93c5fd' });
  addText(args, 142, 2266, '  fuel = math.clamp(fuel + amount * 15, 0, 100)', { font: FONTS.mono, size: 22, fill: '#34d399' });
  addText(args, 142, 2304, '  workspace.Campfire.Light.Range = fuel * 0.45', { font: FONTS.mono, size: 22, fill: '#fcd34d' });
  addText(args, 142, 2340, 'end', { font: FONTS.mono, size: 22, fill: '#93c5fd' });

  addText(args, 88, 2500, 'Learn by debugging real code — from web apps to Roblox 3D.', { font: FONTS.bold, size: 26, fill: '#94a3b8' });
  addText(args, 88, 2546, 'Full Stack Academy  •  v' + APP_VERSION + '  •  100% Free Open Edition', { font: FONTS.regular, size: 24, fill: '#64748b' });
  addRect(args, Math.floor(W / 2) - 180, H - 36, Math.floor(W / 2) + 180, H - 22, { fill: '#475569', radius: 7 });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

function renderIphone4GuidesSimulators(tmpDir, outPath) {
  const W = 1290;
  const H = 2796;
  const bgPath = path.join(tmpDir, 'en-ip4-bg.png');
  const certThumb = path.join(tmpDir, 'en-ip4-cert.png');
  makeBackdrop(BG.simulators, W, H, bgPath, 'rgba(2,6,23,0.82)', '0x12');
  makeCroppedImage(BG.certificate, 340, 240, certThumb, 24);

  const args = [bgPath];
  addPhoneStatusBar(args, W);

  addPill(args, 68, 134, 630, 56, 'OPEN KNOWLEDGE BASE • 7 LAB SIMULATORS', {
    fill: 'rgba(56,189,248,0.22)',
    stroke: '#38bdf8',
    textColor: '#bae6fd',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 15,
  });

  addText(args, 68, 224, '7 Pro Simulators,', { font: FONTS.bold, size: 70, fill: '#ffffff' });
  addText(args, 68, 308, 'Guides & Certificate', { font: FONTS.bold, size: 70, fill: '#818cf8' });
  addText(args, 68, 404, 'Practice Bash/Git, SQL, REST APIs & Tech Interviews.', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });
  addText(args, 68, 444, 'Build 12 GitHub projects and earn a verified PDF diploma.', { font: FONTS.regular, size: 30, fill: '#cbd5e1' });

  addRect(args, 50, 520, W - 50, H - 72, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 52 });
  addBrandHeader(args, 86, 566, '7 Simulators • 13 Guides • 12 Projects');

  // 7 Simulators Grid (6 cards + banner)
  addText(args, 86, 676, 'Interactive Developer Simulators', { font: FONTS.bold, size: 34, fill: '#ffffff' });

  const sims = [
    { x: 80, y: 734, title: 'Bash & Git Terminal', sub: 'Branches, rebase & CLI', color: '#34d399' },
    { x: 660, y: 734, title: 'SQLite SQL Studio', sub: 'JOINs, CTEs & live tables', color: '#38bdf8' },
    { x: 80, y: 896, title: 'REST API Studio', sub: 'GET/POST, JWT & headers', color: '#818cf8' },
    { x: 660, y: 896, title: 'Event Loop Lab', sub: 'Call stack & microtasks', color: '#f472b6' },
    { x: 80, y: 1058, title: 'Mock Interviews', sub: 'HR + live coding drills', color: '#fbbf24' },
    { x: 660, y: 1058, title: 'Debug Lab (30)', sub: 'Real production bugs', color: '#fb7185' },
  ];

  for (const s of sims) {
    addRect(args, s.x, s.y, s.x + 550, s.y + 138, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 24 });
    addRect(args, s.x + 22, s.y + 26, s.x + 34, s.y + 112, { fill: s.color, radius: 6 });
    addText(args, s.x + 54, s.y + 26, s.title, { font: FONTS.bold, size: 31, fill: '#ffffff' });
    addText(args, s.x + 54, s.y + 78, s.sub, { font: FONTS.regular, size: 23, fill: '#94a3b8' });
  }

  // 13 Engineering Guides Card
  addRect(args, 80, 1236, 1210, 1864, { fill: '#0f172a', stroke: '#334155', strokeWidth: 2, radius: 30 });
  addText(args, 114, 1268, '13 Engineering Guides (No Login Required)', { font: FONTS.bold, size: 33, fill: '#ffffff' });
  addText(args, 114, 1314, 'Read deep-dive architecture notes anytime — even in Guest Mode:', { font: FONTS.regular, size: 23, fill: '#94a3b8' });

  const guides = [
    '01. React 19 Hooks, Rendering & Server Mental Models',
    '02. TypeScript Type Narrowing, Generics & Zod Validation',
    '03. SQL Indexing, Transactions & Query Performance',
    '04. JWT Authentication, CORS, CSRF & OWASP Security',
    '05. Git Branching, Pull Requests & Clean Commit History',
    '06. Docker Containers, CI/CD Pipelines & Cloud Deployment',
    '07. Full-Stack System Design & Junior Resume Playbook',
  ];
  let gy = 1372;
  for (const g of guides) {
    addRect(args, 114, gy, 1176, gy + 56, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 1, radius: 14 });
    addText(args, 138, gy + 14, g, { font: FONTS.regular, size: 23, fill: '#e2e8f0' });
    gy += 68;
  }

  // Portfolio & Certificate Card
  addRect(args, 80, 1906, 1210, 2386, { fill: '#111c33', stroke: '#6366f1', strokeWidth: 2, radius: 32 });
  addPill(args, 114, 1942, 430, 46, 'PORTFOLIO & VERIFIED DIPLOMA', {
    fill: 'rgba(99,102,241,0.24)',
    stroke: '#818cf8',
    textColor: '#e0e7ff',
    fontSize: 20,
    textXOffset: 24,
    textYOffset: 11,
  });
  args.push(certThumb, '-geometry', '+114+2016', '-composite');
  addText(args, 484, 2016, '12 Real GitHub Projects', { font: FONTS.bold, size: 34, fill: '#ffffff' });
  addText(args, 484, 2068, '& Verified PDF Certificate', { font: FONTS.bold, size: 34, fill: '#38bdf8' });
  addText(args, 484, 2128, '• Export clean code & README specs', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 484, 2168, '• Build a job-ready developer resume', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 484, 2208, '• Unique certificate verification ID', { font: FONTS.regular, size: 24, fill: '#cbd5e1' });
  addText(args, 114, 2296, 'Zero Subscriptions • Privacy-First (No Cross-App Tracking)', { font: FONTS.bold, size: 26, fill: '#a7f3d0' });

  addText(args, 88, 2466, 'Start coding today on iPhone, iPad, Android & Web.', { font: FONTS.bold, size: 28, fill: '#ffffff' });
  addText(args, 88, 2514, 'fsda.tech  •  Full Stack Academy v' + APP_VERSION, { font: FONTS.regular, size: 25, fill: '#94a3b8' });
  addRect(args, Math.floor(W / 2) - 180, H - 36, Math.floor(W / 2) + 180, H - 22, { fill: '#475569', radius: 7 });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

// ---- iPad 13" (2048x2732) English Screens ----
function renderIpad1Landing(tmpDir, outPath) {
  const W = 2048;
  const H = 2732;
  const bgPath = path.join(tmpDir, 'en-ipad1-bg.png');
  const heroThumb = path.join(tmpDir, 'en-ipad1-hero.png');
  makeBackdrop(BG.heroVertical, W, H, bgPath, 'rgba(2,6,23,0.82)', '0x12');
  makeCroppedImage(BG.studioCoding, 1780, 420, heroThumb, 34);

  const args = [bgPath];
  addText(args, 84, 42, '9:41  Tue Dec 16', { font: FONTS.bold, size: 30, fill: '#f8fafc' });
  addText(args, W - 340, 42, 'Wi-Fi   100%', { font: FONTS.bold, size: 30, fill: '#cbd5e1' });

  addPill(args, 84, 116, 740, 56, 'iPAD PRO SPLIT-VIEW WORKSPACE • 100% FREE ($0)', {
    fill: 'rgba(16,185,129,0.22)',
    stroke: '#34d399',
    textColor: '#a7f3d0',
    fontSize: 24,
    textXOffset: 28,
    textYOffset: 14,
  });

  addText(args, 84, 202, 'Full Stack Academy for iPad', { font: FONTS.bold, size: 82, fill: '#ffffff' });
  addText(args, 84, 304, '96 lessons, 30 Debug Lab bugs, Developer Career 1.0, Roblox Studio 3D & 7 simulators.', {
    font: FONTS.regular,
    size: 34,
    fill: '#cbd5e1',
  });

  // Main iPad Window
  addRect(args, 72, 392, W - 72, H - 78, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 46 });
  addBrandHeader(args, 124, 444, `v${APP_VERSION} • iPadOS Full-Stack Workspace • EN / PL`);
  addPill(args, W - 440, 456, 310, 54, 'OPEN EDITION • $0', {
    fill: 'rgba(16,185,129,0.2)',
    stroke: '#10b981',
    textColor: '#6ee7b7',
    fontSize: 24,
    textXOffset: 30,
    textYOffset: 13,
  });

  // Hero Visual Card
  args.push(heroThumb, '-geometry', '+134+562', '-composite');
  addRect(args, 134, 562, 1914, 982, { fill: 'rgba(2,6,23,0.46)', stroke: '#334155', strokeWidth: 2, radius: 34 });
  addText(args, 184, 616, 'Learn Real Software Engineering — Not Multiple-Choice Trivia', { font: FONTS.bold, size: 48, fill: '#ffffff' });
  addText(args, 184, 692, 'Write real TypeScript, React, Node.js, SQL, and Luau code with 80% scaffolding, automated unit tests,', { font: FONTS.regular, size: 30, fill: '#e2e8f0' });
  addText(args, 184, 738, 'progressive hints, and built-in English & Polish voice narration — zero paywalls or subscriptions.', { font: FONTS.regular, size: 30, fill: '#e2e8f0' });
  addPill(args, 184, 834, 380, 58, 'Start Learning Free  ->', {
    fill: '#4f46e5',
    stroke: '#818cf8',
    textColor: '#ffffff',
    fontSize: 26,
    textXOffset: 34,
    textYOffset: 14,
  });
  addPill(args, 594, 834, 410, 58, 'Try Debug Lab (30 Bugs)', {
    fill: 'rgba(245,158,11,0.22)',
    stroke: '#f59e0b',
    textColor: '#fde68a',
    fontSize: 26,
    textXOffset: 34,
    textYOffset: 14,
  });

  // 4 Metric Cards Row
  const cards = [
    { x: 134, title: '96 Lessons', sub: '15 full-stack modules', accent: '#38bdf8' },
    { x: 590, title: '30 Debug Bugs', sub: 'Debug Lab + hints', accent: '#f59e0b' },
    { x: 1046, title: 'Career Sim 1.0', sub: 'Client Jira tickets', accent: '#34d399' },
    { x: 1502, title: '43 Missions', sub: 'Junior & Roblox 3D', accent: '#c084fc' },
  ];
  for (const c of cards) {
    addRect(args, c.x, 1024, c.x + 412, 1176, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 26 });
    addRect(args, c.x + 22, 1048, c.x + 34, 1152, { fill: c.accent, radius: 6 });
    addText(args, c.x + 54, 1048, c.title, { font: FONTS.bold, size: 38, fill: '#ffffff' });
    addText(args, c.x + 54, 1106, c.sub, { font: FONTS.regular, size: 25, fill: '#94a3b8' });
  }

  // Split-View Workspace: Left Navigation + Curriculum | Right Live Sandbox
  addRect(args, 134, 1222, 874, 2472, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 30 });
  addText(args, 174, 1264, '15-Module Learning Path', { font: FONTS.bold, size: 36, fill: '#ffffff' });
  addText(args, 174, 1314, 'All lessons unlocked • Learn at your own pace', { font: FONTS.regular, size: 24, fill: '#94a3b8' });

  const modules = [
    { name: '01. Semantic HTML5 & A11y', tag: 'Done', color: '#10b981' },
    { name: '02. CSS Grid & Responsive UI', tag: 'Done', color: '#10b981' },
    { name: '03. Modern JavaScript ES2025', tag: 'Done', color: '#10b981' },
    { name: '04. TypeScript Types & Generics', tag: 'Active', color: '#38bdf8' },
    { name: '05. React 19 Hooks & State', tag: 'Open', color: '#818cf8' },
    { name: '06. Node.js, Express & REST API', tag: 'Open', color: '#818cf8' },
    { name: '07. SQL Databases & Indexes', tag: 'Open', color: '#818cf8' },
    { name: '08. Git, Docker & Cloud CI/CD', tag: 'Open', color: '#818cf8' },
  ];
  let my = 1384;
  for (const m of modules) {
    addRect(args, 170, my, 838, my + 108, { fill: '#111c33', stroke: m.tag === 'Active' ? '#38bdf8' : '#1e293b', strokeWidth: 2, radius: 20 });
    addText(args, 198, my + 36, m.name, { font: FONTS.bold, size: 24, fill: '#ffffff' });
    addPill(args, 704, my + 28, 114, 48, m.tag, {
      fill: 'rgba(15,23,42,0.85)',
      stroke: m.color,
      textColor: m.color,
      fontSize: 20,
      textXOffset: 22,
      textYOffset: 11,
    });
    my += 126;
  }

  // Right Pane: Live IDE & Test Output
  addRect(args, 914, 1222, 1914, 2472, { fill: '#020617', stroke: '#334155', strokeWidth: 2, radius: 30 });
  addRect(args, 914, 1222, 1914, 1308, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 30 });
  addText(args, 954, 1248, 'LIVE IDE  •  CartSummary.tsx', { font: FONTS.monoBold, size: 28, fill: '#38bdf8' });
  addPill(args, 1620, 1240, 260, 48, '4/4 Tests Passed', {
    fill: 'rgba(16,185,129,0.2)',
    stroke: '#10b981',
    textColor: '#6ee7b7',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 11,
  });

  const ipadCode = [
    { t: 'interface LineItem { name: string; price: number; qty: number; }', c: '#93c5fd' },
    { t: '', c: '#e2e8f0' },
    { t: 'export function calculateOrderTotal(items: LineItem[], tax = 0.08) {', c: '#93c5fd' },
    { t: '  const subtotal = items.reduce(', c: '#e2e8f0' },
    { t: '    (sum, item) => sum + item.price * item.qty,', c: '#34d399' },
    { t: '    0', c: '#34d399' },
    { t: '  );', c: '#e2e8f0' },
    { t: '  const total = subtotal * (1 + tax);', c: '#fcd34d' },
    { t: '  return Number(total.toFixed(2));', c: '#fcd34d' },
    { t: '}', c: '#93c5fd' },
  ];
  let icy = 1352;
  for (const line of ipadCode) {
    if (line.t) addText(args, 954, icy, line.t, { font: FONTS.mono, size: 21, fill: line.c });
    icy += 48;
  }

  // Console / Test Output Box
  addRect(args, 954, 1874, 1874, 2248, { fill: '#0f172a', stroke: '#1e293b', strokeWidth: 2, radius: 24 });
  addText(args, 988, 1906, 'AUTOMATED TEST RUNNER', { font: FONTS.monoBold, size: 23, fill: '#34d399' });
  const tests = [
    'PASS  calculates empty cart as 0',
    'PASS  sums multi-quantity line items accurately',
    'PASS  applies 8% sales tax and rounds to 2 decimals',
    'PASS  zero TypeScript warnings • +150 XP Awarded',
  ];
  let ty = 1962;
  for (const t of tests) {
    addText(args, 988, ty, t, { font: FONTS.mono, size: 23, fill: '#a7f3d0' });
    ty += 56;
  }

  addRect(args, 954, 2286, 1874, 2426, { fill: 'rgba(79,70,229,0.2)', stroke: '#6366f1', strokeWidth: 2, radius: 24 });
  addText(args, 988, 2316, 'Built-in English & Polish Audio Narrator', { font: FONTS.bold, size: 28, fill: '#ffffff' });
  addText(args, 988, 2364, 'Listen to concise explanations while reading & editing code.', { font: FONTS.regular, size: 23, fill: '#c7d2fe' });

  addText(args, 134, 2536, 'fsda.tech  •  Full Stack Academy v' + APP_VERSION + '  •  iPhone & iPad Universal App', {
    font: FONTS.bold,
    size: 28,
    fill: '#94a3b8',
  });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

function renderIpad2GuidesSimulators(tmpDir, outPath) {
  const W = 2048;
  const H = 2732;
  const bgPath = path.join(tmpDir, 'en-ipad2-bg.png');
  const certThumb = path.join(tmpDir, 'en-ipad2-cert.png');
  makeBackdrop(BG.simulators, W, H, bgPath, 'rgba(2,6,23,0.84)', '0x12');
  makeCroppedImage(BG.certificate, 460, 320, certThumb, 26);

  const args = [bgPath];
  addText(args, 84, 42, '9:41  Tue Dec 16', { font: FONTS.bold, size: 30, fill: '#f8fafc' });
  addText(args, W - 340, 42, 'Wi-Fi   100%', { font: FONTS.bold, size: 30, fill: '#cbd5e1' });

  addPill(args, 84, 116, 760, 56, 'CAREER SIMULATOR 1.0 • 7 LABS • 13 GUIDES', {
    fill: 'rgba(56,189,248,0.22)',
    stroke: '#38bdf8',
    textColor: '#bae6fd',
    fontSize: 24,
    textXOffset: 28,
    textYOffset: 14,
  });

  addText(args, 84, 202, 'Practice Like a Real Engineer', { font: FONTS.bold, size: 80, fill: '#ffffff' });
  addText(args, 84, 304, 'Client Jira tickets, 7 interactive labs, 13 open guides, 12 GitHub projects & PDF Certificate.', {
    font: FONTS.regular,
    size: 33,
    fill: '#cbd5e1',
  });

  addRect(args, 72, 392, W - 72, H - 78, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 46 });
  addBrandHeader(args, 124, 444, 'Developer Career 1.0 & Interactive Simulators');

  // Top Left: Developer Career Simulator 1.0
  addRect(args, 134, 562, 1004, 1386, { fill: '#0f172a', stroke: '#34d399', strokeWidth: 2, radius: 30 });
  addText(args, 174, 602, 'Developer Career Simulator 1.0', { font: FONTS.bold, size: 38, fill: '#ffffff' });
  addText(args, 174, 654, 'Rank: Junior Developer I  •  Intern -> Junior -> Mid', { font: FONTS.regular, size: 25, fill: '#6ee7b7' });

  const tickets = [
    { y: 726, org: 'FINTECH CLOUD', title: 'Fix Checkout Tax & Promo Rounding', tag: 'PR MERGED', c: '#10b981' },
    { y: 926, org: 'PIXELSTORE', title: 'Debounced Search & Accessible Filters', tag: 'IN REVIEW', c: '#38bdf8' },
    { y: 1126, org: 'NORDICHOME API', title: 'Optimize SQL Order History Query', tag: 'NEW BRIEF', c: '#f59e0b' },
  ];
  for (const t of tickets) {
    addRect(args, 170, t.y, 968, t.y + 174, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 22 });
    addText(args, 198, t.y + 24, t.org, { font: FONTS.monoBold, size: 22, fill: '#818cf8' });
    addPill(args, 766, t.y + 18, 176, 42, t.tag, {
      fill: 'rgba(15,23,42,0.85)',
      stroke: t.c,
      textColor: '#ffffff',
      fontSize: 18,
      textXOffset: 22,
      textYOffset: 10,
    });
    addText(args, 198, t.y + 72, t.title, { font: FONTS.bold, size: 29, fill: '#ffffff' });
    addText(args, 198, t.y + 120, 'Real spec • Unit tests • Senior code review feedback', { font: FONTS.regular, size: 23, fill: '#94a3b8' });
  }

  // Top Right: 7 Interactive Simulators
  addRect(args, 1044, 562, 1914, 1386, { fill: '#0f172a', stroke: '#38bdf8', strokeWidth: 2, radius: 30 });
  addText(args, 1084, 602, '7 Interactive Engineering Labs', { font: FONTS.bold, size: 38, fill: '#ffffff' });
  addText(args, 1084, 654, 'Hands-on environments built right into the app:', { font: FONTS.regular, size: 25, fill: '#bae6fd' });

  const labs = [
    { name: 'Bash & Git Terminal', desc: 'Commit, branch, merge, rebase & resolve conflicts', c: '#34d399' },
    { name: 'SQLite SQL Studio', desc: 'Live tables, JOINs, indexes & aggregations', c: '#38bdf8' },
    { name: 'REST API Studio', desc: 'Test endpoints, JSON payloads, status codes & JWT', c: '#818cf8' },
    { name: 'JS Event Loop Visualizer', desc: 'Call stack, Web APIs, microtasks & queues', c: '#f472b6' },
    { name: 'Mock Technical Interviews', desc: 'HR, architecture & timed coding rounds', c: '#fbbf24' },
    { name: 'Debug Lab (30 Challenges)', desc: 'Hunt down realistic bugs with progressive hints', c: '#fb7185' },
  ];
  let ly = 720;
  for (const lab of labs) {
    addRect(args, 1080, ly, 1878, ly + 96, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 18 });
    addRect(args, 1098, ly + 18, 1108, ly + 78, { fill: lab.c, radius: 5 });
    addText(args, 1128, ly + 16, lab.name, { font: FONTS.bold, size: 27, fill: '#ffffff' });
    addText(args, 1128, ly + 54, lab.desc, { font: FONTS.regular, size: 22, fill: '#94a3b8' });
    ly += 108;
  }

  // Bottom Left: 13 Engineering Guides
  addRect(args, 134, 1426, 1004, 2466, { fill: '#111c33', stroke: '#1e293b', strokeWidth: 2, radius: 30 });
  addText(args, 174, 1468, '13 Open Engineering Guides', { font: FONTS.bold, size: 36, fill: '#ffffff' });
  addText(args, 174, 1518, 'Accessible immediately without sign-in:', { font: FONTS.regular, size: 24, fill: '#94a3b8' });

  const guides = [
    '• HTML5 Semantics, SEO & Core Web Vitals',
    '• Modern CSS Architecture & Design Systems',
    '• JavaScript Closures, Async & Memory Safety',
    '• TypeScript Generics & Production Patterns',
    '• React 19 Hooks, Context & Testing Library',
    '• Node.js Security, Rate Limiting & JWT Auth',
    '• PostgreSQL Indexing & Relational Schema Design',
    '• Docker, GitHub Actions & Cloud Deployment',
    '• Portfolio & Developer Resume Blueprint',
  ];
  let gy = 1584;
  for (const g of guides) {
    addText(args, 174, gy, g, { font: FONTS.regular, size: 26, fill: '#e2e8f0' });
    gy += 92;
  }

  // Bottom Right: Portfolio & Certificate
  addRect(args, 1044, 1426, 1914, 2466, { fill: '#111c33', stroke: '#6366f1', strokeWidth: 2, radius: 30 });
  addPill(args, 1084, 1468, 460, 48, 'PORTFOLIO & PDF CERTIFICATE', {
    fill: 'rgba(99,102,241,0.24)',
    stroke: '#818cf8',
    textColor: '#e0e7ff',
    fontSize: 22,
    textXOffset: 24,
    textYOffset: 11,
  });
  addText(args, 1084, 1544, '12 Real GitHub Projects', { font: FONTS.bold, size: 42, fill: '#ffffff' });
  addText(args, 1084, 1602, '& Verified Completion Diploma', { font: FONTS.bold, size: 42, fill: '#38bdf8' });
  args.push(certThumb, '-geometry', '+1084+1680', '-composite');
  addText(args, 1084, 2036, '• Step-by-step full-stack project briefs & specs', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 1084, 2090, '• Built-in ATS-friendly IT Resume Builder', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 1084, 2144, '• Downloadable PDF certificate with verification ID', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 1084, 2198, '• Optional Cloud Sync across iOS, Android & Web', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addRect(args, 1084, 2280, 1874, 2418, { fill: 'rgba(16,185,129,0.16)', stroke: '#10b981', strokeWidth: 2, radius: 22 });
  addText(args, 1118, 2310, 'Privacy-First & 100% Free Open Edition', { font: FONTS.bold, size: 28, fill: '#a7f3d0' });
  addText(args, 1118, 2356, 'No subscriptions, no hidden tiers, no cross-app tracking.', { font: FONTS.regular, size: 24, fill: '#d1fae5' });

  addText(args, 134, 2536, 'fsda.tech  •  Full Stack Academy v' + APP_VERSION + '  •  Education & Developer Tools', {
    font: FONTS.bold,
    size: 28,
    fill: '#94a3b8',
  });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

function renderIpad3DebugRoblox(tmpDir, outPath) {
  const W = 2048;
  const H = 2732;
  const bgPath = path.join(tmpDir, 'en-ipad3-bg.png');
  const robloxThumb = path.join(tmpDir, 'en-ipad3-roblox.png');
  makeBackdrop(BG.robloxJunior, W, H, bgPath, 'rgba(2,6,23,0.84)', '0x12');
  makeCroppedImage(BG.robloxJunior, 420, 340, robloxThumb, 28);

  const args = [bgPath];
  addText(args, 84, 42, '9:41  Tue Dec 16', { font: FONTS.bold, size: 30, fill: '#f8fafc' });
  addText(args, W - 340, 42, 'Wi-Fi   100%', { font: FONTS.bold, size: 30, fill: '#cbd5e1' });

  addPill(args, 84, 116, 830, 56, 'NEW IN v3.2.5 • DEBUG LAB (30) + ROBLOX STUDIO 3D', {
    fill: 'rgba(245,158,11,0.22)',
    stroke: '#f59e0b',
    textColor: '#fde68a',
    fontSize: 24,
    textXOffset: 28,
    textYOffset: 14,
  });

  addText(args, 84, 202, 'Debug Lab & Roblox Studio 3D', { font: FONTS.bold, size: 80, fill: '#ffffff' });
  addText(args, 84, 304, 'Master real-world bug hunting with 30 interactive challenges and build 3D Luau games.', {
    font: FONTS.regular,
    size: 33,
    fill: '#cbd5e1',
  });

  addRect(args, 72, 392, W - 72, H - 78, { fill: '#0b1120', stroke: '#334155', strokeWidth: 3, radius: 46 });
  addBrandHeader(args, 124, 444, 'Debug Lab (30 Bugs) & Junior Track (43 Missions)');

  // Top Wide Card: Debug Lab Split View
  addRect(args, 134, 562, 1914, 1450, { fill: '#020617', stroke: '#f59e0b', strokeWidth: 2, radius: 32 });
  addRect(args, 134, 562, 1914, 650, { fill: '#111827', stroke: '#334155', strokeWidth: 2, radius: 32 });
  addText(args, 174, 590, 'DEBUG LAB  •  30 Real-World Bug-Fixing Challenges (Challenge #14: Async Tax Race)', {
    font: FONTS.monoBold,
    size: 27,
    fill: '#fbbf24',
  });

  // Left: Code diff
  const diff = [
    { t: '1  export async function calcInvoiceTax(lines: Line[]) {', c: '#93c5fd' },
    { t: '2    let totalTax = 0;', c: '#e2e8f0' },
    { t: '3  - lines.forEach(async (line) => {', c: '#f87171' },
    { t: '4  -   totalTax += await lookupTaxRate(line);', c: '#f87171' },
    { t: '5  - });', c: '#f87171' },
    { t: '6  + for (const line of lines) {', c: '#34d399' },
    { t: '7  +   totalTax += await lookupTaxRate(line);', c: '#34d399' },
    { t: '8  + }', c: '#34d399' },
    { t: '9    return Number(totalTax.toFixed(2));', c: '#fcd34d' },
    { t: '10 }', c: '#93c5fd' },
  ];
  let dy = 696;
  for (const d of diff) {
    addText(args, 174, dy, d.t, { font: FONTS.mono, size: 25, fill: d.c });
    dy += 52;
  }

  // Right: Progressive Hints + Test Results
  addRect(args, 1180, 690, 1874, 1020, { fill: 'rgba(245,158,11,0.14)', stroke: '#d97706', strokeWidth: 2, radius: 24 });
  addText(args, 1216, 722, 'PROGRESSIVE HINTS', { font: FONTS.bold, size: 25, fill: '#fbbf24' });
  addText(args, 1216, 770, 'Hint 1: Array.forEach does not await async', { font: FONTS.regular, size: 24, fill: '#fef3c7' });
  addText(args, 1216, 808, 'callbacks, so totalTax returns 0 too early.', { font: FONTS.regular, size: 24, fill: '#fef3c7' });
  addText(args, 1216, 864, 'Hint 2: Replace forEach with for...of or', { font: FONTS.regular, size: 24, fill: '#fef3c7' });
  addText(args, 1216, 902, 'Promise.all() and sum the resolved values.', { font: FONTS.regular, size: 24, fill: '#fef3c7' });

  addRect(args, 1180, 1054, 1874, 1398, { fill: '#0f172a', stroke: '#10b981', strokeWidth: 2, radius: 24 });
  addText(args, 1216, 1086, 'VERIFICATION: 4 / 4 PASSED', { font: FONTS.monoBold, size: 25, fill: '#34d399' });
  addText(args, 1216, 1140, 'PASS  awaits every async tax lookup', { font: FONTS.mono, size: 23, fill: '#a7f3d0' });
  addText(args, 1216, 1188, 'PASS  handles empty invoice array', { font: FONTS.mono, size: 23, fill: '#a7f3d0' });
  addText(args, 1216, 1236, 'PASS  rounds accurately to 2 decimals', { font: FONTS.mono, size: 23, fill: '#a7f3d0' });
  addPill(args, 1216, 1304, 340, 56, '+120 Verified XP', {
    fill: '#059669',
    stroke: '#34d399',
    textColor: '#ffffff',
    fontSize: 24,
    textXOffset: 44,
    textYOffset: 14,
  });

  // Bottom Wide Card: Junior & Roblox Studio 3D
  addRect(args, 134, 1492, 1914, 2466, { fill: '#111c33', stroke: '#a855f7', strokeWidth: 2, radius: 32 });
  addPill(args, 174, 1534, 636, 50, 'JUNIOR & ROBLOX STUDIO 3D • 43 MISSIONS', {
    fill: 'rgba(168,85,247,0.24)',
    stroke: '#c084fc',
    textColor: '#f3e8ff',
    fontSize: 22,
    textXOffset: 26,
    textYOffset: 12,
  });
  addText(args, 174, 1612, 'Build "Survive 99 Days in the Forest" in Luau & Export .rbxlx', {
    font: FONTS.bold,
    size: 46,
    fill: '#ffffff',
  });

  args.push(robloxThumb, '-geometry', '+174+1700', '-composite');
  addText(args, 634, 1706, '7 Kid- & Beginner-Friendly Game Dev Modules:', { font: FONTS.bold, size: 32, fill: '#ffffff' });
  addText(args, 634, 1766, '• Module 1–2: Luau variables, loops, events & campfire mechanics', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 634, 1816, '• Module 3–4: Procedural 3D forest, lighting & day/night survival cycle', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 634, 1866, '• Module 5–6: Inventory, crafting, leaderstats & NPC AI pathfinding', { font: FONTS.regular, size: 26, fill: '#cbd5e1' });
  addText(args, 634, 1916, '• Module 7: 1-Click .rbxlx World Export directly into Roblox Studio', { font: FONTS.bold, size: 26, fill: '#34d399' });

  addPill(args, 634, 1982, 460, 56, 'Export Ready .rbxlx Project File', {
    fill: '#7c3aed',
    stroke: '#c084fc',
    textColor: '#ffffff',
    fontSize: 24,
    textXOffset: 30,
    textYOffset: 14,
  });

  // Luau code preview
  addRect(args, 174, 2088, 1874, 2418, { fill: '#020617', stroke: '#334155', strokeWidth: 2, radius: 24 });
  addText(args, 212, 2120, '-- ServerScriptService/ForestNightCycle.lua (Auto-exported inside .rbxlx)', {
    font: FONTS.monoBold,
    size: 23,
    fill: '#c084fc',
  });
  addText(args, 212, 2170, 'local Lighting = game:GetService("Lighting")', { font: FONTS.mono, size: 24, fill: '#e2e8f0' });
  addText(args, 212, 2214, 'local dayCount = 1', { font: FONTS.mono, size: 24, fill: '#e2e8f0' });
  addText(args, 212, 2258, 'task.spawn(function() while task.wait(0.2) do', { font: FONTS.mono, size: 24, fill: '#93c5fd' });
  addText(args, 212, 2302, '  Lighting.ClockTime = (Lighting.ClockTime + 0.08) % 24', { font: FONTS.mono, size: 24, fill: '#34d399' });
  addText(args, 212, 2346, '  if Lighting.ClockTime < 0.08 then dayCount += 1 end', { font: FONTS.mono, size: 24, fill: '#fcd34d' });
  addText(args, 212, 2386, 'end end)', { font: FONTS.mono, size: 24, fill: '#93c5fd' });

  addText(args, 134, 2536, 'fsda.tech  •  Full Stack Academy v' + APP_VERSION + '  •  100% Free on iOS & iPadOS', {
    font: FONTS.bold,
    size: 28,
    fill: '#94a3b8',
  });

  args.push('-background', '#020617', '-alpha', 'remove', '-alpha', 'off', `PNG24:${outPath}`);
  runConvert(args);
  ensureOpaqueRgb24(outPath);
}

// ---- English App Store Connect Metadata (en-US & en-GB) ----
function buildEnglishMetadata() {
  const title = 'Full Stack Academy — Learn IT'; // 29 / 30
  const subtitle = 'Learn Code, React, SQL & Git'; // 28 / 30
  const promotionalText =
    `v${APP_VERSION} Open Edition: 30 Debug Lab challenges, 96 lessons, Developer Career 1.0, Roblox Studio 3D & 7 simulators — 100% free with zero paywalls.`; // <= 170
  const keywords =
    'coding,javascript,react,html,css,sql,git,nodejs,typescript,webdev,debug,ide,bootcamp,roblox,python'; // 98 / 100

  const description = [
    'Learn real-world software engineering from scratch to job-ready Full-Stack Developer — 100% free, with zero paywalls and zero subscriptions.',
    '',
    'Full Stack Academy turns your iPhone or iPad into a complete coding bootcamp, debugging lab, and virtual software house. Write real HTML, CSS, JavaScript, TypeScript, React, Node.js, SQL, and Roblox Luau code with instant automated tests and step-by-step hints.',
    '',
    'WHAT IS NEW IN v3.2.5',
    '• Debug Lab (30 Real Bug Challenges): Hunt down async race conditions, state bugs, SQL mistakes, and API issues with progressive hints and instant test verification.',
    '• Developer Career Simulator 1.0: Join a virtual Software House, pick up Jira-style client tickets, submit Pull Requests, and advance from Intern to Junior Developer.',
    '• Server-Verified Rewards: Clear confirmation whenever you earn bonus XP or refill hearts.',
    '',
    'COMPLETE 15-MODULE FULL-STACK CURRICULUM (96 LESSONS)',
    '• Frontend: Semantic HTML5, CSS Grid & Flexbox, Responsive UI, Modern JavaScript (ES2025), TypeScript, and React 19.',
    '• Backend & DevOps: Node.js, REST APIs, Authentication & Security, SQL Databases, Git Workflows, Docker, and CI/CD.',
    '• 80% Code Scaffolding: Focus on core programming logic instead of tedious boilerplate.',
    '• Built-In Audio Narrator (EN & PL): Listen to clear explanations while reading and coding.',
    '',
    '7 INTERACTIVE ENGINEERING SIMULATORS',
    '• Debug Lab — 30 realistic production debugging scenarios',
    '• Developer Career 1.0 — Virtual software house sprint tickets',
    '• Bash & Git Terminal — Practice commits, branches, merges, and rebasing',
    '• SQLite SQL Studio — Query live relational tables with JOINs and aggregations',
    '• REST API Studio — Send requests, inspect JSON responses, and test JWT auth',
    '• JS Event Loop Visualizer — See the call stack and microtask queue live',
    '• Mock Tech Interviews & Resume Builder — Prepare for HR and coding interviews',
    '',
    'JUNIOR & ROBLOX STUDIO 3D TRACK (43 MISSIONS)',
    '• 7 beginner-friendly game development modules teaching Luau scripting.',
    '• Build a complete 3D survival game ("Survive 99 Days in the Forest") with campfire mechanics, day/night cycles, inventory, and NPC AI.',
    '• 1-Click .rbxlx World Export to open your project directly in Roblox Studio.',
    '',
    'OPEN KNOWLEDGE BASE, PORTFOLIO & CERTIFICATE',
    '• 13 Engineering Guides readable immediately without sign-in.',
    '• 12 GitHub Portfolio Projects with clean specifications and architecture checklists.',
    '• Earn a verifiable PDF Completion Certificate.',
    '',
    'PRIVACY-FIRST & FREE FOREVER',
    '• Start learning immediately in Guest Mode — no account required.',
    '• Optional Cloud Sync via Apple, Google, or Email.',
    '• No cross-app tracking (NSPrivacyTracking = false) and no mandatory subscriptions.',
  ].join('\n');

  const whatsNewEnUS = [
    '• Practice with 30 Debug Lab challenges and step-by-step progressive hints.',
    '• Quickly reach Updates, Release Center, and Junior & Roblox lessons right from the navigation.',
    '• After watching an optional rewarded ad, see the exact reward (Hearts or XP) confirmed by the server.',
    '• Improved iPhone & iPad layout responsiveness and English localization.',
  ].join('\n');

  const appReviewNotes = [
    'Full Stack Academy is a 100% free interactive coding education app (no subscriptions or in-app purchases).',
    '',
    '1. Guest Access: No login is required to review the full app. All 15 modules (96 lessons), 30 Debug Lab challenges, 13 engineering guides, 7 simulators, and the Junior & Roblox Studio track are accessible immediately in Guest Mode.',
    '2. Optional Sign-In: Users may optionally sign in with Apple, Google, or email/password to sync progress across devices and generate a named completion certificate. Account deletion is available inside Account Settings.',
    '3. Language Switcher: The app supports both English and Polish via the EN/PL switcher in the top navigation bar and automatically follows the device locale.',
    '4. Optional Rewarded Ads: Non-personalized Google AdMob rewarded ads are strictly optional (users can refill hearts automatically over time or via review drills). No cross-app tracking is performed (NSPrivacyTracking = false).',
  ].join('\n');

  // Strict Apple App Store Connect validation
  const checks = [
    ['title', title, 30],
    ['subtitle', subtitle, 30],
    ['promotionalText', promotionalText, 170],
    ['keywords', keywords, 100],
    ['description', description, 4000],
    ['whatsNewEnUS', whatsNewEnUS, 4000],
  ];
  for (const [field, value, max] of checks) {
    if (value.length > max) {
      throw new Error(`App Store Connect field "${field}" exceeds limit: ${value.length}/${max}`);
    }
  }

  return {
    platform: 'ios',
    bundleId: BUNDLE_ID,
    appStoreId: '6826960835',
    version: APP_VERSION,
    buildNumber: IOS_BUILD,
    minimumOSVersion: '15.1',
    supportsTablet: true,
    defaultLanguage: 'en-US',
    supportedLocalizations: ['en-US', 'en-GB', 'pl-PL'],
    title,
    subtitle,
    promotionalText,
    keywords,
    description,
    releaseNotes: {
      'en-US': whatsNewEnUS,
      'en-GB': whatsNewEnUS,
    },
    appReviewNotes,
    category: 'Education',
    secondaryCategory: 'Developer Tools',
    ageRating: '4+',
    copyright: '© 2026 Full Stack Academy',
    usesNonExemptEncryption: false,
    privacyManifest: {
      tracking: false,
      accessedApiCategory: 'NSPrivacyAccessedAPICategoryUserDefaults',
      reason: 'CA92.1',
    },
    appPrivacySummary: {
      dataUsedToTrackYou: [],
      dataLinkedToYouOptionalSignIn: ['Email Address', 'Name', 'Learning Progress (Firestore)'],
      dataNotLinkedToYou: ['Non-personalized optional rewarded ad events (AdMob)'],
      guestModeAvailable: true,
      inAppAccountDeletion: true,
    },
    contactEmail: 'zordonzordon1@gmail.com',
    privacyPolicyUrl: 'https://fsda.tech/privacy-policy-en.html',
    supportUrl: 'https://fsda.tech/support-en.html',
    marketingUrl: 'https://fsda.tech/?lang=en',
    characterCounts: {
      title: `${title.length}/30`,
      subtitle: `${subtitle.length}/30`,
      promotionalText: `${promotionalText.length}/170`,
      keywords: `${keywords.length}/100`,
      description: `${description.length}/4000`,
      whatsNew: `${whatsNewEnUS.length}/4000`,
    },
    assets: {
      icon1024Opaque: '/app-store/app-store-icon-1024x1024.png',
      appleTouchIcon180: '/apple-touch-icon.png',
      iphone67Screenshots: [
        '/app-store/en/iphone-67-1-landing.png',
        '/app-store/en/iphone-67-2-career-map.png',
        '/app-store/en/iphone-67-3-debug-roblox.png',
        '/app-store/en/iphone-67-4-guides-simulators.png',
      ],
      iphone63Screenshots: [
        '/app-store/en/iphone-63-1-landing.png',
        '/app-store/en/iphone-63-2-career-map.png',
        '/app-store/en/iphone-63-3-debug-roblox.png',
        '/app-store/en/iphone-63-4-guides-simulators.png',
      ],
      iphone61Screenshots: [
        '/app-store/en/iphone-61-1-landing.png',
        '/app-store/en/iphone-61-2-career-map.png',
        '/app-store/en/iphone-61-3-debug-roblox.png',
        '/app-store/en/iphone-61-4-guides-simulators.png',
      ],
      ipad13Screenshots: [
        '/app-store/en/ipad-13-1-landing.png',
        '/app-store/en/ipad-13-2-guides.png',
        '/app-store/en/ipad-13-3-lesson.png',
      ],
    },
  };
}

function buildCopyPasteGuide(meta) {
  return `====================================================================
APPLE APP STORE CONNECT — ENGLISH (en-US / en-GB) SUBMISSION PACK
Full Stack Academy  •  v${meta.version} (Build ${meta.buildNumber})
Bundle ID: ${meta.bundleId}  •  App Store ID: ${meta.appStoreId}
====================================================================

1. APP INFORMATION (Localization: English (U.S.) / English (U.K.))
--------------------------------------------------------------------
Name (${meta.characterCounts.title}):
${meta.title}

Subtitle (${meta.characterCounts.subtitle}):
${meta.subtitle}

Primary Category:   ${meta.category}
Secondary Category: ${meta.secondaryCategory}
Age Rating:         ${meta.ageRating}
Copyright:          ${meta.copyright}

2. VERSION INFORMATION (iOS ${meta.version})
--------------------------------------------------------------------
Promotional Text (${meta.characterCounts.promotionalText}):
${meta.promotionalText}

Keywords (${meta.characterCounts.keywords}):
${meta.keywords}

Support URL:
${meta.supportUrl}

Marketing URL:
${meta.marketingUrl}

Privacy Policy URL:
${meta.privacyPolicyUrl}

What's New in This Version (${meta.characterCounts.whatsNew}):
${meta.releaseNotes['en-US']}

3. FULL DESCRIPTION (${meta.characterCounts.description})
--------------------------------------------------------------------
${meta.description}

4. APP REVIEW INFORMATION
--------------------------------------------------------------------
Sign-In Required: NO (Uncheck "Sign-in required" — full Guest Mode works!)

Notes for App Review:
${meta.appReviewNotes}

5. EXPORT COMPLIANCE & APP PRIVACY
--------------------------------------------------------------------
• Uses Non-Exempt Encryption (ITSAppUsesNonExemptEncryption): NO (standard HTTPS/TLS only)
• Tracking (NSPrivacyTracking): NO (Does not track users across apps/websites)
• Required Reason API (PrivacyInfo.xcprivacy): NSPrivacyAccessedAPICategoryUserDefaults (CA92.1)
• Optional Account Data: Email & Name (only if user creates account for Cloud Sync / Certificate)
• Account Deletion: Supported in-app + via email (${meta.contactEmail})

6. SCREENSHOTS INCLUDED (ALL 24-BIT OPAQUE RGB PNG, NO ALPHA)
--------------------------------------------------------------------
• iPhone 6.7" / 6.9" Display (1290x2796):
  - iphone-67-1-landing.png
  - iphone-67-2-career-map.png
  - iphone-67-3-debug-roblox.png
  - iphone-67-4-guides-simulators.png

• iPhone 6.3" Display (1206x2622):
  - iphone-63-1-landing.png
  - iphone-63-2-career-map.png
  - iphone-63-3-debug-roblox.png
  - iphone-63-4-guides-simulators.png

• iPhone 6.1" Display (1179x2556):
  - iphone-61-1-landing.png
  - iphone-61-2-career-map.png
  - iphone-61-3-debug-roblox.png
  - iphone-61-4-guides-simulators.png

• iPad 13" Display (2048x2732 — required because supportsTablet=true):
  - ipad-13-1-landing.png
  - ipad-13-2-guides.png
  - ipad-13-3-lesson.png

• App Icon (1024x1024 opaque RGB PNG):
  - app-store-icon-1024x1024.png
`;
}

// ---- Minimal ZIP writer (Store/Deflate) so English bundle ZIP has zero extra deps ----
function createZipArchive(entries, outZipPath) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { zipPath, filePath } of entries) {
    const data = fs.readFileSync(filePath);
    const compressed = zlib.deflateRawSync(data, { level: 6 });
    const crc = crc32(data);
    const nameBuf = Buffer.from(zipPath, 'utf8');

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(8, 8); // Deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(outZipPath, Buffer.concat([...localParts, centralDir, eocd]));
}

function main() {
  fs.mkdirSync(EN_DIR, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fsda-appstore-en-'));

  try {
    console.log(`Generating English (en-US / en-GB) App Store assets for v${APP_VERSION} (build ${IOS_BUILD})...`);

    const ip67_1 = path.join(EN_DIR, 'iphone-67-1-landing.png');
    const ip67_2 = path.join(EN_DIR, 'iphone-67-2-career-map.png');
    const ip67_3 = path.join(EN_DIR, 'iphone-67-3-debug-roblox.png');
    const ip67_4 = path.join(EN_DIR, 'iphone-67-4-guides-simulators.png');

    renderIphone1Landing(tmpDir, ip67_1);
    renderIphone2CareerMap(tmpDir, ip67_2);
    renderIphone3DebugRoblox(tmpDir, ip67_3);
    renderIphone4GuidesSimulators(tmpDir, ip67_4);

    // Resize exact iPhone 6.3" (1206x2622) & iPhone 6.1" (1179x2556) opaque RGB24 PNGs
    const ipMasters = [
      { src: ip67_1, suffix: '1-landing.png' },
      { src: ip67_2, suffix: '2-career-map.png' },
      { src: ip67_3, suffix: '3-debug-roblox.png' },
      { src: ip67_4, suffix: '4-guides-simulators.png' },
    ];
    for (const m of ipMasters) {
      resizeRgbPng(m.src, path.join(EN_DIR, `iphone-63-${m.suffix}`), 1206, 2622);
      resizeRgbPng(m.src, path.join(EN_DIR, `iphone-61-${m.suffix}`), 1179, 2556);
    }

    // Render iPad 13" (2048x2732) opaque RGB24 PNGs
    renderIpad1Landing(tmpDir, path.join(EN_DIR, 'ipad-13-1-landing.png'));
    renderIpad2GuidesSimulators(tmpDir, path.join(EN_DIR, 'ipad-13-2-guides.png'));
    renderIpad3DebugRoblox(tmpDir, path.join(EN_DIR, 'ipad-13-3-lesson.png'));

    // Generate English App Store Connect JSON & copy-paste TXT
    const meta = buildEnglishMetadata();
    const jsonPath = path.join(EN_DIR, 'app-store-listing-en.json');
    const txtPath = path.join(EN_DIR, 'APP_STORE_CONNECT_EN_COPY.txt');
    fs.writeFileSync(jsonPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
    fs.writeFileSync(txtPath, buildCopyPasteGuide(meta), 'utf8');

    // Bundle complete ready-to-upload ZIP archive
    const zipEntries = [
      { zipPath: 'APP_STORE_CONNECT_EN_COPY.txt', filePath: txtPath },
      { zipPath: 'app-store-listing-en.json', filePath: jsonPath },
      { zipPath: 'app-store-icon-1024x1024.png', filePath: path.join(APP_STORE_DIR, 'app-store-icon-1024x1024.png') },
    ];

    for (const file of fs.readdirSync(EN_DIR).sort()) {
      if (file.endsWith('.png')) {
        const folder = file.startsWith('iphone-67-')
          ? 'screenshots/iphone-6.7-1290x2796'
          : file.startsWith('iphone-63-')
          ? 'screenshots/iphone-6.3-1206x2622'
          : file.startsWith('iphone-61-')
          ? 'screenshots/iphone-6.1-1179x2556'
          : 'screenshots/ipad-13-2048x2732';
        zipEntries.push({
          zipPath: `${folder}/${file}`,
          filePath: path.join(EN_DIR, file),
        });
      }
    }

    createZipArchive(zipEntries, EN_ZIP_OUT);
    console.log(`Generated 15 English App Store screenshots in ${path.relative(ROOT, EN_DIR)}`);
    console.log(`Generated English App Store metadata & copy sheet: ${path.relative(ROOT, txtPath)}`);
    console.log(`Generated ready-to-upload ZIP bundle: ${path.relative(ROOT, EN_ZIP_OUT)} (${(fs.statSync(EN_ZIP_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
    console.log('Character counts:', meta.characterCounts);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
