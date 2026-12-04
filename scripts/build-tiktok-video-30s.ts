/**
 * Generates vertical 9:16 (1080x1920, 30fps, 30.0s) TikTok / Reels / Shorts Promo Videos
 * for Full Stack Developer Academy (PL & EN) with synchronized 124 BPM stereo music (-14 LUFS).
 *
 * Output files:
 *  - public/promo/fsda-tiktok-30s.mp4
 *  - public/promo/fsda-tiktok-30s-en.mp4
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const tmpDir = '/tmp/fsda-tiktok-30s-build';
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });

interface SceneDef {
  id: number;
  duration: number;
  bgImage: string;
  chapter: string;
  badge: string;
  title1: string;
  title2: string;
  accentColor: string;
  subtitle1: string;
  subtitle2: string;
  cards: Array<{ tag: string; title: string; desc: string; color: string }>;
  footerPill: string;
}

const SCENES_PL: SceneDef[] = [
  {
    id: 1,
    duration: 4.5,
    bgImage: 'src/assets/images/fb_story_vertical_fsda_1796139962142.jpg',
    chapter: '01 / 06  •  START OD ZERA',
    badge: '100% DARMOWA PLATFORMA IT',
    title1: 'ZOSTAŃ FULL STACK',
    title2: 'DEVELOPEREM',
    accentColor: '#38bdf8',
    subtitle1: 'Koniec z suchą teorią! Pisz działający kod',
    subtitle2: 'prosto w przeglądarce — bez instalacji.',
    cards: [
      { tag: 'FRONTEND', title: 'HTML5 • CSS3 • React 19 • TS', desc: 'Nowoczesne interfejsy i aplikacje SPA', color: '#818cf8' },
      { tag: 'BACKEND & BAZY', title: 'Node.js • PostgreSQL • Docker', desc: 'REST API, bazy SQL, testy i wdrożenia CI/CD', color: '#38bdf8' },
      { tag: 'EDYCJA OTWARTA', title: '16 Modułów • 130+ Lekcji', desc: 'Dostęp od ręki za 0 zł — bez podpinania karty', color: '#34d399' },
    ],
    footerPill: 'FSDA.TECH  •  KODUJ OD 1. MINUTY',
  },
  {
    id: 2,
    duration: 5.5,
    bgImage: 'src/assets/images/dark_studio_coding_1794680584416.jpg',
    chapter: '02 / 06  •  METODYKA 80%',
    badge: 'RUSZTOWANIE KODU 80% + TESTY',
    title1: 'KODUJ W IDE',
    title2: 'Z PODPOWIEDZIAMI',
    accentColor: '#818cf8',
    subtitle1: 'Nie zaczynasz od pustego ekranu — uzupełniasz',
    subtitle2: 'kluczowe 20% logiki i odpalasz testy na żywo!',
    cards: [
      { tag: 'KROK 1 • SZKIELET 80%', title: 'const remaining = limit - spent;', desc: 'Gotowy szkielet funkcji + analogia z życia', color: '#38bdf8' },
      { tag: 'KROK 2 • WERYFIKACJA', title: '3/3 Testy Jednostkowe Zaliczono', desc: 'Natychmiastowy podgląd wyniku i analiza błędów', color: '#34d399' },
      { tag: 'KROK 3 • GRYWALIZACJA', title: '+180 XP • Seria Dni • Ranking', desc: 'Lektor audio PL/EN, fiszki SM-2 i quizy', color: '#fbbf24' },
    ],
    footerPill: 'WBUDOWANE IDE  •  ZERO KONFIGURACJI',
  },
  {
    id: 3,
    duration: 5.5,
    bgImage: 'src/assets/images/fsda_promo_simulators_1794946797724.jpg',
    chapter: '03 / 06  •  6 SYMULATORÓW',
    badge: 'PRAWDZIWY WARSZTAT INŻYNIERA',
    title1: '6 SYMULATORÓW',
    title2: 'W PRZEGLĄDARCE',
    accentColor: '#34d399',
    subtitle1: 'Trenuj narzędzia, których używają seniorzy',
    subtitle2: 'w pracy — wszystko działa interaktywnie:',
    cards: [
      { tag: 'TERMINAL & BAZY', title: 'Bash & Git + Studio SQL (JOIN)', desc: 'Prawdziwy silnik PostgreSQL i komendy Git', color: '#34d399' },
      { tag: 'ARCHITEKTURA', title: 'Studio REST API + Event Loop JS', desc: 'Wizualizacja Call Stack, Promise i Web APIs', color: '#38bdf8' },
      { tag: 'REKRUTACJA IT', title: 'Live Coding & Mock Interview', desc: '14 wyzwań algorytmicznych i pytania z rozmów', color: '#c084fc' },
    ],
    footerPill: '6 SYMULATORÓW  •  288 PYTAŃ QUIZOWYCH',
  },
  {
    id: 4,
    duration: 5.5,
    bgImage: 'src/assets/images/fb_post_square_kids_roblox_1796139959615.jpg',
    chapter: '04 / 06  •  ROBLOX JUNIOR',
    badge: 'OSOBNY MODUŁ DLA DZIECI 7–16 LAT',
    title1: 'KURS DLA DZIECI',
    title2: '& ROBLOX STUDIO',
    accentColor: '#fbbf24',
    subtitle1: 'Twórz własne gry 3D Obby, Tycoon i skrypty',
    subtitle2: 'Luau oraz eksportuj gotowy świat do Roblox!',
    cards: [
      { tag: '36 MISJI GRY', title: 'Klocki Logiczne + Skrypty Luau', desc: 'Od pierwszego toru przeszkód Obby po własny sklep', color: '#fbbf24' },
      { tag: 'SYMULATOR 2D/3D', title: 'Testuj Fizykę i Lawę na Żywo', desc: 'Interaktywny podgląd postaci i punktów w aplikacji', color: '#34d399' },
      { tag: 'EKSPORT DO ROBLOX', title: 'Pobierz Plik .RBXLX 1 Kliknięciem', desc: 'Otwórz gotową mapę bezpośrednio w Roblox Studio!', color: '#38bdf8' },
    ],
    footerPill: 'MODUŁ 16  •  NAUKA PRZEZ TWORZENIE GIER',
  },
  {
    id: 5,
    duration: 4.5,
    bgImage: 'src/assets/images/showcase_certificate_desk_1794679573054.jpg',
    chapter: '05 / 06  •  PORTFOLIO & KARIERA',
    badge: 'PROJEKTY DO CV & CERTYFIKAT',
    title1: '12 PROJEKTÓW',
    title2: 'I CERTYFIKAT',
    accentColor: '#c084fc',
    subtitle1: 'Zbuduj konkretne aplikacje na GitHub,',
    subtitle2: 'przejdź Code Review i wygeneruj dyplom.',
    cards: [
      { tag: 'PORTFOLIO GITHUB', title: 'SaaS Dashboard • E-Commerce • API', desc: '12 kompletnych projektów z architekturą Full Stack', color: '#818cf8' },
      { tag: 'CERTYFIKAT UKOŃCZENIA', title: 'Imienny Dyplom z Identyfikatorem', desc: 'Gotowy do pobrania w PDF i dodania na LinkedIn', color: '#fbbf24' },
      { tag: 'BAZA WIEDZY SEO', title: 'Poradniki i Ściągi bez Logowania', desc: 'Fiszki SM-2, ściągi kodowe i kreator ścieżki kariery', color: '#34d399' },
    ],
    footerPill: 'GOTOWE PORTFOLIO DO PIERWSZEJ PRACY W IT',
  },
  {
    id: 6,
    duration: 4.5,
    bgImage: 'src/assets/images/fb_story_vertical_fsda_1796139962142.jpg',
    chapter: '06 / 06  •  DOŁĄCZ TERAZ',
    badge: 'START W 10 SEKUND • 0 ZŁ',
    title1: 'ZACZNIJ NAUKĘ',
    title2: 'ZA DARMO!',
    accentColor: '#34d399',
    subtitle1: 'Wejdź na stronę lub kliknij link w BIO',
    subtitle2: 'i napisz swój pierwszy program już dziś!',
    cards: [
      { tag: '16 MODUŁÓW', title: '130+ Lekcji Full Stack & AI', desc: 'Kompletna ścieżka od podstaw do wdrożenia', color: '#38bdf8' },
      { tag: 'STREFA JUNIOR', title: '36 Misji Roblox Studio (7–16 lat)', desc: 'Osobny moduł z eksportem gier .rbxlx', color: '#fbbf24' },
      { tag: 'LINK W BIO', title: 'FSDA.TECH — Otwórz w Przeglądarce', desc: 'Działa na komputerze, telefonie, iOS i Android!', color: '#34d399' },
    ],
    footerPill: 'FSDA.TECH  •  KLIKNIJ LINK W BIO!',
  },
];

const SCENES_EN: SceneDef[] = [
  {
    id: 1,
    duration: 4.5,
    bgImage: 'src/assets/images/fb_story_vertical_fsda_1796139962142.jpg',
    chapter: '01 / 06  •  ZERO TO FULL STACK',
    badge: '100% FREE CODING ACADEMY',
    title1: 'BECOME A FULL STACK',
    title2: 'DEVELOPER',
    accentColor: '#38bdf8',
    subtitle1: 'Skip boring theory! Write real working code',
    subtitle2: 'right in your browser — zero setup needed.',
    cards: [
      { tag: 'FRONTEND', title: 'HTML5 • CSS3 • React 19 • TS', desc: 'Build modern responsive web apps & UIs', color: '#818cf8' },
      { tag: 'BACKEND & SQL', title: 'Node.js • PostgreSQL • Docker', desc: 'REST APIs, SQL databases, testing & CI/CD', color: '#38bdf8' },
      { tag: 'OPEN ACCESS', title: '16 Modules • 130+ Lessons', desc: '100% free access — no credit card required', color: '#34d399' },
    ],
    footerPill: 'FSDA.TECH  •  START CODING IN 10 SECONDS',
  },
  {
    id: 2,
    duration: 5.5,
    bgImage: 'src/assets/images/dark_studio_coding_1794680584416.jpg',
    chapter: '02 / 06  •  80% SCAFFOLDING',
    badge: '80% READY CODE + LIVE TESTS',
    title1: 'CODE IN BROWSER',
    title2: 'WITH SMART HINTS',
    accentColor: '#818cf8',
    subtitle1: 'Never stare at a blank screen — complete',
    subtitle2: 'the core 20% logic and pass instant unit tests!',
    cards: [
      { tag: 'STEP 1 • 80% STARTER', title: 'const remaining = limit - spent;', desc: 'Pre-built code skeleton + real-world analogies', color: '#38bdf8' },
      { tag: 'STEP 2 • LIVE TESTS', title: '3/3 Unit Tests Passed Instantly', desc: 'Real-time output preview & error diagnostics', color: '#34d399' },
      { tag: 'STEP 3 • GAMIFIED XP', title: '+180 XP • Daily Streak • Leaderboard', desc: 'Audio narrator, SM-2 flashcards & quizzes', color: '#fbbf24' },
    ],
    footerPill: 'BUILT-IN CLOUD IDE  •  ZERO INSTALLATION',
  },
  {
    id: 3,
    duration: 5.5,
    bgImage: 'src/assets/images/fsda_promo_simulators_1794946797724.jpg',
    chapter: '03 / 06  •  6 SIMULATORS',
    badge: 'REAL ENGINEERING WORKBENCH',
    title1: '6 INTERACTIVE',
    title2: 'SIMULATORS',
    accentColor: '#34d399',
    subtitle1: 'Master production tools used by senior devs',
    subtitle2: 'with hands-on interactive sandboxes:',
    cards: [
      { tag: 'TERMINAL & SQL', title: 'Bash & Git + SQL Studio (JOIN)', desc: 'Real in-browser PostgreSQL engine & Git CLI', color: '#34d399' },
      { tag: 'ARCHITECTURE', title: 'REST API Studio + JS Event Loop', desc: 'Visualize Call Stack, Promises & Web APIs', color: '#38bdf8' },
      { tag: 'TECH INTERVIEWS', title: 'Live Coding & Mock Interview', desc: '14 algorithmic challenges & interview prep', color: '#c084fc' },
    ],
    footerPill: '6 SIMULATORS  •  288 QUIZ QUESTIONS',
  },
  {
    id: 4,
    duration: 5.5,
    bgImage: 'src/assets/images/fb_post_square_kids_roblox_1796139959615.jpg',
    chapter: '04 / 06  •  ROBLOX JUNIOR',
    badge: 'DEDICATED KIDS MODULE (AGES 7–16)',
    title1: 'KIDS CODING',
    title2: '& ROBLOX STUDIO',
    accentColor: '#fbbf24',
    subtitle1: 'Build 3D Obby & Tycoon games with Luau scripts',
    subtitle2: 'and export ready worlds directly to Roblox!',
    cards: [
      { tag: '36 GAME MISSIONS', title: 'Visual Logic Blocks + Luau Code', desc: 'From first Obby parkour to custom Tycoon shops', color: '#fbbf24' },
      { tag: '2D/3D SIMULATOR', title: 'Test Physics & Lava Hazards Live', desc: 'Interactive game preview right inside the app', color: '#34d399' },
      { tag: 'ROBLOX EXPORT', title: 'One-Click .RBXLX World Export', desc: 'Open your generated 3D map in Roblox Studio!', color: '#38bdf8' },
    ],
    footerPill: 'MODULE 16  •  LEARN BY MAKING GAMES',
  },
  {
    id: 5,
    duration: 4.5,
    bgImage: 'src/assets/images/showcase_certificate_desk_1794679573054.jpg',
    chapter: '05 / 06  •  PORTFOLIO & CAREER',
    badge: 'GITHUB PROJECTS & CERTIFICATE',
    title1: '12 PROJECTS',
    title2: '& CERTIFICATE',
    accentColor: '#c084fc',
    subtitle1: 'Build production-grade portfolio apps,',
    subtitle2: 'pass Code Review and earn your diploma.',
    cards: [
      { tag: 'GITHUB PORTFOLIO', title: 'SaaS Dashboard • E-Commerce • API', desc: '12 full-stack projects ready for employers', color: '#818cf8' },
      { tag: 'VERIFIED DIPLOMA', title: 'Personalized Certificate with ID', desc: 'Download high-res PDF & share on LinkedIn', color: '#fbbf24' },
      { tag: 'OPEN KNOWLEDGE BASE', title: 'Guides & Cheat Sheets — No Login', desc: 'SM-2 spaced repetition & career backup tools', color: '#34d399' },
    ],
    footerPill: 'JOB-READY PORTFOLIO FOR YOUR FIRST ROLE',
  },
  {
    id: 6,
    duration: 4.5,
    bgImage: 'src/assets/images/fb_story_vertical_fsda_1796139962142.jpg',
    chapter: '06 / 06  •  JOIN NOW',
    badge: 'START IN 10 SECONDS • $0 FREE',
    title1: 'START LEARNING',
    title2: 'FOR FREE!',
    accentColor: '#34d399',
    subtitle1: 'Visit our site or tap the link in BIO',
    subtitle2: 'and write your first program today!',
    cards: [
      { tag: '16 MODULES', title: '130+ Full Stack & AI Lessons', desc: 'Complete roadmap from basics to deployment', color: '#38bdf8' },
      { tag: 'JUNIOR ZONE', title: '36 Roblox Studio Missions (7–16)', desc: 'Dedicated module with .rbxlx 3D export', color: '#fbbf24' },
      { tag: 'LINK IN BIO', title: 'FSDA.TECH — Open in Browser', desc: 'Works on desktop, mobile, iOS & Android!', color: '#34d399' },
    ],
    footerPill: 'FSDA.TECH  •  TAP THE LINK IN BIO!',
  },
];

/**
 * Helper that appends a sub-canvas layer with exact pixel dimensions (w x h)
 * and renders text perfectly centered (or left-aligned + vertically centered)
 * inside that box before compositing onto the main 1080x1920 image at (x, y).
 */
function pushBoxedText(
  args: string[],
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    text: string;
    font: string;
    pointsize: number;
    color: string;
    align?: 'Center' | 'West';
    padLeft?: number;
  }
) {
  const align = opts.align ?? 'Center';
  const offsetX = align === 'West' ? opts.padLeft ?? 0 : 0;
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

function renderScenePng(scene: SceneDef, lang: 'pl' | 'en'): string {
  const isEn = lang === 'en';
  const bgPath = path.join(rootDir, scene.bgImage);
  const composedPng = path.join(tmpDir, `scene-${lang}-${scene.id}.png`);

  const args: string[] = [
    bgPath,
    '-resize',
    '1080x1920^',
    '-gravity',
    'center',
    '-extent',
    '1080x1920',
    // Darken background photo for high-contrast TikTok readability
    '-fill',
    'rgba(3,7,18,0.84)',
    '-draw',
    'rectangle 0,0 1080,1920',
  ];

  // 1. Top HUD Left Pill (Brand: X=76..436, Y=120..188, W=360, H=68)
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    'rgba(15,23,42,0.94)',
    '-stroke',
    '#475569',
    '-strokewidth',
    '2',
    '-draw',
    'roundrectangle 76,120 436,188 34,34',
    // Icon square inside left pill (X=90..138, Y=130..178, W=48, H=48)
    '-fill',
    '#4f46e5',
    '-stroke',
    'none',
    '-draw',
    'roundrectangle 90,130 138,178 14,14'
  );
  pushBoxedText(args, {
    x: 90,
    y: 130,
    w: 48,
    h: 48,
    text: '</>',
    font: 'DejaVu-Sans-Mono-Bold',
    pointsize: 20,
    color: '#ffffff',
    align: 'Center',
  });
  pushBoxedText(args, {
    x: 152,
    y: 120,
    w: 270,
    h: 68,
    text: 'FSDA.TECH',
    font: 'DejaVu-Sans-Bold',
    pointsize: 26,
    color: '#f8fafc',
    align: 'West',
  });

  // 2. Top HUD Right Pill (Chapter: X=556..1004, Y=120..188, W=448, H=68)
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    'rgba(15,23,42,0.94)',
    '-stroke',
    scene.accentColor,
    '-strokewidth',
    '2',
    '-draw',
    'roundrectangle 556,120 1004,188 34,34'
  );
  pushBoxedText(args, {
    x: 556,
    y: 120,
    w: 448,
    h: 68,
    text: scene.chapter,
    font: 'DejaVu-Sans-Bold',
    pointsize: 19,
    color: scene.accentColor,
    align: 'Center',
  });

  // 3. 6 Step progress indicator bars (total width = 84 + 5*44 + 5*14 = 374, centered at X = (1080-374)/2 = 353, Y=222..234)
  let stepX = 353;
  for (let s = 1; s <= 6; s++) {
    const active = s === scene.id;
    const done = s < scene.id;
    const w = active ? 84 : 44;
    const color = active ? scene.accentColor : done ? '#6366f1' : '#334155';
    args.push(
      '-gravity',
      'NorthWest',
      '-fill',
      color,
      '-stroke',
      'none',
      '-draw',
      `roundrectangle ${stepX},222 ${stepX + w},234 6,6`
    );
    stepX += w + 14;
  }

  // 4. Eyebrow Badge (centered: X=160..920, Y=272..340, W=760, H=68)
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    'rgba(15,23,42,0.94)',
    '-stroke',
    scene.accentColor,
    '-strokewidth',
    '3',
    '-draw',
    'roundrectangle 160,272 920,340 34,34'
  );
  pushBoxedText(args, {
    x: 160,
    y: 272,
    w: 760,
    h: 68,
    text: scene.badge,
    font: 'DejaVu-Sans-Bold',
    pointsize: 24,
    color: '#ffffff',
    align: 'Center',
  });

  // 5. Main Headline (2 centered lines)
  pushBoxedText(args, {
    x: 60,
    y: 374,
    w: 960,
    h: 88,
    text: scene.title1,
    font: 'DejaVu-Sans-Bold',
    pointsize: 64,
    color: '#ffffff',
    align: 'Center',
  });
  pushBoxedText(args, {
    x: 60,
    y: 462,
    w: 960,
    h: 92,
    text: scene.title2,
    font: 'DejaVu-Sans-Bold',
    pointsize: 68,
    color: scene.accentColor,
    align: 'Center',
  });

  // 6. Subtitle (2 centered lines)
  pushBoxedText(args, {
    x: 60,
    y: 572,
    w: 960,
    h: 48,
    text: scene.subtitle1,
    font: 'DejaVu-Sans',
    pointsize: 30,
    color: '#e2e8f0',
    align: 'Center',
  });
  pushBoxedText(args, {
    x: 60,
    y: 622,
    w: 960,
    h: 48,
    text: scene.subtitle2,
    font: 'DejaVu-Sans-Bold',
    pointsize: 30,
    color: '#ffffff',
    align: 'Center',
  });

  // 7. Accent divider bar (X=390..690, Y=702..708)
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    scene.accentColor,
    '-stroke',
    'none',
    '-draw',
    'roundrectangle 390,702 690,708 3,3'
  );

  // 8. 3 Feature Cards (Y = 752, 988, 1224; each height = 206)
  const cardYs = [752, 988, 1224];
  scene.cards.forEach((card, idx) => {
    const y = cardYs[idx];
    const y2 = y + 206;
    // Dynamic tag pill width so text fits comfortably with symmetric padding
    const tagPillW = Math.max(250, Math.round(card.tag.length * 14.5 + 48));
    const tagPillX1 = 124;
    const tagPillY1 = y + 22;
    const tagPillX2 = tagPillX1 + tagPillW;
    const tagPillY2 = tagPillY1 + 42;

    args.push(
      '-gravity',
      'NorthWest',
      '-fill',
      'rgba(9,13,26,0.93)',
      '-stroke',
      card.color,
      '-strokewidth',
      '3',
      '-draw',
      `roundrectangle 76,${y} 1004,${y2} 28,28`,
      // Left vertical accent stripe
      '-fill',
      card.color,
      '-stroke',
      'none',
      '-draw',
      `roundrectangle 76,${y} 94,${y2} 8,8`,
      // Tag pill box
      '-fill',
      'rgba(30,41,59,0.96)',
      '-stroke',
      card.color,
      '-strokewidth',
      '2',
      '-draw',
      `roundrectangle ${tagPillX1},${tagPillY1} ${tagPillX2},${tagPillY2} 21,21`
    );

    // Centered tag text inside tag pill
    pushBoxedText(args, {
      x: tagPillX1,
      y: tagPillY1,
      w: tagPillW,
      h: 42,
      text: card.tag,
      font: 'DejaVu-Sans-Bold',
      pointsize: 18,
      color: card.color,
      align: 'Center',
    });

    // Card Title (left-aligned, vertically centered in row y+76..y+134)
    pushBoxedText(args, {
      x: 124,
      y: y + 76,
      w: 856,
      h: 54,
      text: card.title,
      font: 'DejaVu-Sans-Bold',
      pointsize: 33,
      color: '#ffffff',
      align: 'West',
    });

    // Card Description (left-aligned, vertically centered in row y+134..y+184)
    pushBoxedText(args, {
      x: 124,
      y: y + 134,
      w: 856,
      h: 46,
      text: card.desc,
      font: 'DejaVu-Sans',
      pointsize: 24,
      color: '#cbd5e1',
      align: 'West',
    });
  });

  // 9. Bottom CTA Pill (X=76..1004, Y=1484..1582, W=928, H=98)
  args.push(
    '-gravity',
    'NorthWest',
    '-fill',
    '#4f46e5',
    '-stroke',
    scene.accentColor,
    '-strokewidth',
    '3',
    '-draw',
    'roundrectangle 76,1484 1004,1582 49,49'
  );
  pushBoxedText(args, {
    x: 76,
    y: 1484,
    w: 928,
    h: 98,
    text: scene.footerPill,
    font: 'DejaVu-Sans-Bold',
    pointsize: 31,
    color: '#ffffff',
    align: 'Center',
  });

  // 10. Persistent bottom caption (Y=1615..1665)
  pushBoxedText(args, {
    x: 60,
    y: 1615,
    w: 960,
    h: 48,
    text: isEn
      ? 'FULL STACK DEVELOPER ACADEMY  •  100% FREE IN BROWSER'
      : 'FULL STACK DEVELOPER ACADEMY  •  100% ZA DARMO W PRZEGLĄDARCE',
    font: 'DejaVu-Sans-Bold',
    pointsize: 21,
    color: '#94a3b8',
    align: 'Center',
  });

  args.push('PNG24:' + composedPng);
  execFileSync('convert', args);
  return composedPng;
}

function renderTiktokVideo(lang: 'pl' | 'en', scenes: SceneDef[], outMp4Path: string, audioSourceMp4: string) {
  console.log(`Rendering 6 vertical 1080x1920 scenes for TikTok (${lang.toUpperCase()})...`);
  const segmentPaths: string[] = [];

  for (const scene of scenes) {
    const pngPath = renderScenePng(scene, lang);
    const segMp4 = path.join(tmpDir, `seg-${lang}-${scene.id}.mp4`);
    const frames = Math.round(scene.duration * 30);
    const fadeOutStart = (scene.duration - 0.25).toFixed(2);

    // Subtle dynamic zoom-in + smooth fade-in/out at 1080x1920 30fps
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loop',
        '1',
        '-t',
        scene.duration.toFixed(2),
        '-r',
        '30',
        '-i',
        pngPath,
        '-vf',
        `scale=1134:2016,crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2 - 18*(t/${scene.duration.toFixed(2)})',fade=t=in:st=0:d=0.22,fade=t=out:st=${fadeOutStart}:d=0.22,format=yuv420p`,
        '-frames:v',
        String(frames),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '20',
        '-pix_fmt',
        'yuv420p',
        segMp4,
      ],
      { stdio: 'ignore' }
    );
    segmentPaths.push(segMp4);
  }

  const concatListPath = path.join(tmpDir, `concat-${lang}.txt`);
  fs.writeFileSync(
    concatListPath,
    segmentPaths.map((p) => `file '${p}'`).join('\n'),
    'utf8'
  );

  const silentVideo = path.join(tmpDir, `silent-${lang}.mp4`);
  execFileSync(
    'ffmpeg',
    ['-y', '-f', 'concat', '-safe', '0', '-i', concatListPath, '-c', 'copy', silentVideo],
    { stdio: 'ignore' }
  );

  // Mux with the 30.0s mastered 124 BPM stereo soundtrack from fsda-promo-30s.mp4
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      silentVideo,
      '-i',
      audioSourceMp4,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'copy',
      '-c:a',
      'copy',
      '-shortest',
      '-movflags',
      '+faststart',
      outMp4Path,
    ],
    { stdio: 'ignore' }
  );

  const stat = fs.statSync(outMp4Path);
  console.log(`Built ${outMp4Path} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

const audioRef = path.join(rootDir, 'public/promo/fsda-promo-30s.mp4');
renderTiktokVideo('pl', SCENES_PL, path.join(rootDir, 'public/promo/fsda-tiktok-30s.mp4'), audioRef);
renderTiktokVideo('en', SCENES_EN, path.join(rootDir, 'public/promo/fsda-tiktok-30s-en.mp4'), audioRef);

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log('TikTok 30s vertical videos generated successfully!');
