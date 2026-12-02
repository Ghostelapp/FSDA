import React, { useState } from 'react';
import {
  Archive,
  Check,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  Layout,
  Monitor,
  Smartphone,
  Sparkles,
  Type,
  X,
} from 'lucide-react';

export interface FacebookAssetItem {
  id: string;
  filename: string;
  brandedFilename: string;
  url: string;
  title: string;
  category: 'profile' | 'cover' | 'post' | 'story' | 'event';
  categoryLabel: string;
  width: number;
  height: number;
  aspectRatioLabel: string;
  purpose: string;
  safeZoneNote: string;
  defaultKicker: string;
  defaultHeadline: string;
  defaultSubheadline: string;
}

export const FACEBOOK_BRAND_ASSETS: FacebookAssetItem[] = [
  {
    id: 'fb-profile-hd',
    filename: 'fb-profile-1080x1080.png',
    brandedFilename: 'fb-profile-branded-1080x1080.png',
    url: '/facebook/fb-profile-1080x1080.png',
    title: 'Zdjęcie profilowe strony (HD)',
    category: 'profile',
    categoryLabel: 'Profilowe HD',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
    purpose: 'Główny awatar strony na Facebooku (wyświetlany w okręgu 176×176 px na komputerze i 196×196 px na smartfonie).',
    safeZoneNote: 'Sygnet wycentrowany w bezpiecznej strefie okręgu (promień 80%).',
    defaultKicker: 'FSDA.TECH',
    defaultHeadline: 'Full Stack Academy',
    defaultSubheadline: 'Inżynieria Oprogramowania & Roblox Studio',
  },
  {
    id: 'fb-profile-std',
    filename: 'fb-profile-360x360.png',
    brandedFilename: 'fb-profile-branded-360x360.png',
    url: '/facebook/fb-profile-360x360.png',
    title: 'Zdjęcie profilowe strony (Standard)',
    category: 'profile',
    categoryLabel: 'Profilowe 360px',
    width: 360,
    height: 360,
    aspectRatioLabel: '1:1',
    purpose: 'Lekka wersja zdjęcia profilowego (2× minimalnego rozmiaru 180×180 px wymaganego przez Meta).',
    safeZoneNote: 'Szybki upload bez skalowania po stronie przeglądarki.',
    defaultKicker: 'FSDA.TECH',
    defaultHeadline: 'FSDA',
    defaultSubheadline: 'Full Stack Academy',
  },
  {
    id: 'fb-cover-desktop',
    filename: 'fb-cover-820x312.png',
    brandedFilename: 'fb-cover-branded-820x312.png',
    url: '/facebook/fb-cover-820x312.png',
    title: 'Zdjęcie w tle / Okładka strony (Desktop)',
    category: 'cover',
    categoryLabel: 'Okładka 820×312',
    width: 820,
    height: 312,
    aspectRatioLabel: '2.63:1',
    purpose: 'Oficjalny natywny wymiar zdjęcia w tle (Cover Photo) na fanpage Facebooka w widoku komputerowym.',
    safeZoneNote: 'Kluczowa treść w centralnym pasie 640×312 px, z odstępem od awatara po lewej stronie.',
    defaultKicker: 'FSDA.TECH · PRAKTYCZNA AKADEMIA IT',
    defaultHeadline: 'Zostań Full-Stack Developerem & Twórcą Gier',
    defaultSubheadline: '16 Modułów · 6 Symulatorów w przeglądarce · Kurs Roblox Studio dla Dzieci (7–16 lat)',
  },
  {
    id: 'fb-cover-retina',
    filename: 'fb-cover-retina-1640x624.png',
    brandedFilename: 'fb-cover-branded-retina-1640x624.png',
    url: '/facebook/fb-cover-retina-1640x624.png',
    title: 'Zdjęcie w tle / Okładka strony (Retina 2x HD)',
    category: 'cover',
    categoryLabel: 'Okładka Retina 2x',
    width: 1640,
    height: 624,
    aspectRatioLabel: '2.63:1',
    purpose: 'Podwójna rozdzielczość okładki (1640 × 624 px) rekomendowana do wgrania na fanpage — eliminuje rozmycie kompresji Facebooka.',
    safeZoneNote: 'Zachowuje bezpieczne marginesy boczne (2× 90 px) przy przycięciu na smartfonach.',
    defaultKicker: 'FSDA.TECH · WARSZTAT INŻYNIERSKI W PRZEGLĄDARCE',
    defaultHeadline: 'Full Stack & AI Developer Academy',
    defaultSubheadline: '96+ lekcji dla dorosłych · 36 misji Roblox Studio dla dzieci · 12 projektów do portfolio GitHub',
  },
  {
    id: 'fb-cover-mobile',
    filename: 'fb-cover-mobile-640x360.png',
    brandedFilename: 'fb-cover-branded-mobile-640x360.png',
    url: '/facebook/fb-cover-mobile-640x360.png',
    title: 'Zdjęcie w tle / Okładka strony (Mobile 16:9)',
    category: 'cover',
    categoryLabel: 'Okładka Mobile',
    width: 640,
    height: 360,
    aspectRatioLabel: '16:9',
    purpose: 'Oficjalny wymiar okładki fanpage’a w aplikacji mobilnej Facebook (640 × 360 px).',
    safeZoneNote: 'Wolna strefa w lewym dolnym rogu pod okrągłe zdjęcie profilowe.',
    defaultKicker: 'FSDA.TECH · NAUKA PRZEZ PRAKTYKĘ',
    defaultHeadline: 'Full Stack & Roblox Academy',
    defaultSubheadline: 'Kod startowy 80% · 6 symulatorów · Kurs dla Dzieci 7–16 lat',
  },
  {
    id: 'fb-post-landscape',
    filename: 'fb-post-landscape-1200x630.png',
    brandedFilename: 'fb-post-branded-landscape-1200x630.png',
    url: '/facebook/fb-post-landscape-1200x630.png',
    title: 'Post poziomy / Podgląd linku / Kampania FB Ads',
    category: 'post',
    categoryLabel: 'Post 1200×630',
    width: 1200,
    height: 630,
    aspectRatioLabel: '1.91:1',
    purpose: 'Standardowy format posta poziomego na osi czasu Facebooka, karty OpenGraph przy udostępnianiu linku oraz reklam Meta Ads.',
    safeZoneNote: 'Proporcja 1.91:1 wypełnia pełną szerokość karty posta na komputerze i telefonie.',
    defaultKicker: 'OTWARTA BAZA WIEDZY · FSDA.TECH',
    defaultHeadline: 'Praktyczny Warsztat Full-Stack & AI w Przeglądarce',
    defaultSubheadline: 'Terminal Bash & Git, Studio SQL JOIN, REST API, Event Loop JS i 12 projektów gotowych do GitHuba.',
  },
  {
    id: 'fb-post-square-kids',
    filename: 'fb-post-square-kids-1080x1080.png',
    brandedFilename: 'fb-post-branded-square-kids-1080x1080.png',
    url: '/facebook/fb-post-square-kids-1080x1080.png',
    title: 'Post kwadratowy / Karuzela — Kurs dla Dzieci & Roblox',
    category: 'post',
    categoryLabel: 'Post 1080×1080',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
    purpose: 'Kwadratowy post na tablicę Facebooka i do karuzeli reklamowej prezentujący Moduł 16: Kurs dla Dzieci i Roblox Studio (7–16 lat).',
    safeZoneNote: 'Kwadrat 1:1 zapewnia maksymalną widoczność w mobilnym feedzie Facebooka.',
    defaultKicker: 'MODUŁ 16 · STREFA JUNIOR (7–16 LAT)',
    defaultHeadline: 'Kurs dla Dzieci: Programowanie Gier i Roblox Studio',
    defaultSubheadline: '36 interaktywnych misji · Wizualne klocki logiczne · Skrypty Luau · Eksport świata 3D (.rbxlx)',
  },
  {
    id: 'fb-story-reels',
    filename: 'fb-story-reels-1080x1920.png',
    brandedFilename: 'fb-story-branded-reels-1080x1920.png',
    url: '/facebook/fb-story-reels-1080x1920.png',
    title: 'Relacja Facebook Story / Okładka Reels (9:16)',
    category: 'story',
    categoryLabel: 'Story / Reels 9:16',
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
    purpose: 'Pełnoekranowa grafika pionowa do relacji Facebook Stories oraz okładek rolek (Facebook Reels).',
    safeZoneNote: 'Zachowana strefa ochronna 250 px od góry (interfejs FB) oraz 340 px od dołu (przycisk linku).',
    defaultKicker: 'FSDA.TECH · RELACJA',
    defaultHeadline: 'Od Pierwszej Linii Kodu do Aplikacji Full-Stack i Gier 3D',
    defaultSubheadline: 'Uruchom symulator w przeglądarce bez instalowania narzędzi — fsda.tech',
  },
  {
    id: 'fb-event-group',
    filename: 'fb-event-group-cover-1920x1005.png',
    brandedFilename: 'fb-event-branded-group-1920x1005.png',
    url: '/facebook/fb-event-group-cover-1920x1005.png',
    title: 'Okładka Wydarzenia / Grupy na Facebooku (Full HD)',
    category: 'event',
    categoryLabel: 'Wydarzenie / Grupa',
    width: 1920,
    height: 1005,
    aspectRatioLabel: '1.91:1',
    purpose: 'Oficjalny wymiar okładki Wydarzenia na Facebooku (Webinar, Live Coding, Dzień Otwarty) oraz Grupy społecznościowej.',
    safeZoneNote: 'Rozdzielczość 1920×1005 px zachowuje ostrość na ekranach panoramicznych.',
    defaultKicker: 'SPOŁECZNOŚĆ & LIVE CODING · FSDA.TECH',
    defaultHeadline: 'Społeczność Full Stack Academy & Twórców Roblox Studio',
    defaultSubheadline: 'Cotygodniowe wyzwania kodowania, wspólne code review i warsztaty tworzenia gier 3D.',
  },
];

const FACEBOOK_POST_TEMPLATES = [
  {
    id: 'fb-post-main',
    title: 'Post przypięty na fanpage — Główny kurs Full-Stack & AI + Strefa Dzieci',
    dimensionHint: 'Dodaj grafikę: fb-post-landscape-1200x630.png (1200 × 630 px)',
    content: `Ruszyła platforma Full Stack Developer Academy (https://fsda.tech) — praktyczny warsztat inżynierii oprogramowania oraz tworzenia gier 3D bezpośrednio w przeglądarce.

Zamiast wielogodzinnych wykładów teoretycznych każdą lekcję zaczynasz od analogii z życia i gotowego w 80% kodu startowego, który uruchamiasz od razu na ekranie:

• 15 modułów Full-Stack & AI (HTML5, CSS3, JavaScript, TypeScript, React 19, Node.js, PostgreSQL, Docker, testy i architektura produkcyjna)
• Osobny Moduł 16 dla Dzieci i Młodzieży (7–16 lat): 36 interaktywnych misji programowania gier i Roblox Studio (wizualne klocki logiczne, symulator 2D Obby, skrypty Luau i eksport gotowego świata 3D .rbxlx do Roblox Studio)
• 6 wbudowanych symulatorów: Terminal Bash & Git, Studio SQL JOIN, Studio REST API, Wizualizator Event Loop JS, Piaskownica Kodu i egzamin Live Coding
• Otwarta Baza Wiedzy dostępna bez karty płatniczej: https://fsda.tech/baza-wiedzy

Sprawdź pierwszą lekcję lub uruchom symulator Roblox Junior na: https://fsda.tech`,
  },
  {
    id: 'fb-post-kids',
    title: 'Post promujący Moduł 16 — Kurs dla Dzieci: Programowanie Gier i Roblox Studio (7–16 lat)',
    dimensionHint: 'Dodaj grafikę: fb-post-square-kids-1080x1080.png (1080 × 1080 px)',
    content: `Twoje dziecko uwielbia grać w Robloxa? Zamień czas przed ekranem w naukę prawdziwego programowania i tworzenia własnych światów 3D!

W Full Stack Academy uruchomiliśmy osobny Moduł 16: Kurs dla Dzieci — Programowanie Gier i Roblox Studio (36 interaktywnych misji dla wieku 7–16 lat):

• Wiek 7–9 lat: Wizualne Klocki Logiczne, pętle i sterowanie bohaterem w grywalnym symulatorze 2D Obby
• Wiek 10–12 lat: Prawdziwe skrypty Luau, lawa, teleporty, trampoliny, zbieranie monet i budowa Fabryki Tycoon
• Wiek 13–16 lat: Architektura Multiplayer (RemoteEvents), bezpieczny sklep w grze, zapis danych DataStore i walka z Bossem
• Bezpośrednie połączenie z Roblox Studio: eksport wybudowanego świata jednym kliknięciem do pliku .rbxlx oraz weryfikacja skryptów

Zobacz program 36 misji i przetestuj symulator za darmo: https://fsda.tech`,
  },
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function renderBrandedFacebookCanvas(
  asset: FacebookAssetItem,
  customKicker: string,
  customHeadline: string,
  customSubheadline: string
): Promise<Blob> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Nie udało się wczytać obrazu ${asset.url}`));
    img.src = asset.url;
  });

  const canvas = document.createElement('canvas');
  canvas.width = asset.width;
  canvas.height = asset.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Brak kontekstu 2D Canvas');

  // 1. Draw base studio image at exact target dimensions
  ctx.drawImage(img, 0, 0, asset.width, asset.height);

  // 2. For profile avatars, keep clean circular safe badge at bottom without covering center emblem
  if (asset.category === 'profile') {
    const grad = ctx.createRadialGradient(
      asset.width / 2,
      asset.height / 2,
      asset.width * 0.28,
      asset.width / 2,
      asset.height / 2,
      asset.width * 0.5
    );
    grad.addColorStop(0, 'rgba(5, 8, 17, 0)');
    grad.addColorStop(1, 'rgba(5, 8, 17, 0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, asset.width, asset.height);

    // Subtle circular ring guide inside safe zone
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
    ctx.lineWidth = Math.max(2, Math.round(asset.width * 0.006));
    ctx.beginPath();
    ctx.arc(asset.width / 2, asset.height / 2, asset.width * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    const pillH = Math.round(asset.height * 0.085);
    const pillY = Math.round(asset.height * 0.78);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
    ctx.fillRect(asset.width * 0.22, pillY, asset.width * 0.56, pillH);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
    ctx.lineWidth = Math.max(1.5, asset.width * 0.003);
    ctx.strokeRect(asset.width * 0.22, pillY, asset.width * 0.56, pillH);

    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(asset.width * 0.042)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(customKicker || 'FSDA.TECH', asset.width / 2, pillY + pillH / 2);
  } else if (asset.category === 'story') {
    // 9:16 Vertical Story (safe zone: top 260px, bottom 340px)
    const grad = ctx.createLinearGradient(0, 0, 0, asset.height);
    grad.addColorStop(0, 'rgba(5, 8, 17, 0.85)');
    grad.addColorStop(0.35, 'rgba(5, 8, 17, 0.25)');
    grad.addColorStop(0.62, 'rgba(5, 8, 17, 0.55)');
    grad.addColorStop(1, 'rgba(5, 8, 17, 0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, asset.width, asset.height);

    const padX = Math.round(asset.width * 0.08);
    const maxTextW = asset.width - padX * 2;
    let cursorY = Math.round(asset.height * 0.64);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#34D399';
    ctx.font = `700 ${Math.round(asset.width * 0.028)}px "JetBrains Mono", monospace`;
    ctx.fillText(customKicker, padX, cursorY);
    cursorY += Math.round(asset.width * 0.052);

    ctx.fillStyle = '#FFFFFF';
    const titleSize = Math.round(asset.width * 0.058);
    ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const titleLines = wrapCanvasText(ctx, customHeadline, maxTextW).slice(0, 3);
    for (const line of titleLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += Math.round(titleSize * 1.22);
    }

    cursorY += Math.round(asset.width * 0.022);
    ctx.fillStyle = '#CBD5E1';
    const subSize = Math.round(asset.width * 0.032);
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const subLines = wrapCanvasText(ctx, customSubheadline, maxTextW).slice(0, 3);
    for (const line of subLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += Math.round(subSize * 1.38);
    }
  } else {
    // Cover (820x312, 1640x624, 640x360), Landscape Post (1200x630), Square Post (1080x1080), Event (1920x1005)
    const isCover = asset.category === 'cover';
    const grad = ctx.createLinearGradient(0, 0, asset.width, asset.height);
    grad.addColorStop(0, 'rgba(6, 9, 18, 0.90)');
    grad.addColorStop(0.58, 'rgba(6, 9, 18, 0.68)');
    grad.addColorStop(1, 'rgba(6, 9, 18, 0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, asset.width, asset.height);

    // Bottom scrim for high contrast
    const bottomGrad = ctx.createLinearGradient(0, asset.height * 0.45, 0, asset.height);
    bottomGrad.addColorStop(0, 'rgba(6, 9, 18, 0)');
    bottomGrad.addColorStop(1, 'rgba(6, 9, 18, 0.88)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, asset.height * 0.45, asset.width, asset.height * 0.55);

    // Respect Facebook Cover safe zone (profile avatar sits on bottom-left on desktop/mobile)
    const padX = isCover ? Math.round(asset.width * 0.22) : Math.round(asset.width * 0.065);
    const rightMargin = isCover ? Math.round(asset.width * 0.08) : Math.round(asset.width * 0.065);
    const maxTextW = asset.width - padX - rightMargin;

    const titleSize = isCover
      ? Math.round(asset.height * 0.115)
      : asset.width === asset.height
        ? Math.round(asset.width * 0.052)
        : Math.round(asset.height * 0.078);
    const subSize = isCover
      ? Math.round(asset.height * 0.058)
      : asset.width === asset.height
        ? Math.round(asset.width * 0.028)
        : Math.round(asset.height * 0.04);
    const kickerSize = Math.max(11, Math.round(subSize * 0.82));

    let cursorY = isCover
      ? Math.round(asset.height * 0.22)
      : asset.width === asset.height
        ? Math.round(asset.height * 0.62)
        : Math.round(asset.height * 0.46);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#34D399';
    ctx.font = `700 ${kickerSize}px "JetBrains Mono", monospace`;
    ctx.fillText(customKicker, padX, cursorY);
    cursorY += Math.round(kickerSize * 1.75);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const headlineLines = wrapCanvasText(ctx, customHeadline, maxTextW).slice(0, isCover ? 2 : 3);
    for (const line of headlineLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += Math.round(titleSize * 1.18);
    }

    cursorY += Math.round(subSize * 0.45);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const subLines = wrapCanvasText(ctx, customSubheadline, maxTextW).slice(0, 2);
    for (const line of subLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += Math.round(subSize * 1.35);
    }
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Nie udało się wyeksportować pliku PNG'))),
      'image/png',
      1.0
    );
  });
}

export const FacebookBrandKitSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'profile' | 'cover' | 'post' | 'story' | 'event'>('all');
  const [mockupDevice, setMockupDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showSafeZones, setShowSafeZones] = useState<boolean>(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);
  const [activeEditorAsset, setActiveEditorAsset] = useState<FacebookAssetItem | null>(null);
  const [customKicker, setCustomKicker] = useState('');
  const [customHeadline, setCustomHeadline] = useState('');
  const [customSubheadline, setCustomSubheadline] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);

  const filteredAssets = FACEBOOK_BRAND_ASSETS.filter(
    (item) => selectedCategory === 'all' || item.category === selectedCategory
  );

  const triggerDownloadBlob = (blob: Blob, filename: string) => {
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 3500);
  };

  const handleDownloadRawFile = async (url: string, filename: string, id: string) => {
    setDownloadingId(id);
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      triggerDownloadBlob(blob, filename);
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadBrandedPng = async (
    asset: FacebookAssetItem,
    kicker = asset.defaultKicker,
    headline = asset.defaultHeadline,
    subheadline = asset.defaultSubheadline
  ) => {
    const dlId = `${asset.id}-branded`;
    setDownloadingId(dlId);
    try {
      const blob = await renderBrandedFacebookCanvas(asset, kicker, headline, subheadline);
      triggerDownloadBlob(blob, asset.brandedFilename);
    } catch {
      await handleDownloadRawFile(asset.url, asset.filename, dlId);
    } finally {
      setDownloadingId(null);
    }
  };

  const openCustomOverlayStudio = async (asset: FacebookAssetItem) => {
    setActiveEditorAsset(asset);
    setCustomKicker(asset.defaultKicker);
    setCustomHeadline(asset.defaultHeadline);
    setCustomSubheadline(asset.defaultSubheadline);
    try {
      const blob = await renderBrandedFacebookCanvas(
        asset,
        asset.defaultKicker,
        asset.defaultHeadline,
        asset.defaultSubheadline
      );
      setPreviewDataUrl(URL.createObjectURL(blob));
    } catch {
      setPreviewDataUrl(asset.url);
    }
  };

  const refreshStudioPreview = async (
    asset: FacebookAssetItem,
    kicker: string,
    headline: string,
    subheadline: string
  ) => {
    try {
      const blob = await renderBrandedFacebookCanvas(asset, kicker, headline, subheadline);
      setPreviewDataUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      // ignore preview error
    }
  };

  const handleCopyPostText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTemplateId(id);
      window.setTimeout(() => setCopiedTemplateId(null), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      aria-label="Pakiet Grafik na Stronę Facebooka"
      className="rounded-2xl border border-slate-800 bg-slate-950/95 p-5 sm:p-7 space-y-7"
    >
      {/* Header & 1-Click ZIP Download */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/90 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-300 font-medium">
            <span>Meta / Facebook Brand Kit 2026</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">9 oficjalnych formatów PNG</span>
            <span aria-hidden="true">·</span>
            <span>Strefy ochronne Desktop &amp; Mobile</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Grafiki na Stronę Facebooka (Oficjalne Wymiary Meta)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Komplet gotowych grafik dla fanpage’a <strong className="text-white">Full Stack Academy (fsda.tech)</strong> oraz{' '}
            <strong className="text-emerald-300">Modułu 16: Kurs dla Dzieci i Roblox Studio</strong>. Każda grafika ma zachowany dokładny wymiar w pikselach i jest dostępna w wersji czystej oraz z polską warstwą typograficzną.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              void handleDownloadRawFile(
                '/fullstack-academy-facebook-pack.zip',
                'fullstack-academy-facebook-pack.zip',
                'fb-zip-all'
              )
            }
            disabled={downloadingId === 'fb-zip-all'}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Archive className="h-4 w-4 shrink-0" />
            <span>
              {downloadingId === 'fb-zip-all'
                ? 'Pobieranie paczki ZIP...'
                : 'Pobierz wszystkie 9 grafik (.ZIP)'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Interactive Facebook Page Header Mockup (Cover 820x312 / 640x360 + Circular Profile 1080x1080) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layout className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>Symulator nagłówka strony na Facebooku (Okładka + Awatar w okręgu)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Sprawdź przed publikacją, jak okrągłe zdjęcie profilowe (1080×1080) nakłada się na zdjęcie w tle na komputerze (820×312) i telefonie (640×360).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setMockupDevice('desktop')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mockupDevice === 'desktop'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop (820×312)</span>
              </button>
              <button
                type="button"
                onClick={() => setMockupDevice('mobile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mockupDevice === 'mobile'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile (640×360)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSafeZones((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showSafeZones
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {showSafeZones ? 'Strefy bezpieczne: WŁ.' : 'Strefy bezpieczne: WYŁ.'}
            </button>
          </div>
        </div>

        {/* Simulated Facebook Header Frame */}
        <div
          className={`mx-auto rounded-xl border border-slate-800 bg-[#18191A] overflow-hidden transition-all ${
            mockupDevice === 'mobile' ? 'max-w-md' : 'max-w-4xl'
          }`}
        >
          <div
            className={`relative w-full overflow-hidden bg-slate-950 ${
              mockupDevice === 'mobile' ? 'aspect-[16/9]' : 'aspect-[820/312]'
            }`}
          >
            <img
              src={
                mockupDevice === 'mobile'
                  ? '/facebook/fb-cover-mobile-640x360.png'
                  : '/facebook/fb-cover-retina-1640x624.png'
              }
              alt="Podgląd okładki Facebook Page Full Stack Academy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-transparent" />

            {/* Overlay Text inside Safe Zone */}
            <div
              className={`absolute inset-y-0 flex flex-col justify-center ${
                mockupDevice === 'mobile'
                  ? 'left-6 right-6 pb-8'
                  : 'left-[22%] right-[8%]'
              }`}
            >
              <span className="font-mono text-[10px] sm:text-xs font-bold text-emerald-400 tracking-wide">
                FSDA.TECH · AKADEMIA PROGRAMOWANIA &amp; ROBLOX STUDIO
              </span>
              <h4 className="text-sm sm:text-xl md:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                Full Stack &amp; AI Developer Academy
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-200 mt-1 max-w-xl line-clamp-2">
                16 modułów praktycznych · 6 symulatorów w przeglądarce · Osobny Moduł 16 dla Dzieci: Programowanie Gier i Roblox Studio (7–16 lat)
              </p>
            </div>

            {/* Safe zone dashed guides */}
            {showSafeZones && (
              <div
                className="absolute inset-y-2 left-[11%] right-[11%] border border-dashed border-emerald-400/60 rounded pointer-events-none flex items-start justify-end p-1.5"
                title="Strefa bezpieczna widoczna jednocześnie na Desktop (820×312) i Mobile (640×360)"
              >
                <span className="bg-slate-950/85 text-emerald-300 font-mono text-[10px] px-1.5 py-0.5 rounded">
                  Safe Zone {mockupDevice === 'mobile' ? '640×360 px' : '820×312 px (Retina 1640×624)'}
                </span>
              </div>
            )}
          </div>

          {/* Facebook Profile Bar below Cover */}
          <div className="relative px-4 sm:px-6 pb-4 pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-[#242526]">
            <div className="flex items-end gap-3.5 -mt-10 sm:-mt-12 relative z-10">
              <div className="relative h-20 w-20 sm:h-28 sm:w-28 rounded-full ring-4 ring-[#242526] overflow-hidden bg-slate-950 shrink-0">
                <img
                  src="/facebook/fb-profile-1080x1080.png"
                  alt="Zdjęcie profilowe Facebook Full Stack Academy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover block"
                />
              </div>
              <div className="pb-1">
                <h4 className="text-base sm:text-lg font-bold text-white leading-tight">
                  Full Stack Developer Academy — fsda.tech
                </h4>
                <p className="text-xs text-slate-400">
                  Edukacja · Nauka programowania &amp; Tworzenie gier Roblox Studio (7–16 lat)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleDownloadBrandedPng(
                    FACEBOOK_BRAND_ASSETS[3] // Retina 1640x624
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-[#0866FF] hover:bg-[#1877F2] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Pobierz tę okładkę HD (1640×624)
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleDownloadRawFile(
                    '/facebook/fb-profile-1080x1080.png',
                    'fb-profile-1080x1080.png',
                    'mockup-profile'
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Pobierz awatar (1080×1080)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
          {[
            { id: 'all', label: 'Wszystkie formaty (9)' },
            { id: 'profile', label: 'Zdjęcie profilowe (2)' },
            { id: 'cover', label: 'Zdjęcie w tle / Okładka (3)' },
            { id: 'post', label: 'Posty & Karuzela (2)' },
            { id: 'story', label: 'Stories & Reels 9:16 (1)' },
            { id: 'event', label: 'Wydarzenie & Grupa (1)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 font-mono tabular-nums">
          Format plików: PNG 24-bit RGB · Bez utraty ostrości
        </div>
      </div>

      {/* Grid of 9 Standard Facebook Graphics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredAssets.map((asset) => {
          const isRawLoading = downloadingId === asset.id;
          const isBrandedLoading = downloadingId === `${asset.id}-branded`;

          return (
            <article
              key={asset.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Preview Container */}
                <div className="relative w-full h-48 bg-slate-950 border-b border-slate-800 flex items-center justify-center overflow-hidden p-3">
                  <img
                    src={asset.url}
                    alt={`${asset.title} (${asset.width}x${asset.height} px)`}
                    referrerPolicy="no-referrer"
                    className={`max-h-full max-w-full object-contain rounded-lg border border-slate-800 ${
                      asset.category === 'profile' ? 'rounded-full' : ''
                    }`}
                  />
                  <div className="absolute bottom-2 right-2 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
                    {asset.width} × {asset.height} px
                  </div>
                </div>

                {/* Metadata & Description (unboxed clean metadata with · separators) */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                    <span className="text-indigo-300 font-semibold">{asset.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {asset.width}×{asset.height} px
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Proporcje {asset.aspectRatioLabel}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{asset.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{asset.purpose}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Strefa ochronna: {asset.safeZoneNote}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 pt-0 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDownloadBrandedPng(asset)}
                    disabled={isBrandedLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{isBrandedLoading ? 'Renderowanie...' : 'PNG z napisem'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadRawFile(asset.url, asset.filename, asset.id)}
                    disabled={isRawLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>{isRawLoading ? 'Pobieranie...' : 'Czyste PNG'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void openCustomOverlayStudio(asset)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Type className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  <span>Edytuj napisy i podgląd ({asset.width}×{asset.height} px)</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick Dimension Reference Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-white">
            Tabela standardowych wymiarów Facebooka (Specyfikacja Meta 2026)
          </h3>
          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
            9 plików w /public/facebook/
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Typ grafiki na Facebooku</th>
                <th className="py-2.5 px-4 font-semibold">Wymiar (px)</th>
                <th className="py-2.5 px-4 font-semibold">Proporcje</th>
                <th className="py-2.5 px-4 font-semibold">Nazwa pliku w paczce</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300 font-mono tabular-nums">
              {FACEBOOK_BRAND_ASSETS.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-900/80">
                  <td className="py-2 px-4 font-sans font-medium text-white">{asset.title}</td>
                  <td className="py-2 px-4 text-emerald-300 font-bold">
                    {asset.width} × {asset.height} px
                  </td>
                  <td className="py-2 px-4 text-slate-400">{asset.aspectRatioLabel}</td>
                  <td className="py-2 px-4 text-indigo-300">{asset.filename}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ready-to-Publish Facebook Page Post Copy Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {FACEBOOK_POST_TEMPLATES.map((tpl) => {
          const isCopied = copiedTemplateId === tpl.id;
          return (
            <div
              key={tpl.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-white">{tpl.title}</h4>
                    <p className="text-[11px] text-indigo-300 font-mono mt-0.5">
                      {tpl.dimensionHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyPostText(tpl.id, tpl.content)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Skopiowano</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Kopiuj post</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap text-xs text-slate-300 font-sans leading-relaxed bg-slate-950/80 rounded-lg p-3 border border-slate-800/80">
                  {tpl.content}
                </pre>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Overlay Text Editor Modal */}
      {activeEditorAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveEditorAsset(null)}
        >
          <div
            className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-slate-900 p-5 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-indigo-400" />
                  <span>
                    Studio Grafiki Facebook: {activeEditorAsset.title} ({activeEditorAsset.width}×
                    {activeEditorAsset.height} px)
                  </span>
                </h4>
                <p className="text-xs text-slate-400">
                  Dostosuj tekst nagłówka i pobierz gotowy plik PNG w dokładnej rozdzielczości{' '}
                  {activeEditorAsset.width}×{activeEditorAsset.height} px.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEditorAsset(null)}
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-center max-h-[420px] overflow-hidden">
                {previewDataUrl && (
                  <img
                    src={previewDataUrl}
                    alt={activeEditorAsset.title}
                    className="max-h-[390px] w-auto object-contain rounded-lg border border-slate-800"
                  />
                )}
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Nadtytuł / Domena (Kicker)
                  </label>
                  <input
                    type="text"
                    value={customKicker}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomKicker(val);
                      void refreshStudioPreview(
                        activeEditorAsset,
                        val,
                        customHeadline,
                        customSubheadline
                      );
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {activeEditorAsset.category !== 'profile' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Główny nagłówek
                      </label>
                      <input
                        type="text"
                        value={customHeadline}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomHeadline(val);
                          void refreshStudioPreview(
                            activeEditorAsset,
                            customKicker,
                            val,
                            customSubheadline
                          );
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Podtytuł / Opis
                      </label>
                      <textarea
                        rows={3}
                        value={customSubheadline}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomSubheadline(val);
                          void refreshStudioPreview(
                            activeEditorAsset,
                            customKicker,
                            customHeadline,
                            val
                          );
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleDownloadBrandedPng(
                        activeEditorAsset,
                        customKicker,
                        customHeadline,
                        customSubheadline
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      Pobierz PNG z napisem ({activeEditorAsset.width}×{activeEditorAsset.height} px)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void handleDownloadRawFile(
                        activeEditorAsset.url,
                        activeEditorAsset.filename,
                        activeEditorAsset.id
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>
                      Pobierz czyste tło studyjne ({activeEditorAsset.width}×{activeEditorAsset.height} px)
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
