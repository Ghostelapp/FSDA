import React, { useEffect, useRef, useState } from 'react';
import { Download, Archive, Eye, X, Copy, Check, Image as ImageIcon, Film, Volume2, VolumeX } from 'lucide-react';
import { FacebookBrandKitSection } from './FacebookBrandKitSection';

interface PromoItem {
  id: string;
  title: string;
  filename: string;
  url: string;
  description: string;
}

const PROMO_ITEMS: PromoItem[] = [
  {
    id: 'banner',
    title: '01. Baner główny + podgląd kodu React/TS',
    filename: '01-baner-glowny-fsda.jpg',
    url: '/promo/01-baner-glowny-fsda.jpg',
    description: 'Najlepszy jako pierwsze zdjęcie na Mikroblog lub miniatura Znaleziska.',
  },
  {
    id: 'simulators',
    title: '02. 6 interaktywnych symulatorów',
    filename: '02-symulatory-fsda.jpg',
    url: '/promo/02-symulatory-fsda.jpg',
    description: 'Pokazuje Terminal Bash & Git, Studio SQL (JOIN), REST API i Event Loop JS.',
  },
  {
    id: 'roadmap',
    title: '03. Ścieżka Full Stack i Baza Wiedzy',
    filename: '03-sciezka-nauki-fsda.jpg',
    url: '/promo/03-sciezka-nauki-fsda.jpg',
    description: 'Prezentuje 15 modułów, 96 lekcji i 288 pytań oraz otwarty dostęp bez logowania.',
  },
  {
    id: 'open-access',
    title: '04. Edycja Otwarta 0 zł i metodyka 80%',
    filename: '04-edycja-otwarta-fsda.jpg',
    url: '/promo/04-edycja-otwarta-fsda.jpg',
    description: 'Podkreśla brak paywalla, gotowy szkielet kodu 80% i 12 projektów do portfolio.',
  },
];

const WYKOP_MIKROBLOG_POST = `Zbudowałem po godzinach całkowicie darmową platformę do nauki programowania od zera po polsku – Full Stack Developer Academy (https://fsda.tech).

Chciałem zrobić miejsce, w którym osoba startująca od całkowitych podstaw nie odbija się od ściany teorii i suchego żargonu, tylko od razu pisze działający kod w przeglądarce.

Co udało się spiąć w środku (wszystko za 0 zł, bez paywalla i bez podpinania karty):
• 15 modułów i 96 rozbudowanych lekcji (HTML5, CSS3, JS, TypeScript, React 19, Node.js, PostgreSQL/SQL, testy, Docker, CI/CD)
• Metodyka „rusztowania 80%” – w zadaniach dostajesz działający szkielet kodu + analogię z życia + słowniczek pojęć zamiast pustego edytora
• 6 wbudowanych symulatorów bez instalowania czegokolwiek: Terminal Bash & Git, Studio SQL (JOIN), Studio REST API, Wizualizator Event Loop, Piaskownica HTML/CSS/JS oraz symulator Live Coding
• 12 projektów do portfolio, 288 pytań quizowych, 36 fiszek SM-2 i 14 wyzwań codziennych
• Otwarta Baza Wiedzy dostępna od ręki bez zakładania konta: https://fsda.tech/baza-wiedzy
• Pełna wersja PL / EN oraz tryb ciemny i jasny

Platforma utrzymuje się wyłącznie z nieinwazyjnych reklam po zalogowaniu (na starcie nie ma żadnych płatnych planów).

Chętnie przyjmę szczery feedback od wykopowych devów i osób zaczynających naukę – co warto poprawić, jakich tematów brakuje albo co zgrzyta w UX/edytorze?

#programowanie #naukaprogramowania #webdev #frontend #backend #reactjs #javascript #chwalesie #tworzenieaplikacji`;

interface PromoAssetsPanelProps {
  onClose?: () => void;
}

export const PromoAssetsPanel: React.FC<PromoAssetsPanelProps> = ({ onClose }) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{ title: string; filename: string; dataUrl: string } | null>(null);
  const [copiedPost, setCopiedPost] = useState(false);
  const [videoSpot, setVideoSpot] = useState<'tiktok-30s' | '30s' | '15s'>('tiktok-30s');
  const [videoLang, setVideoLang] = useState<'pl' | 'en'>('pl');
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const downloadViaBlob = async (url: string, filename: string, id: string) => {
    setDownloadingId(id);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = url;
      fallbackLink.download = filename;
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    } finally {
      setDownloadingId(null);
    }
  };

  const openDataUrlPreview = async (item: PromoItem) => {
    setDownloadingId(item.id + '-preview');
    try {
      const response = await fetch(item.url);
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      setPreviewData({ title: item.title, filename: item.filename, dataUrl });
    } catch {
      setPreviewData({ title: item.title, filename: item.filename, dataUrl: item.url });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCopyPost = async () => {
    try {
      await navigator.clipboard.writeText(WYKOP_MIKROBLOG_POST);
      setCopiedPost(true);
      window.setTimeout(() => setCopiedPost(false), 2000);
    } catch {
      // ignore
    }
  };

  const activeVideoFilename =
    videoSpot === 'tiktok-30s'
      ? videoLang === 'en'
        ? 'fsda-tiktok-30s-en.mp4'
        : 'fsda-tiktok-30s.mp4'
      : videoSpot === '30s'
        ? videoLang === 'en'
          ? 'fsda-promo-30s-en.mp4'
          : 'fsda-promo-30s.mp4'
        : videoLang === 'en'
          ? 'fsda-promo-15s-en.mp4'
          : 'fsda-promo-15s.mp4';
  const activeVideoUrl = `/promo/${activeVideoFilename}`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;
    if (!isMuted && video.volume === 0) {
      video.volume = 0.85;
    }
  }, [isMuted, activeVideoUrl]);

  const handleToggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted) {
        if (video.volume === 0) video.volume = 0.85;
        void video.play().catch(() => {});
      }
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-indigo-400" />
            <span>Wideo Promo TikTok 30s (9:16), Spoty 30s &amp; 15s (HD + Muzyka) oraz Grafiki Social</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Odtwórz pionowy film promocyjny 30s na TikToka / Reels / Shorts (1080×1920, 6 scen + muzyka 124 BPM) lub wersje poziome 16:9 i pobierz gotowe pliki MP4.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void downloadViaBlob('/promo/fsda-tiktok-30s.mp4', 'fsda-tiktok-30s.mp4', 'quick-tiktok-mp4')}
            disabled={downloadingId === 'quick-tiktok-mp4'}
            className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2 text-xs font-bold text-white hover:bg-pink-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Film className="h-4 w-4" />
            <span>{downloadingId === 'quick-tiktok-mp4' ? 'Pobieranie MP4...' : 'Pobierz TikTok 30s (.MP4)'}</span>
          </button>
          <button
            type="button"
            onClick={() => void downloadViaBlob('/promo/fsda-grafiki-wykop.zip', 'fsda-grafiki-wykop.zip', 'zip')}
            disabled={downloadingId === 'zip'}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Archive className="h-4 w-4" />
            <span>{downloadingId === 'zip' ? 'Przygotowywanie ZIP...' : 'Pobierz 4 grafiki (.ZIP)'}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span>Wróć</span>
            </button>
          )}
        </div>
      </div>

      {/* Official Facebook Page & Ads Brand Kit (9 Standard Meta Dimensions) */}
      <FacebookBrandKitSection />

      {/* Apple App Store Connect Screenshots (1179x2556, 1206x2622, 2048x2732) */}
      <div className="rounded-2xl border border-emerald-500/40 bg-slate-950/90 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Apple App Store Connect • iPhone with Dynamic Island (medium display) &amp; iPad 13&quot;
            </span>
            <h3 className="text-sm font-bold text-white mt-0.5">
              Zrzuty ekranu iOS (1179×2556 px, 1206×2622 px oraz iPad 2048×2732 px — PNG RGB)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void downloadViaBlob('/fullstack-academy-ios-app-pack.zip', 'fullstack-academy-ios-app-pack.zip', 'ios-pack-zip')}
            disabled={downloadingId === 'ios-pack-zip'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
          >
            <Archive className="h-4 w-4" />
            <span>{downloadingId === 'ios-pack-zip' ? 'Pobieranie...' : 'Pobierz cały pakiet iOS (.ZIP)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'p61-1', file: 'iphone-61-1-landing.png', label: 'iPhone 6.1" #1 Start (1179×2556)' },
            { id: 'p61-2', file: 'iphone-61-2-map.png', label: 'iPhone 6.1" #2 Mapa (1179×2556)' },
            { id: 'p61-3', file: 'iphone-61-3-lesson.png', label: 'iPhone 6.1" #3 Lekcja (1179×2556)' },
            { id: 'p61-4', file: 'iphone-61-4-guides.png', label: 'iPhone 6.1" #4 Poradniki (1179×2556)' },
            { id: 'p63-1', file: 'iphone-63-1-landing.png', label: 'iPhone 6.3" #1 Start (1206×2622)' },
            { id: 'p63-2', file: 'iphone-63-2-map.png', label: 'iPhone 6.3" #2 Mapa (1206×2622)' },
            { id: 'p63-3', file: 'iphone-63-3-lesson.png', label: 'iPhone 6.3" #3 Lekcja (1206×2622)' },
            { id: 'p63-4', file: 'iphone-63-4-guides.png', label: 'iPhone 6.3" #4 Poradniki (1206×2622)' },
            { id: 'pipad-1', file: 'ipad-13-1-landing.png', label: 'iPad 13" #1 Start (2048×2732)' },
            { id: 'pipad-2', file: 'ipad-13-2-guides.png', label: 'iPad 13" #2 Poradniki (2048×2732)' },
            { id: 'pipad-3', file: 'ipad-13-3-lesson.png', label: 'iPad 13" #3 Lekcja (2048×2732)' },
            { id: 'picon', file: 'app-store-icon-1024x1024.png', label: 'Ikona 1024×1024 RGB' },
          ].map((shot) => (
            <button
              key={shot.id}
              type="button"
              onClick={() => void downloadViaBlob(`/app-store/${shot.file}`, shot.file, shot.id)}
              disabled={downloadingId === shot.id}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-white truncate">{shot.label}</span>
              <Download className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Promo Videos Showcase (TikTok 9:16 30s + 16:9 30s + 16:9 15s) */}
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Film className="h-4 w-4 text-pink-400 shrink-0" />
              <span>
                {videoSpot === 'tiktok-30s'
                  ? 'TikTok / Reels / Shorts — 30s Pionowe 9:16 (1080×1920 Full HD · 30 fps · H.264 MP4 + Muzyka 124 BPM)'
                  : videoSpot === '30s'
                    ? 'Wideo Promocyjne Poziome — 30s (1280×720 HD · 30 fps · H.264 MP4 + Muzyka 124 BPM)'
                    : 'Wideo Promocyjne Poziome — 15s (1280×720 HD · 30 fps · H.264 MP4 + Muzyka AAC)'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {videoSpot === 'tiktok-30s'
                ? '6 pionowych scen 9:16 ze strefami bezpiecznymi TikToka: Hook Full Stack → IDE 80% & Testy → 6 Symulatorów → Kurs dla Dzieci & Roblox Studio → 12 Projektów & Certyfikat → CTA Link w BIO.'
                : videoSpot === '30s'
                  ? '6 dynamicznych scen 16:9: Hook & Stack → Mapa kursu + Lektor Audio → IDE 80% Ready Code → 6 Symulatorów → 12 Projektów & Certyfikat → CTA 0 zł.'
                  : 'Szybki spot 15s z muzyką stereo — idealny na X, Wykop i krótkie posty.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setVideoSpot('tiktok-30s')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  videoSpot === 'tiktok-30s' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                TikTok 30s (9:16)
              </button>
              <button
                type="button"
                onClick={() => setVideoSpot('30s')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  videoSpot === '30s' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Spot 30s (16:9)
              </button>
              <button
                type="button"
                onClick={() => setVideoSpot('15s')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  videoSpot === '15s' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Spot 15s (16:9)
              </button>
            </div>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={!isMuted}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                isMuted
                  ? 'border-indigo-500/50 bg-indigo-600/20 text-indigo-200 hover:bg-indigo-600/35'
                  : 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30'
              }`}
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{isMuted ? 'Włącz muzykę' : 'Wycisz muzykę'}</span>
            </button>
            <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setVideoLang('pl')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  videoLang === 'pl' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                PL
              </button>
              <button
                type="button"
                onClick={() => setVideoLang('en')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  videoLang === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                void downloadViaBlob(activeVideoUrl, activeVideoFilename, `video-${videoSpot}-${videoLang}`)
              }
              disabled={downloadingId === `video-${videoSpot}-${videoLang}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {downloadingId === `video-${videoSpot}-${videoLang}`
                  ? 'Pobieranie...'
                  : `Pobierz MP4 (${videoSpot === 'tiktok-30s' ? 'TikTok 30s' : videoSpot} ${videoLang.toUpperCase()})`}
              </span>
            </button>
          </div>
        </div>

        <video
          ref={videoRef}
          key={activeVideoUrl}
          src={activeVideoUrl}
          controls
          autoPlay
          muted={isMuted}
          loop
          playsInline
          onVolumeChange={(e) => {
            const el = e.currentTarget;
            setIsMuted(el.muted || el.volume === 0);
          }}
          className={
            videoSpot === 'tiktok-30s'
              ? 'w-full max-w-[340px] mx-auto rounded-2xl border border-pink-500/40 bg-black aspect-[9/16] shadow-2xl'
              : 'w-full max-w-4xl mx-auto rounded-xl border border-slate-800 bg-black aspect-video'
          }
        />

        {(videoSpot === 'tiktok-30s' || videoSpot === '30s') && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1 max-w-4xl mx-auto">
            {(videoSpot === 'tiktok-30s'
              ? [
                  { time: '0–4.5s', label: 'Hook Full Stack' },
                  { time: '4.5–10s', label: 'IDE 80% + Testy' },
                  { time: '10–15.5s', label: '6 Symulatorów' },
                  { time: '15.5–21s', label: 'Roblox Junior' },
                  { time: '21–25.5s', label: '12 Projektów' },
                  { time: '25.5–30s', label: 'CTA Link w BIO' },
                ]
              : [
                  { time: '0–4s', label: 'Hook & Stack' },
                  { time: '4–9.5s', label: 'Mapa + Lektor' },
                  { time: '9.5–15.5s', label: 'IDE 80% + XP' },
                  { time: '15.5–21.5s', label: '6 Symulatorów' },
                  { time: '21.5–26s', label: '12 Projektów' },
                  { time: '26–30s', label: 'Metryki & CTA' },
                ]
            ).map((ch) => (
              <div
                key={ch.time}
                className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-center"
              >
                <div className="text-[10px] font-bold text-cyan-400">{ch.time}</div>
                <div className="text-[11px] font-semibold text-slate-200 truncate">{ch.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PROMO_ITEMS.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/90 overflow-hidden flex flex-col">
            <img
              src={item.url}
              alt={item.title}
              className="w-full aspect-video object-cover bg-slate-950"
            />
            <div className="p-4 flex flex-col flex-1 justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{item.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void downloadViaBlob(item.url, item.filename, item.id)}
                  disabled={downloadingId === item.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{downloadingId === item.id ? 'Pobieranie...' : 'Pobierz JPG'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void openDataUrlPreview(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Pełny rozmiar / Zapisz ręcznie</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">Gotowy wpis na Wykop Mikroblog</h3>
          <button
            type="button"
            onClick={() => void handleCopyPost()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            {copiedPost ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedPost ? 'Skopiowano!' : 'Kopiuj tekst'}</span>
          </button>
        </div>
        <pre className="whitespace-pre-wrap text-xs text-slate-300 font-sans leading-relaxed bg-slate-900/70 rounded-lg p-3 border border-slate-800">
          {WYKOP_MIKROBLOG_POST}
        </pre>
      </div>

      {previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewData(null)}
        >
          <div
            className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white">{previewData.title}</h4>
                <p className="text-xs text-slate-400">
                  Kliknij obrazek prawym przyciskiem myszy i wybierz „Zapisz grafikę jako…” ({previewData.filename})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewData.dataUrl}
              alt={previewData.title}
              className="w-full rounded-xl border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};
