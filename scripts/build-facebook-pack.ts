import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildZipArchive, isValidZipBuffer, type ZipEntryInput } from '../src/utils/zipBuilder';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'public/facebook');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

export interface FacebookGraphicSpec {
  id: string;
  filename: string;
  publicUrl: string;
  title: string;
  category: 'profile' | 'cover' | 'post' | 'story' | 'event';
  width: number;
  height: number;
  aspectRatioLabel: string;
  purpose: string;
  safeZoneNote: string;
  sourcePath: string;
  overlayTitle: string;
  overlaySubtitle: string;
  overlayBadge: string;
}

export const FACEBOOK_GRAPHICS_SPECS: FacebookGraphicSpec[] = [
  {
    id: 'fb-profile-hd',
    filename: 'fb-profile-1080x1080.png',
    publicUrl: '/facebook/fb-profile-1080x1080.png',
    title: 'Zdjęcie profilowe Facebook Page (HD 1080×1080)',
    category: 'profile',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
    purpose: 'Główny awatar strony na Facebooku (wyświetlany w okręgu 176×176 px na komputerze i 196×196 px na smartfonach).',
    safeZoneNote: 'Sygnet wycentrowany w bezpiecznej strefie okręgu (promień 80%) — brak przyciętych rogów.',
    sourcePath: 'src/assets/images/fb_profile_logo_fsda_1796139955900.jpg',
    overlayTitle: 'FSDA.TECH',
    overlaySubtitle: 'Full Stack & Roblox Academy',
    overlayBadge: 'AKADEMIA IT',
  },
  {
    id: 'fb-profile-std',
    filename: 'fb-profile-360x360.png',
    publicUrl: '/facebook/fb-profile-360x360.png',
    title: 'Zdjęcie profilowe Facebook Page (Standard 360×360)',
    category: 'profile',
    width: 360,
    height: 360,
    aspectRatioLabel: '1:1',
    purpose: 'Lekka wersja zdjęcia profilowego (2× minimalnego rozmiaru 180×180 px wymaganego przez Meta).',
    safeZoneNote: 'Gotowa do natychmiastowego wgrania przy wolniejszym łączu.',
    sourcePath: 'src/assets/images/fb_profile_logo_fsda_1796139955900.jpg',
    overlayTitle: 'FSDA.TECH',
    overlaySubtitle: 'Full Stack Academy',
    overlayBadge: 'OFICJALNY PROFIL',
  },
  {
    id: 'fb-cover-desktop',
    filename: 'fb-cover-820x312.png',
    publicUrl: '/facebook/fb-cover-820x312.png',
    title: 'Zdjęcie w tle / Okładka Facebook (Oficjalny 820×312)',
    category: 'cover',
    width: 820,
    height: 312,
    aspectRatioLabel: '2.63:1',
    purpose: 'Natywny wymiar okładki fanpage’a na Facebooku w widoku Desktop (820 × 312 px).',
    safeZoneNote: 'Kluczowy kadr w centralnej strefie 640×312 px — bezpieczny na komputerze i telefonie.',
    sourcePath: 'src/assets/images/fb_cover_banner_fsda_1796139956709.jpg',
    overlayTitle: 'Full Stack & AI Developer Academy',
    overlaySubtitle: '16 Modułów · 6 Symulatorów · Kurs Roblox Studio dla Dzieci (7–16 lat)',
    overlayBadge: 'FSDA.TECH · 2026',
  },
  {
    id: 'fb-cover-retina',
    filename: 'fb-cover-retina-1640x624.png',
    publicUrl: '/facebook/fb-cover-retina-1640x624.png',
    title: 'Zdjęcie w tle / Okładka Facebook (Retina 2x 1640×624)',
    category: 'cover',
    width: 1640,
    height: 624,
    aspectRatioLabel: '2.63:1 (2× HD)',
    purpose: 'Podwójna rozdzielczość okładki (1640 × 624 px) eliminująca artefakty kompresji Facebooka na ekranach Retina/4K.',
    safeZoneNote: 'Rekomendowany plik główny do wgrania jako zdjęcie w tle strony.',
    sourcePath: 'src/assets/images/fb_cover_banner_fsda_1796139956709.jpg',
    overlayTitle: 'Zostań Inżynierem Full-Stack, AI & Twórcą Gier 3D',
    overlaySubtitle: 'Praktyczny warsztat w przeglądarce · Symulatory SQL/Bash/Event Loop · Strefa Junior Roblox Studio',
    overlayBadge: 'FSDA.TECH · AKADEMIA INŻYNIERII',
  },
  {
    id: 'fb-cover-mobile',
    filename: 'fb-cover-mobile-640x360.png',
    publicUrl: '/facebook/fb-cover-mobile-640x360.png',
    title: 'Zdjęcie w tle Facebook (Kadr Mobile 640×360)',
    category: 'cover',
    width: 640,
    height: 360,
    aspectRatioLabel: '16:9',
    purpose: 'Oficjalny wymiar okładki fanpage’a w aplikacji mobilnej Facebook (640 × 360 px).',
    safeZoneNote: 'Dolny lewy narożnik wolny od tekstu pod okrągły awatar profilowy.',
    sourcePath: 'src/assets/images/fb_cover_banner_fsda_1796139956709.jpg',
    overlayTitle: 'Full Stack & Roblox Academy',
    overlaySubtitle: '96+ lekcji dla dorosłych + 36 misji Roblox Studio dla dzieci',
    overlayBadge: 'FSDA.TECH',
  },
  {
    id: 'fb-post-landscape',
    filename: 'fb-post-landscape-1200x630.png',
    publicUrl: '/facebook/fb-post-landscape-1200x630.png',
    title: 'Post poziomy / Link Share / Reklama FB Ads (1200×630)',
    category: 'post',
    width: 1200,
    height: 630,
    aspectRatioLabel: '1.91:1',
    purpose: 'Standardowy wymiar posta poziomego na tablicę Facebooka, podglądu linku (OpenGraph) i kampanii Meta Ads.',
    safeZoneNote: 'Proporcja 1.91:1 — wyświetla się w pełnej szerokości na osi czasu bez czarnych pasów.',
    sourcePath: 'src/assets/images/fb_post_landscape_academy_1796139958637.jpg',
    overlayTitle: 'Warsztat Inżynierski Full-Stack & AI w Przeglądarce',
    overlaySubtitle: 'Gotowy w 80% kod startowy, symulator Terminala Bash, SQL JOIN, REST API i 12 projektów do portfolio GitHub.',
    overlayBadge: 'OTWARTA BAZA WIEDZY · FSDA.TECH',
  },
  {
    id: 'fb-post-square-kids',
    filename: 'fb-post-square-kids-1080x1080.png',
    publicUrl: '/facebook/fb-post-square-kids-1080x1080.png',
    title: 'Post kwadratowy / Karuzela — Kurs dla Dzieci & Roblox (1080×1080)',
    category: 'post',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
    purpose: 'Kwadratowy post na tablicę i do karuzeli reklamowej promujący nowy Moduł 16: Kurs dla Dzieci i Roblox Studio (7–16 lat).',
    safeZoneNote: 'Format 1:1 zajmuje 78% więcej miejsca w pionie na ekranie smartfona niż post poziomy.',
    sourcePath: 'src/assets/images/fb_post_square_kids_roblox_1796139959615.jpg',
    overlayTitle: 'Moduł 16: Kurs dla Dzieci — Programowanie Gier i Roblox Studio',
    overlaySubtitle: '36 interaktywnych misji (7–16 lat) · Klocki logiczne · Skrypty Luau · Eksport świata 3D (.rbxlx)',
    overlayBadge: 'STREFA JUNIOR · 7–16 LAT',
  },
  {
    id: 'fb-story-reels',
    filename: 'fb-story-reels-1080x1920.png',
    publicUrl: '/facebook/fb-story-reels-1080x1920.png',
    title: 'Facebook Story / Reels Cover (1080×1920)',
    category: 'story',
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
    purpose: 'Pełnoekranowa grafika pionowa do relacji Facebook Stories oraz okładek rolek (Facebook Reels).',
    safeZoneNote: 'Zachowane strefy ochronne 250 px od góry (pod nazwę strony) i 340 px od dołu (pod przycisk CTA).',
    sourcePath: 'src/assets/images/fb_story_vertical_fsda_1796139962142.jpg',
    overlayTitle: 'Programuj Aplikacje Webowe i Światy 3D w Roblox Studio',
    overlaySubtitle: 'Sprawdź bezpłatne lekcje i symulator 2D Obby na fsda.tech',
    overlayBadge: 'RELACJA · FSDA.TECH',
  },
  {
    id: 'fb-event-group',
    filename: 'fb-event-group-cover-1920x1005.png',
    publicUrl: '/facebook/fb-event-group-cover-1920x1005.png',
    title: 'Okładka Wydarzenia / Grupy na Facebooku (1920×1005)',
    category: 'event',
    width: 1920,
    height: 1005,
    aspectRatioLabel: '1.91:1 HD',
    purpose: 'Oficjalny wymiar okładki Wydarzenia na Facebooku (Webinar / Dzień Otwarty Akademii) oraz grupy społecznościowej.',
    safeZoneNote: 'Wysoka rozdzielczość 1920×1005 px gwarantuje brak rozmycia na dużych monitorach.',
    sourcePath: 'src/assets/images/fb_post_landscape_academy_1796139958637.jpg',
    overlayTitle: 'Społeczność Full Stack Academy & Twórców Roblox Studio',
    overlaySubtitle: 'Wspólne code review, wyzwania algorytmiczne, turnieje Obby/Tycoon i wsparcie mentorów.',
    overlayBadge: 'GRUPA & WYDARZENIA · FSDA.TECH',
  },
];

for (const spec of FACEBOOK_GRAPHICS_SPECS) {
  const inputPath = path.join(rootDir, spec.sourcePath);
  const outputPath = path.join(outDir, spec.filename);
  const sizeArg = `${spec.width}x${spec.height}`;

  execFileSync('convert', [
    inputPath,
    '-resize',
    `${sizeArg}^`,
    '-gravity',
    'center',
    '-extent',
    sizeArg,
    '-strip',
    'PNG24:' + outputPath,
  ]);

  const buf = fs.readFileSync(outputPath);
  const pngW = buf.readUInt32BE(16);
  const pngH = buf.readUInt32BE(20);
  if (pngW !== spec.width || pngH !== spec.height) {
    throw new Error(`Dimension mismatch for ${spec.filename}: expected ${sizeArg}, got ${pngW}x${pngH}`);
  }
  console.log(`Generated ${spec.filename} (${pngW}x${pngH} px, ${(buf.length / 1024).toFixed(1)} KB)`);
}

const FB_README_TXT = `========================================================================
  FULL STACK ACADEMY (FSDA.TECH) — PAKIET GRAFIK NA FACEBOOKA (2026)
  Wszystkie pliki wygenerowane w oficjalnych wymiarach Meta / Facebook
========================================================================

ZAWARTOŚĆ PAKIETU (FOLDER facebook/):
1. fb-profile-1080x1080.png       — 1080 × 1080 px (1:1)
   Zdjęcie profilowe strony (awatar HD, wycentrowany pod okrągłą maskę)

2. fb-profile-360x360.png         — 360 × 360 px (1:1)
   Zdjęcie profilowe strony (standardowy lekki rozmiar 2x minimum Meta)

3. fb-cover-820x312.png           — 820 × 312 px (2.63:1)
   Zdjęcie w tle (okładka strony Facebook) — oficjalny wymiar Desktop

4. fb-cover-retina-1640x624.png   — 1640 × 624 px (2.63:1 Retina 2x)
   Zdjęcie w tle (okładka strony Facebook) — wersja HD bez kompresji

5. fb-cover-mobile-640x360.png    — 640 × 360 px (16:9)
   Zdjęcie w tle dopasowane do widoku w aplikacji mobilnej Facebook

6. fb-post-landscape-1200x630.png — 1200 × 630 px (1.91:1)
   Post poziomy na tablicę, podgląd linku (OpenGraph) i kampanie FB Ads

7. fb-post-square-kids-1080x1080.png — 1080 × 1080 px (1:1)
   Post kwadratowy / karuzela: Moduł 16 — Kurs dla Dzieci i Roblox Studio

8. fb-story-reels-1080x1920.png   — 1080 × 1920 px (9:16)
   Relacja pionowa Facebook Stories oraz okładka rolki (Facebook Reels)

9. fb-event-group-cover-1920x1005.png — 1920 × 1005 px (1.91:1 HD)
   Okładka Wydarzenia na Facebooku (Webinar / Live) oraz Grupy FB

WSKAZÓWKA:
W aplikacji Full Stack Academy (zakładka "Grafiki Facebook") możesz
dodatkowo spersonalizować napisy na każdej grafice i pobrać wersję
z polskimi nagłówkami lub czyste tło studyjne w dokładnym wymiarze px.
========================================================================
`;

fs.writeFileSync(
  path.join(outDir, 'specyfikacja-facebook.json'),
  JSON.stringify(
    {
      brand: 'Full Stack Academy (fsda.tech)',
      generatedAt: '2026-12-01',
      assets: FACEBOOK_GRAPHICS_SPECS.map(({ sourcePath: _s, ...rest }) => rest),
    },
    null,
    2
  )
);

fs.writeFileSync(path.join(outDir, 'INSTRUKCJA_FACEBOOK_PACK.txt'), FB_README_TXT);

const zipEntries: ZipEntryInput[] = [
  { path: 'INSTRUKCJA_FACEBOOK_PACK.txt', data: FB_README_TXT },
  {
    path: 'facebook/specyfikacja-facebook.json',
    data: new Uint8Array(fs.readFileSync(path.join(outDir, 'specyfikacja-facebook.json'))),
  },
];

for (const spec of FACEBOOK_GRAPHICS_SPECS) {
  const fullPath = path.join(outDir, spec.filename);
  zipEntries.push({
    path: `facebook/${spec.filename}`,
    data: new Uint8Array(fs.readFileSync(fullPath)),
  });
}

const zipBytes = buildZipArchive(zipEntries);
if (!isValidZipBuffer(zipBytes)) {
  throw new Error('Failed PKZIP validation for fullstack-academy-facebook-pack.zip');
}
const outZipPath = path.join(rootDir, 'public/fullstack-academy-facebook-pack.zip');
fs.writeFileSync(outZipPath, Buffer.from(zipBytes));
console.log(`Built ${outZipPath} (${(zipBytes.length / (1024 * 1024)).toFixed(2)} MB, ${zipEntries.length} files)`);
