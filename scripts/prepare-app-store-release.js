import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const appStoreDir = path.resolve(ROOT, 'public', 'app-store');
const expoAssetsDir = path.resolve(ROOT, 'expo-mobile-app', 'assets');
const BASE_URL = process.env.FSDA_SCREENSHOT_URL || 'http://localhost:3000';

const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean);

fs.mkdirSync(appStoreDir, { recursive: true });
fs.mkdirSync(expoAssetsDir, { recursive: true });

// ---- Pure-Node CRC32 + Opaque 24-bit RGB PNG (colorType=2) encoder/decoder ----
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
  const rowSize = size * 3;
  const rawData = Buffer.alloc(size * (rowSize + 1));
  const half = size / 2;

  let offset = 0;
  for (let y = 0; y < size; y += 1) {
    rawData[offset++] = 0;
    const ny = y / size;

    for (let x = 0; x < size; x += 1) {
      const nx = x / size;

      let r = 2 + Math.round(ny * 13);
      let g = 6 + Math.round(ny * 17);
      let b = 23 + Math.round(ny * 28);

      const distCenter = Math.hypot(x - half, y - half) / size;
      if (distCenter < 0.56) {
        const glow = Math.pow(1 - distCenter / 0.56, 2);
        r = Math.min(255, Math.round(r + 65 * glow * (1 - nx * 0.4)));
        g = Math.min(255, Math.round(g + 120 * glow * (0.4 + nx * 0.6)));
        b = Math.min(255, Math.round(b + 215 * glow));
      }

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

        if (sdfBox > -size * 0.008) {
          r = Math.min(255, r + 55);
          g = Math.min(255, g + 55);
          b = Math.min(255, b + 55);
        }
      }

      const strokeRadius = size * 0.032;
      const dLeftTop = distanceToSegment(x, y, size * 0.38, size * 0.36, size * 0.27, size * 0.5);
      const dLeftBot = distanceToSegment(x, y, size * 0.27, size * 0.5, size * 0.38, size * 0.64);
      const dRightTop = distanceToSegment(x, y, size * 0.62, size * 0.36, size * 0.73, size * 0.5);
      const dRightBot = distanceToSegment(x, y, size * 0.73, size * 0.5, size * 0.62, size * 0.64);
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
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // RGB opaque (no alpha)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', deflated),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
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
  ihdr[8] = 8;
  ihdr[9] = 2; // Truecolor 24-bit RGB without alpha (Apple App Store requirement)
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

function decodePngToRgb(buf) {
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
    const alpha = recon[i + 3] / 255;
    rgb[j] = Math.round(recon[i] * alpha + 2 * (1 - alpha));
    rgb[j + 1] = Math.round(recon[i + 1] * alpha + 6 * (1 - alpha));
    rgb[j + 2] = Math.round(recon[i + 2] * alpha + 23 * (1 - alpha));
  }
  return { width, height, rgb };
}

function writeOpaqueRgb24Png(pngBuf, outPath, expectedW, expectedH) {
  const { width, height, rgb } = decodePngToRgb(pngBuf);
  if (width !== expectedW || height !== expectedH) {
    throw new Error(`Unexpected screenshot dimensions for ${path.basename(outPath)}: got ${width}x${height}, expected ${expectedW}x${expectedH}`);
  }
  fs.writeFileSync(outPath, encodeRgbPng(width, height, rgb));
}

function findChromeBinary() {
  for (const bin of CHROME_CANDIDATES) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('No headless Chromium binary found for real Polish App Store screenshot capture.');
}

async function launchHeadlessChrome(userDataDir) {
  const chromeBin = findChromeBinary();
  const proc = spawn(
    chromeBin,
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-sync',
      '--metrics-recording-only',
      '--mute-audio',
      '--hide-scrollbars',
      '--lang=pl-PL',
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=0',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools endpoint. stderr:\n${stderrBuf}`));
    }, 15000);

    const onData = (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    };
    proc.stderr.on('data', onData);
    proc.stdout.on('data', onData);
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early with code ${code}. stderr:\n${stderrBuf}`));
    });
  });

  const portMatch = wsUrl.match(/:(\d+)\//);
  const port = Number(portMatch[1]);
  return { proc, port, wsUrl };
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.ws = null;
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`CDP error (${msg.error.code}): ${msg.error.message}`));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function captureRealAppScreen(cdp, {
  url,
  cssWidth,
  cssHeight,
  dpr,
  mobile,
  outPath,
}) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: cssWidth,
    height: cssHeight,
    deviceScaleFactor: dpr,
    mobile,
    screenWidth: cssWidth,
    screenHeight: cssHeight,
  });

  await cdp.send('Emulation.setUserAgentOverride', {
    userAgent: mobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
      : 'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
    acceptLanguage: 'pl-PL,pl;q=0.9',
    platform: mobile ? 'iPhone' : 'iPad',
  });

  await cdp.send('Page.navigate', { url });

  const renderCheck = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `
      (async () => {
        const deadline = Date.now() + 20000;
        while (Date.now() < deadline) {
          const text = (document.body?.innerText || '').trim();
          const hasLoadingStatus =
            text.includes('Loading view...') ||
            text.includes('Ładowanie widoku...') ||
            Boolean(document.querySelector('[role="status"]'));
          const mainEl = document.querySelector('main');
          const mainText = (mainEl?.innerText || '').trim();
          const mainHeight = mainEl ? mainEl.getBoundingClientRect().height : 0;
          const hasHeading = Boolean(document.querySelector('main h1, main h2'));
          if (
            document.readyState === 'complete' &&
            !hasLoadingStatus &&
            mainText.length > 120 &&
            mainHeight > 220 &&
            hasHeading
          ) {
            break;
          }
          await new Promise((r) => setTimeout(r, 200));
        }

        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        const imgs = Array.from(document.images || []);
        await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => {
          img.onload = r;
          img.onerror = r;
          setTimeout(r, 3000);
        })));
        await new Promise((r) => setTimeout(r, 450));

        const finalText = (document.body?.innerText || '').trim();
        const mainText = (document.querySelector('main')?.innerText || '').trim();
        return {
          hasLoading: finalText.includes('Loading view...') || finalText.includes('Ładowanie widoku...'),
          mainTextLength: mainText.length,
          sample: mainText.slice(0, 140),
        };
      })()
    `,
  });

  const checkVal = renderCheck?.result?.value;
  if (!checkVal || checkVal.hasLoading || checkVal.mainTextLength < 80) {
    throw new Error(
      `Page did not finish rendering real UI for ${url} (${path.basename(outPath)}): ${JSON.stringify(checkVal)}`
    );
  }

  await cdp.send('Runtime.evaluate', {
    expression: `
      (() => {
        window.scrollTo(0, 0);
        const styleId = '__fsda_capture_clean';
        if (!document.getElementById(styleId)) {
          const st = document.createElement('style');
          st.id = styleId;
          st.textContent = '::-webkit-scrollbar { display: none !important; }';
          document.head.appendChild(st);
        }
      })()
    `,
  });
  await sleep(250);

  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
  });

  const pngBuf = Buffer.from(data, 'base64');
  writeOpaqueRgb24Png(pngBuf, outPath, cssWidth * dpr, cssHeight * dpr);
  console.log(`Captured REAL Polish screenshot: ${path.relative(ROOT, outPath)} (${cssWidth * dpr}x${cssHeight * dpr} RGB24)`);
}

function buildPolishCopyPasteGuide(meta) {
  return `====================================================================
APPLE APP STORE CONNECT — POLSKA PACZKA (pl-PL)
Full Stack Academy  •  v${meta.version} (Build ${meta.buildNumber})
Bundle ID: ${meta.bundleId}
====================================================================

1. INFORMACJE O APLIKACJI (Lokalizacja: Polski / pl-PL)
--------------------------------------------------------------------
Nazwa (${meta.title.length}/30):
${meta.title}

Podtytuł (${meta.subtitle.length}/30):
${meta.subtitle}

Kategoria główna:    ${meta.category}
Kategoria dodatkowa: ${meta.secondaryCategory}
Kategoria wiekowa:   ${meta.ageRating}

2. INFORMACJE O WERSJI (iOS ${meta.version})
--------------------------------------------------------------------
Tekst promocyjny (${meta.promotionalText.length}/170):
${meta.promotionalText}

Słowa kluczowe (${meta.keywords.length}/100):
${meta.keywords}

URL wsparcia (Support URL):
${meta.supportUrl}

URL marketingowy:
${meta.marketingUrl}

URL polityki prywatności:
${meta.privacyPolicyUrl}

Co nowego w tej wersji (${(meta.releaseNotes?.['pl-PL'] || '').length}/4000):
${meta.releaseNotes?.['pl-PL'] || ''}

3. PEŁNY OPIS (${meta.description.length}/4000)
--------------------------------------------------------------------
${meta.description}

4. UWAGI DLA RECENZENTA (App Review Notes)
--------------------------------------------------------------------
${meta.appReviewNotes}

5. PRAWDZIWE ZRZUTY EKRANU W PACZCE (24-BIT RGB PNG BEZ ALFA)
--------------------------------------------------------------------
• iPhone 6.7" / 6.9" (1290x2796):
  - iphone-67-1-landing.png
  - iphone-67-2-map.png
  - iphone-67-3-lesson.png
  - iphone-67-4-guides.png

• iPhone 6.3" (1206x2622):
  - iphone-63-1-landing.png
  - iphone-63-2-map.png
  - iphone-63-3-lesson.png
  - iphone-63-4-guides.png

• iPhone 6.1" (1179x2556):
  - iphone-61-1-landing.png
  - iphone-61-2-map.png
  - iphone-61-3-lesson.png
  - iphone-61-4-guides.png

• iPad 13" (2048x2732):
  - ipad-13-1-landing.png
  - ipad-13-2-guides.png
  - ipad-13-3-lesson.png

• Ikona aplikacji (1024x1024 RGB PNG bez alfa):
  - app-store-icon-1024x1024.png
`;
}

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
    localHeader.writeUInt16LE(8, 8);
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

function writePolishZipBundle() {
  const plJsonPath = path.join(appStoreDir, 'karta-app-store.json');
  const plTxtPath = path.join(appStoreDir, 'APP_STORE_CONNECT_PL_COPY.txt');
  const plZipOut = path.join(ROOT, 'public', 'fullstack-academy-app-store-pl.zip');

  const meta = JSON.parse(fs.readFileSync(plJsonPath, 'utf8'));
  fs.writeFileSync(plTxtPath, buildPolishCopyPasteGuide(meta), 'utf8');

  const screenshotFiles = [
    'iphone-67-1-landing.png',
    'iphone-67-2-map.png',
    'iphone-67-3-lesson.png',
    'iphone-67-4-guides.png',
    'iphone-63-1-landing.png',
    'iphone-63-2-map.png',
    'iphone-63-3-lesson.png',
    'iphone-63-4-guides.png',
    'iphone-61-1-landing.png',
    'iphone-61-2-map.png',
    'iphone-61-3-lesson.png',
    'iphone-61-4-guides.png',
    'ipad-13-1-landing.png',
    'ipad-13-2-guides.png',
    'ipad-13-3-lesson.png',
  ];

  const zipEntries = [
    { zipPath: 'APP_STORE_CONNECT_PL_COPY.txt', filePath: plTxtPath },
    { zipPath: 'karta-app-store.json', filePath: plJsonPath },
    { zipPath: 'app-store-icon-1024x1024.png', filePath: path.join(appStoreDir, 'app-store-icon-1024x1024.png') },
  ];

  for (const file of screenshotFiles) {
    const folder = file.startsWith('iphone-67-')
      ? 'screenshots/iphone-6.7-1290x2796'
      : file.startsWith('iphone-63-')
      ? 'screenshots/iphone-6.3-1206x2622'
      : file.startsWith('iphone-61-')
      ? 'screenshots/iphone-6.1-1179x2556'
      : 'screenshots/ipad-13-2048x2732';
    zipEntries.push({
      zipPath: `${folder}/${file}`,
      filePath: path.join(appStoreDir, file),
    });
  }

  createZipArchive(zipEntries, plZipOut);
  console.log(
    `Generated ready-to-upload Polish ZIP bundle: ${path.relative(ROOT, plZipOut)} (${(fs.statSync(plZipOut).size / 1024 / 1024).toFixed(2)} MB)`
  );
}

async function main() {
  if (process.argv.includes('--zip-only')) {
    writePolishZipBundle();
    return;
  }

  const iosIconBuffer = generateOpaqueIosIconPng(1024);
  fs.writeFileSync(path.join(appStoreDir, 'app-store-icon-1024x1024.png'), iosIconBuffer);
  fs.writeFileSync(path.join(expoAssetsDir, 'ios-icon-1024x1024.png'), iosIconBuffer);
  console.log(`Generated opaque 1024x1024 iOS App Store icon (${iosIconBuffer.length} bytes)`);

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fsda-chrome-pl-'));
  let chrome = null;
  let cdp = null;

  try {
    console.log(`Launching real headless Chromium to capture live Polish app from ${BASE_URL}...`);
    chrome = await launchHeadlessChrome(profileDir);

    const targets = await (await fetch(`http://127.0.0.1:${chrome.port}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Could not find page WebSocket target from Chromium.');
    }

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    const demoStudentPl = {
      id: 'student-preview-pl',
      name: 'Jan Kowalski',
      email: 'jan.kowalski@example.com',
      role: 'student',
      xp: 2850,
      level: 7,
      streakDays: 9,
      streakFreezes: 2,
      lives: 5,
      maxLives: 5,
      completedLessons: [
        'fund-1', 'fund-2', 'fund-3', 'fund-4', 'fund-6', 'fund-5',
        'html-7', 'html-10', 'html-8', 'html-11', 'html-4', 'html-12',
      ],
      completedProjects: ['proj-1', 'proj-2'],
      badges: ['first_lesson', 'streak_7', 'html_master'],
      weeklyGoalMinutes: 120,
      weeklySpentMinutes: 85,
      language: 'pl',
    };

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        try {
          window.__FSDA_MOBILE_APP__ = true;
          window.localStorage.setItem('fsda_language_v1', 'pl');
          window.localStorage.setItem('fs_academy_theme_v1', 'dark');
          window.localStorage.setItem('fsda_cookie_consent_v1', 'essential');
          window.localStorage.setItem('fsda_is_authenticated_v7', 'true');
          window.localStorage.setItem('fsda_current_user_v7', ${JSON.stringify(JSON.stringify(demoStudentPl))});
          Object.defineProperty(navigator, 'language', { get: () => 'pl-PL' });
          Object.defineProperty(navigator, 'languages', { get: () => ['pl-PL', 'pl'] });
        } catch (e) {}
      `,
    });

    const iphoneScreens = [
      { suffix: '1-landing.png', url: `${BASE_URL}/?tab=dashboard` },
      { suffix: '2-map.png', url: `${BASE_URL}/?tab=modules` },
      { suffix: '3-lesson.png', url: `${BASE_URL}/?tab=lesson` },
      { suffix: '4-guides.png', url: `${BASE_URL}/?tab=guides` },
    ];

    const iphoneDevices = [
      { prefix: 'iphone-67', cssWidth: 430, cssHeight: 932, dpr: 3 }, // 1290x2796
      { prefix: 'iphone-63', cssWidth: 402, cssHeight: 874, dpr: 3 }, // 1206x2622
      { prefix: 'iphone-61', cssWidth: 393, cssHeight: 852, dpr: 3 }, // 1179x2556
    ];

    for (const dev of iphoneDevices) {
      for (const scr of iphoneScreens) {
        await captureRealAppScreen(cdp, {
          url: scr.url,
          cssWidth: dev.cssWidth,
          cssHeight: dev.cssHeight,
          dpr: dev.dpr,
          mobile: true,
          outPath: path.join(appStoreDir, `${dev.prefix}-${scr.suffix}`),
        });
      }
    }

    const ipadScreens = [
      { file: 'ipad-13-1-landing.png', url: `${BASE_URL}/?tab=dashboard` },
      { file: 'ipad-13-2-guides.png', url: `${BASE_URL}/?tab=guides` },
      { file: 'ipad-13-3-lesson.png', url: `${BASE_URL}/?tab=lesson` },
    ];

    for (const scr of ipadScreens) {
      await captureRealAppScreen(cdp, {
        url: scr.url,
        cssWidth: 1024,
        cssHeight: 1366,
        dpr: 2,
        mobile: false,
        outPath: path.join(appStoreDir, scr.file),
      });
    }

    console.log(`Generated 15 REAL Polish App Store screenshots in ${path.relative(ROOT, appStoreDir)}`);
    writePolishZipBundle();
  } finally {
    if (cdp) cdp.close();
    if (chrome?.proc) {
      try {
        chrome.proc.kill('SIGKILL');
      } catch {
        // ignore
      }
    }
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
