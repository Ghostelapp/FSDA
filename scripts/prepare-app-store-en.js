import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const APP_STORE_DIR = path.join(ROOT, 'public', 'app-store');
const EN_DIR = path.join(APP_STORE_DIR, 'en');
const EXPO_APP_JSON = path.join(ROOT, 'expo-mobile-app', 'app.json');
const EN_ZIP_OUT = path.join(ROOT, 'public', 'fullstack-academy-app-store-en.zip');
const BASE_URL = process.env.FSDA_SCREENSHOT_URL || 'http://localhost:3000';

const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean);

const expoCfg = JSON.parse(fs.readFileSync(EXPO_APP_JSON, 'utf8'));
const APP_VERSION = expoCfg?.expo?.version || '3.2.5';
const IOS_BUILD = String(expoCfg?.expo?.ios?.buildNumber || '18');
const BUNDLE_ID = expoCfg?.expo?.ios?.bundleIdentifier || 'com.fullstackacademy.app';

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
    // Composite over dark app background #020617 so alpha removal stays crisp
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

// ---- Minimal Chrome DevTools Protocol (CDP) driver using Node 22 native WebSocket ----
function findChromeBinary() {
  for (const bin of CHROME_CANDIDATES) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('No headless Chromium binary found for real screenshot capture.');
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
      '--lang=en-US',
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
  setupExpression,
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
    acceptLanguage: 'en-US,en;q=0.9',
    platform: mobile ? 'iPhone' : 'iPad',
  });

  await cdp.send('Page.navigate', { url });

  // Poll until React + lazy Suspense chunk + fonts + images have completely finished rendering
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

  if (setupExpression) {
    await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      expression: setupExpression,
    });
    await sleep(600);
  }

  // Ensure top scroll & hide scrollbars cleanly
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
  console.log(`Captured REAL screenshot: ${path.relative(ROOT, outPath)} (${cssWidth * dpr}x${cssHeight * dpr} RGB24)`);
}

// ---- English App Store Connect Metadata (en-US & en-GB) ----
function buildEnglishMetadata() {
  const title = 'Full Stack Academy — Learn IT';
  const subtitle = 'Learn Code, React, SQL & Git';
  const promotionalText =
    `v${APP_VERSION} Open Edition: 30 Debug Lab challenges, 96 lessons, Developer Career 1.0, Roblox Studio 3D & 7 simulators — 100% free with zero paywalls.`;
  const keywords =
    'coding,javascript,react,html,css,sql,git,nodejs,typescript,webdev,debug,ide,bootcamp,roblox,python';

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
    '• 13 Engineering Guides and public lessons readable immediately without sign-in.',
    '• 12 GitHub Portfolio Projects with clean specifications and architecture checklists.',
    '• Earn a verifiable PDF Completion Certificate.',
    '',
    'PRIVACY-FIRST & FREE FOREVER',
    '• Free account with Sign in with Apple, Google, or Email to sync progress across devices.',
    '• Full in-app account deletion anytime from your Profile settings.',
    '• No cross-app tracking (NSPrivacyTracking = false) and no mandatory subscriptions.',
  ].join('\n');

  const whatsNewEnUS = [
    '• Practice with 30 Debug Lab challenges and step-by-step progressive hints.',
    '• Quickly reach Updates, Release Center, and Junior & Roblox lessons right from the navigation.',
    '• After watching an optional rewarded ad, see the exact reward (Hearts or XP) confirmed by the server.',
    '• Improved iPhone & iPad layout responsiveness and English localization.',
  ].join('\n');

  const appReviewNotes = [
    'Full Stack Academy is a 100% free interactive coding education app (no paid subscriptions or in-app purchases).',
    '',
    '1. Public & Student Access: The Home page, Open Knowledge Base, Public Lessons, and 13 Engineering Guides are accessible without signing in. The interactive Student Workspace (15 modules, 96 lessons, 30 Debug Lab challenges, 7 simulators, and Junior & Roblox Studio track) uses a free account via Sign in with Apple, Google, or Email to persist progress, XP, and certificates.',
    '2. Account Deletion: Users can delete their account and cloud data directly in-app (Profile Settings -> Delete Account).',
    '3. Language Switcher: The app supports both English and Polish via the EN/PL switcher in the top navigation bar and automatically follows the device locale.',
    '4. Optional Rewarded Ads: Non-personalized Google AdMob rewarded ads are strictly optional (hearts regenerate over time and via review drills). No cross-app tracking is performed (NSPrivacyTracking = false).',
  ].join('\n');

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
      publicKnowledgeBaseWithoutSignIn: true,
      studentWorkspaceRequiresFreeSignIn: true,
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
Sign-In Required: YES — provide your dedicated Apple Review demo email & password directly in App Store Connect (never store credentials in git).

Notes for App Review:
${meta.appReviewNotes}

5. EXPORT COMPLIANCE & APP PRIVACY
--------------------------------------------------------------------
• Uses Non-Exempt Encryption (ITSAppUsesNonExemptEncryption): NO (standard HTTPS/TLS only)
• Tracking (NSPrivacyTracking): NO (Does not track users across apps/websites)
• Required Reason API (PrivacyInfo.xcprivacy): NSPrivacyAccessedAPICategoryUserDefaults (CA92.1)
• Optional Account Data: Email & Name (only if user creates account for Cloud Sync / Certificate)
• Account Deletion: Supported in-app + via email (${meta.contactEmail})

6. REAL IN-APP SCREENSHOTS INCLUDED (24-BIT OPAQUE RGB PNG, NO ALPHA)
--------------------------------------------------------------------
• iPhone 6.7" / 6.9" Display (1290x2796 — native 3x retina):
  - iphone-67-1-landing.png
  - iphone-67-2-career-map.png
  - iphone-67-3-debug-roblox.png
  - iphone-67-4-guides-simulators.png

• iPhone 6.3" Display (1206x2622 — native 3x retina):
  - iphone-63-1-landing.png
  - iphone-63-2-career-map.png
  - iphone-63-3-debug-roblox.png
  - iphone-63-4-guides-simulators.png

• iPhone 6.1" Display (1179x2556 — native 3x retina):
  - iphone-61-1-landing.png
  - iphone-61-2-career-map.png
  - iphone-61-3-debug-roblox.png
  - iphone-61-4-guides-simulators.png

• iPad 13" Display (2048x2732 — native 2x retina, required for supportsTablet=true):
  - ipad-13-1-landing.png
  - ipad-13-2-guides.png
  - ipad-13-3-lesson.png

• App Icon (1024x1024 opaque RGB PNG):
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

async function main() {
  fs.mkdirSync(EN_DIR, { recursive: true });
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fsda-chrome-en-'));
  let chrome = null;
  let cdp = null;

  try {
    console.log(`Launching real headless Chromium to capture live English app from ${BASE_URL}...`);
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

    const demoStudent = {
      id: 'student-preview-en',
      name: 'Alex Carter',
      email: 'alex.carter@example.com',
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
      language: 'en',
    };

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        try {
          window.__FSDA_MOBILE_APP__ = true;
          window.localStorage.setItem('fsda_language_v1', 'en');
          window.localStorage.setItem('fs_academy_theme_v1', 'dark');
          window.localStorage.setItem('fsda_cookie_consent_v1', 'essential');
          window.localStorage.setItem('fsda_is_authenticated_v7', 'true');
          window.localStorage.setItem('fsda_current_user_v7', ${JSON.stringify(JSON.stringify(demoStudent))});
          Object.defineProperty(navigator, 'language', { get: () => 'en-US' });
          Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
        } catch (e) {}
      `,
    });

    // Real live app screens in English:
    // 1. Dashboard (My learning — actual main screen users see upon opening the iOS app)
    // 2. Syllabus / Modules (15-module full-stack curriculum)
    // 3. Interactive Lesson (Audio Narrator, Practice & Code Workshop)
    // 4. Debug Lab (30 real bug-fixing challenges with live editor)
    const iphoneScreens = [
      { suffix: '1-landing.png', url: `${BASE_URL}/?tab=dashboard` },
      { suffix: '2-career-map.png', url: `${BASE_URL}/?tab=modules` },
      { suffix: '3-debug-roblox.png', url: `${BASE_URL}/?tab=lesson` },
      { suffix: '4-guides-simulators.png', url: `${BASE_URL}/?tab=debug_lab` },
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
          outPath: path.join(EN_DIR, `${dev.prefix}-${scr.suffix}`),
        });
      }
    }

    // iPad 13" (2048x2732 = 1024x1366 @ 2x retina)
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
        outPath: path.join(EN_DIR, scr.file),
      });
    }

    const meta = buildEnglishMetadata();
    const jsonPath = path.join(EN_DIR, 'app-store-listing-en.json');
    const txtPath = path.join(EN_DIR, 'APP_STORE_CONNECT_EN_COPY.txt');
    fs.writeFileSync(jsonPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
    fs.writeFileSync(txtPath, buildCopyPasteGuide(meta), 'utf8');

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
    console.log(`Generated 15 REAL English App Store screenshots in ${path.relative(ROOT, EN_DIR)}`);
    console.log(`Generated ready-to-upload ZIP bundle: ${path.relative(ROOT, EN_ZIP_OUT)} (${(fs.statSync(EN_ZIP_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
    console.log('Character counts:', meta.characterCounts);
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
