import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CurriculumMapSummary,
  MapLessonNode,
  MapModuleZone,
  getModuleTreeBranchMeta,
} from '../utils/curriculumMap';
import {
  buildZonePathGeometry,
  computeDailyMissions,
  computeLeagueSummary,
  getDailyInsightCard,
  HEX_NODE_SIZE,
  PATH_STAGE_WIDTH,
} from '../utils/learningPath';
import { calculateLevel } from '../utils/gamification';
import { getBeginnerLessonAid } from '../utils/lessonReadability';
import { getModuleExam } from '../data/moduleExams';
import { RichInlineText } from './RichInlineText';
import {
  ArrowDown,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Code2,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Heart,
  Layers,
  List,
  Play,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Star,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';

interface LearningPathViewProps {
  mapSummary: CurriculumMapSummary;
  filteredZones: MapModuleZone[];
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  categories: string[];
  onSwitchToList: () => void;
  onOpenModuleExam: (mod: { id: number; title: string }) => void;
}

interface HexStoneVisualProps {
  variant: 'completed' | 'current' | 'available' | 'exam-passed' | 'exam-pending';
  isSelected?: boolean;
  children: React.ReactNode;
}

const HEX_COLORS: Record<
  HexStoneVisualProps['variant'],
  { top: string; rim: string; base: string; stroke: string }
> = {
  completed: {
    top: '#16a34a',
    rim: '#22c55e',
    base: '#0f5132',
    stroke: '#4ade80',
  },
  current: {
    top: '#f59e0b',
    rim: '#fbbf24',
    base: '#b45309',
    stroke: '#fde68a',
  },
  available: {
    top: '#334155',
    rim: '#475569',
    base: '#1e293b',
    stroke: '#64748b',
  },
  'exam-passed': {
    top: '#059669',
    rim: '#34d399',
    base: '#064e3b',
    stroke: '#6ee7b7',
  },
  'exam-pending': {
    top: '#4f46e5',
    rim: '#818cf8',
    base: '#312e81',
    stroke: '#a5b4fc',
  },
};

const HexStoneVisual: React.FC<HexStoneVisualProps> = ({
  variant,
  isSelected = false,
  children,
}) => {
  const c = HEX_COLORS[variant];
  return (
    <div className="relative flex items-center justify-center w-16 h-16 select-none transition-transform duration-150 group-hover:-translate-y-0.5 group-active:translate-y-0.5">
      {variant === 'current' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full bg-amber-500/25 blur-lg"
        />
      )}
      <svg
        viewBox="0 0 64 64"
        className="w-16 h-16 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        {/* Crisp 6-sided Selection Halo */}
        {isSelected && (
          <polygon
            points="32,0.5 60,16 60,46.5 32,62.5 4,46.5 4,16"
            fill="none"
            stroke="#e0e7ff"
            strokeWidth="2.2"
            strokeLinejoin="round"
            opacity="0.9"
          />
        )}
        {/* 3D Extruded Bottom Pedestal Lip */}
        <polygon
          points="7,43 32,57 57,43 57,51 32,64 7,51"
          fill={c.base}
        />
        {/* Outer Chamfered Body */}
        <polygon
          points="32,3 57,17 57,43 32,57 7,43 7,17"
          fill={c.top}
          stroke={c.stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Subtle Upper Inner Bevel Highlight */}
        <polyline
          points="10,19 32,6.5 54,19"
          fill="none"
          stroke={c.rim}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center -translate-y-0.5">
        {children}
      </div>
    </div>
  );
};

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  mapSummary,
  filteredZones,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
  categories,
  onSwitchToList,
  onOpenModuleExam,
}) => {
  const {
    currentUser,
    allUsers,
    allModules,
    livesInfo,
    setActiveTab,
    setIsLivesModalOpen,
    setIsSubModalOpen,
    language,
    theme,
  } = useApp();
  const isEn = language === 'en';
  const isLight = theme === 'light';

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [focusedZoneId, setFocusedZoneId] = useState<number>(
    () =>
      filteredZones.find((z) => z.containsCurrentTarget)?.module.id ??
      filteredZones[0]?.module.id ??
      1
  );
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isCardRevealed, setIsCardRevealed] = useState<boolean>(false);
  const [cardDayShift, setCardDayShift] = useState<number>(0);
  const [isCompactStage, setIsCompactStage] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 460 : false
  );

  const currentNodeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onResize = () => setIsCompactStage(window.innerWidth < 460);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Dynamically sync sticky chapter banner as user scrolls past modules
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || filteredZones.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const modAttr = visible[0].target.getAttribute('data-zone-id');
          const parsedId = modAttr ? Number(modAttr) : NaN;
          if (!Number.isNaN(parsedId)) {
            setFocusedZoneId(parsedId);
          }
        }
      },
      { rootMargin: '-120px 0px -60% 0px', threshold: 0.05 }
    );

    const els = filteredZones
      .map((z) => document.getElementById(`path-zone-${z.module.id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [filteredZones]);

  // Keep focusedZoneId valid when filters narrow zones
  useEffect(() => {
    if (filteredZones.length === 0) return;
    const stillVisible = filteredZones.some((z) => z.module.id === focusedZoneId);
    if (!stillVisible) {
      const targetZone = filteredZones.find((z) => z.containsCurrentTarget) ?? filteredZones[0];
      setFocusedZoneId(targetZone.module.id);
    }
  }, [filteredZones, focusedZoneId]);

  const activeBannerZone = useMemo(() => {
    return (
      filteredZones.find((z) => z.module.id === focusedZoneId) ??
      filteredZones.find((z) => z.containsCurrentTarget) ??
      filteredZones[0] ??
      null
    );
  }, [filteredZones, focusedZoneId]);

  const activeZoneIndexInCurriculum = useMemo(() => {
    if (!activeBannerZone) return 1;
    const idx = allModules.findIndex((m) => m.id === activeBannerZone.module.id);
    return idx >= 0 ? idx + 1 : activeBannerZone.module.id;
  }, [activeBannerZone, allModules]);

  const levelInfo = useMemo(
    () => calculateLevel(currentUser.xp ?? 0, language),
    [currentUser.xp, language]
  );
  const xpRemainingToNext = Math.max(0, Math.round(levelInfo.maxXp - (currentUser.xp ?? 0)));

  const dailyCard = useMemo(
    () => getDailyInsightCard(language, cardDayShift),
    [language, cardDayShift]
  );
  const league = useMemo(
    () => computeLeagueSummary(currentUser, allUsers, language),
    [currentUser, allUsers, language]
  );
  const missions = useMemo(
    () => computeDailyMissions(currentUser, mapSummary.totalLessonsCount, language),
    [currentUser, mapSummary.totalLessonsCount, language]
  );

  const scrollToCurrentNode = () => {
    if (currentNodeRef.current) {
      currentNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (mapSummary.currentTargetNode) {
        setSelectedNodeId(mapSummary.currentTargetNode.lesson.id);
        setFocusedZoneId(mapSummary.currentTargetNode.moduleId);
      }
    }
  };

  const scrollToZone = (moduleId: number) => {
    setFocusedZoneId(moduleId);
    const el = document.getElementById(`path-zone-${moduleId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedNode: MapLessonNode | null = useMemo(() => {
    if (!selectedNodeId) return null;
    for (const z of filteredZones) {
      const hit = z.nodes.find((n) => n.lesson.id === selectedNodeId);
      if (hit) return hit;
    }
    return null;
  }, [selectedNodeId, filteredZones]);

  const selectedBeginnerAid = useMemo(() => {
    if (!selectedNode) return null;
    return getBeginnerLessonAid(selectedNode.lesson, language);
  }, [selectedNode, language]);

  const currentLives = currentUser.isPro
    ? 5
    : livesInfo.currentLives ?? currentUser.lives ?? 5;

  return (
    <div
      data-testid="learning-path-view"
      className="mx-auto max-w-[1160px] px-3 sm:px-6 lg:px-8 py-4 sm:py-6"
    >
      <div className="flex flex-col lg:flex-row items-start justify-center gap-7 xl:gap-10">
        {/* =====================================================================
            CENTER COLUMN: Sticky Chapter Header + Winding 3D Hex Path
        ===================================================================== */}
        <div className="w-full lg:flex-1 min-w-0 max-w-[660px] mx-auto relative">
          {/* Top Sticky Active Chapter Banner (Coddy-inspired clean header) */}
          {activeBannerZone && (
            <div
              className={`sticky top-0 z-30 pt-2 sm:pt-3 pb-2 backdrop-blur-sm ${
                isLight ? 'bg-slate-50/95' : 'bg-slate-950/95'
              }`}
            >
              <div
                data-testid="path-sticky-unit-banner"
                className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 shadow-xl"
              >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] sm:text-xs font-medium text-slate-400 truncate">
                  {isEn ? 'Full Stack Developer' : 'Programista Full Stack'} ·{' '}
                  {isEn ? 'Chapter' : 'Rozdział'} {activeZoneIndexInCurriculum}{' '}
                  {isEn ? 'of' : 'z'} {allModules.length}
                </p>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new CustomEvent('akademia:open-command-palette'))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 hover:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Search className="h-3 w-3 text-slate-400" />
                    <span className="font-mono">Ctrl K</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('flashcards')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 hover:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="h-3 w-3 text-indigo-400" />
                    <span>{isEn ? 'Cheatsheet' : 'Ściąga'}</span>
                  </button>
                </div>
              </div>

              <div className="mt-1 flex items-baseline justify-between gap-3">
                <h1 className="font-display text-lg sm:text-2xl font-bold text-white tracking-tight truncate">
                  {activeBannerZone.module.title}
                </h1>
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums shrink-0">
                  {activeBannerZone.completedCount}/{activeBannerZone.totalCount}
                </span>
              </div>

              {/* Segmented Chapter Lesson Progress Bar */}
              <div
                aria-label={isEn ? 'Chapter progress segments' : 'Postęp rozdziału'}
                className="mt-3 flex items-center gap-1"
              >
                {activeBannerZone.nodes.map((node) => (
                  <button
                    key={node.lesson.id}
                    type="button"
                    title={node.lesson.title}
                    onClick={() => {
                      setSelectedNodeId(node.lesson.id);
                      const el = document.getElementById(`path-node-${node.lesson.id}`);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className={`h-2 flex-1 rounded-sm transition-colors cursor-pointer ${
                      node.status === 'completed'
                        ? 'bg-emerald-500 hover:bg-emerald-400'
                        : node.status === 'current'
                        ? 'bg-amber-400 hover:bg-amber-300'
                        : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              </div>
            </div>
          )}

          {/* Compact Chapter Jumper & Mode Controls Strip */}
          <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-900/60 px-3 py-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 flex-1 min-w-0">
                {filteredZones.map((zone) => {
                  const meta = getModuleTreeBranchMeta(zone.module.id, language);
                  const isFocused = activeBannerZone?.module.id === zone.module.id;
                  return (
                    <button
                      key={zone.module.id}
                      type="button"
                      onClick={() => scrollToZone(zone.module.id)}
                      className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        isFocused
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : zone.isZoneCompleted
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20'
                          : zone.containsCurrentTarget
                          ? 'bg-amber-500/10 border-amber-500/35 text-amber-300 hover:bg-amber-500/20'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-80 tabular-nums">
                        {String(zone.module.id).padStart(2, '0')}
                      </span>
                      <span>{meta.shortTechLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSearchOpen((prev) => !prev)}
                  aria-label={isEn ? 'Filter & search lessons' : 'Filtruj i szukaj lekcji'}
                  className={`inline-flex items-center justify-center h-7 w-7 rounded-lg border transition-colors cursor-pointer ${
                    isSearchOpen || searchQuery || selectedCategory !== 'Wszystkie'
                      ? 'bg-indigo-600 border-indigo-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onSwitchToList}
                  title={isEn ? 'Switch to classic syllabus list' : 'Przełącz na klasyczną listę'}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <List className="h-3.5 w-3.5" />
                  <span>{isEn ? 'List' : 'Lista'}</span>
                </button>
              </div>
            </div>

            {isSearchOpen && (
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Filter lessons on path (e.g. Flexbox, SQL, Hooks)...'
                        : 'Filtruj lekcje na ścieżce (np. Flexbox, SQL, React)...'
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-8 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchQueryChange('')}
                      aria-label={isEn ? 'Clear search' : 'Wyczyść wyszukiwanie'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* =====================================================================
              WINDING S-CURVE HEXAGON STEPPING-STONE PATH
          ===================================================================== */}
          {filteredZones.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center space-y-3">
              <p className="text-sm font-bold text-white">
                {isEn
                  ? 'No lessons on the path match your current filter.'
                  : 'Brak lekcji na ścieżce pasujących do wybranego filtra.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchQueryChange('');
                  onSelectCategory('Wszystkie');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
              >
                {isEn ? 'Reset path filters' : 'Resetuj filtry ścieżki'}
              </button>
            </div>
          ) : (
            <div data-testid="winding-hex-path" className="relative mt-2 pb-16">
              {filteredZones.map((zone) => {
                const branchMeta = getModuleTreeBranchMeta(zone.module.id, language);
                const geom = buildZonePathGeometry(zone.nodes, isCompactStage);
                const moduleExam = getModuleExam(zone.module.id, language);
                const examPassed = Boolean(
                  currentUser.claimedRewards?.includes(`module-exam-${zone.module.id}`)
                );

                return (
                  <section
                    key={zone.module.id}
                    id={`path-zone-${zone.module.id}`}
                    data-zone-id={zone.module.id}
                    aria-label={`${zone.module.id}. ${zone.module.title}`}
                    className="scroll-mt-36 pt-6"
                  >
                    {/* Centered Horizontal Divider (matches clean Coddy section breaks) */}
                    <button
                      type="button"
                      onClick={() => setFocusedZoneId(zone.module.id)}
                      className="w-full flex items-center gap-4 mb-10 group cursor-pointer"
                    >
                      <div className="h-px flex-1 bg-slate-800 group-hover:bg-slate-700 transition-colors" />
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 group-hover:text-white transition-colors whitespace-nowrap">
                        <span className={`font-bold ${branchMeta.accentTextClass}`}>
                          {branchMeta.shortTechLabel}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-300 truncate max-w-[200px] sm:max-w-xs">
                          {zone.module.title}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          ({zone.completedCount}/{zone.totalCount})
                        </span>
                      </div>
                      <div className="h-px flex-1 bg-slate-800 group-hover:bg-slate-700 transition-colors" />
                    </button>

                    {/* Winding Path Stage for this Module */}
                    <div
                      className="relative mx-auto"
                      style={{
                        width: `${PATH_STAGE_WIDTH}px`,
                        height: `${geom.totalHeight}px`,
                      }}
                    >
                      {/* SVG Curved Dashed Connectors Between Hexagons */}
                      <svg
                        viewBox={`0 0 ${PATH_STAGE_WIDTH} ${Math.max(1, geom.totalHeight)}`}
                        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                        aria-hidden="true"
                      >
                        {geom.connectors.map((seg) => {
                          const stroke =
                            seg.state === 'completed'
                              ? '#10b981'
                              : seg.state === 'active'
                              ? '#f59e0b'
                              : isLight
                              ? '#94a3b8'
                              : '#334155';
                          return (
                            <path
                              key={`${seg.fromLessonId}-${seg.toLessonId}`}
                              d={seg.d}
                              fill="none"
                              stroke={stroke}
                              strokeWidth={2.5}
                              strokeDasharray={seg.state === 'completed' ? undefined : '5 5'}
                              strokeLinecap="round"
                              opacity={seg.state === 'upcoming' ? 0.7 : 0.95}
                            />
                          );
                        })}
                      </svg>

                      {/* Hexagonal Stepping-Stone Nodes */}
                      {zone.nodes.map((node, idx) => {
                        const pos = geom.positions[idx];
                        const isDone = node.status === 'completed';
                        const isCurrent = node.status === 'current';
                        const isSelected = selectedNode?.lesson.id === node.lesson.id;
                        const hexVariant: HexStoneVisualProps['variant'] = isDone
                          ? 'completed'
                          : isCurrent
                          ? 'current'
                          : 'available';

                        return (
                          <div
                            key={node.lesson.id}
                            style={{
                              left: `${pos.centerX - HEX_NODE_SIZE / 2}px`,
                              top: `${pos.centerY - HEX_NODE_SIZE / 2}px`,
                              width: `${HEX_NODE_SIZE}px`,
                              height: `${HEX_NODE_SIZE}px`,
                            }}
                            className="absolute z-10"
                          >
                            {/* Floating Start Pointer above Current Node */}
                            {isCurrent && (
                              <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 shadow-lg whitespace-nowrap">
                                {isEn ? 'Start' : 'Start'}
                              </div>
                            )}

                            <button
                              ref={isCurrent ? currentNodeRef : undefined}
                              id={isCurrent ? 'path-node-current' : `path-node-${node.lesson.id}`}
                              type="button"
                              onClick={() => {
                                setFocusedZoneId(zone.module.id);
                                setSelectedNodeId((prev) =>
                                  prev === node.lesson.id ? null : node.lesson.id
                                );
                              }}
                              onDoubleClick={() => setActiveTab('lesson', node.lesson.id)}
                              aria-label={`${isEn ? 'Lesson' : 'Lekcja'} ${node.globalIndex}: ${node.lesson.title}`}
                              aria-pressed={isSelected}
                              className="group relative w-16 h-16 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl cursor-pointer"
                            >
                              <HexStoneVisual variant={hexVariant} isSelected={isSelected}>
                                {isDone ? (
                                  <Check className="h-6 w-6 stroke-[3]" color="#ffffff" />
                                ) : isCurrent ? (
                                  <Star className="h-6 w-6" color="#ffffff" fill="#ffffff" />
                                ) : node.isMilestoneNode ? (
                                  <Trophy className="h-5 w-5" color="#e2e8f0" />
                                ) : idx % 2 === 1 ? (
                                  <Code2 className="h-5 w-5" color="#e2e8f0" />
                                ) : (
                                  <BookOpen className="h-5 w-5" color="#e2e8f0" />
                                )}
                              </HexStoneVisual>
                            </button>

                            {/* Compact Side Step Label (desktop & tablet clean label beside hex) */}
                            <span
                              className={`hidden sm:block pointer-events-none absolute top-1/2 -translate-y-1/2 text-[11px] font-medium max-w-[170px] truncate ${
                                pos.xOffsetPx >= 0
                                  ? 'left-full ml-3 text-left'
                                  : 'right-full mr-3 text-right'
                              } ${
                                isCurrent
                                  ? 'text-amber-300 font-bold'
                                  : isDone
                                  ? 'text-emerald-300/90'
                                  : 'text-slate-400'
                              }`}
                            >
                              {zone.module.id}.{node.indexInModule} · {node.lesson.title}
                            </span>
                          </div>
                        );
                      })}
                      {/* Station Launch Popover Anchored Directly Under Clicked Hex Node */}
                      {selectedNode && selectedNode.moduleId === zone.module.id && (() => {
                        const selectedIdx = zone.nodes.findIndex(
                          (n) => n.lesson.id === selectedNode.lesson.id
                        );
                        const selectedPos = selectedIdx >= 0 ? geom.positions[selectedIdx] : null;
                        if (!selectedPos) return null;

                        return (
                          <div
                            data-testid="selected-station-card"
                            style={{
                              top: `${selectedPos.centerY + HEX_NODE_SIZE / 2 + 12}px`,
                            }}
                            className="absolute left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] max-w-[340px] z-30 rounded-2xl border border-indigo-500/50 bg-slate-900 p-4 shadow-2xl space-y-2.5 animate-fsda-card-enter"
                          >
                            <div
                              aria-hidden="true"
                              className={`absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-t border-l ${
                                isLight
                                  ? 'bg-white border-indigo-500/50'
                                  : 'bg-slate-900 border-indigo-500/50'
                              }`}
                            />
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                                  <span className="font-mono font-bold text-indigo-300 tabular-nums">
                                    #{selectedNode.globalIndex}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    {selectedNode.lesson.durationMinutes} min
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                                    +{selectedNode.lesson.xpReward} XP
                                  </span>
                                  {selectedNode.quizScore !== null && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                                        Quiz {selectedNode.quizScore}%
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h3 className="mt-1 text-sm font-bold text-white leading-snug">
                                  <RichInlineText text={selectedNode.lesson.title} />
                                </h3>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedNodeId(null)}
                                aria-label={isEn ? 'Close station card' : 'Zamknij podgląd lekcji'}
                                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 shrink-0 cursor-pointer"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                              <RichInlineText text={selectedNode.lesson.summary} />
                            </p>

                            {selectedBeginnerAid && (
                              <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs">
                                <p className="text-[11px] font-bold text-emerald-400 truncate">
                                  {isEn ? 'Key takeaway' : 'W pigułce'}:{' '}
                                  {selectedBeginnerAid.analogyTitle}
                                </p>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => setActiveTab('lesson', selectedNode.lesson.id)}
                              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                                selectedNode.status === 'current'
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                  : selectedNode.status === 'completed'
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                              }`}
                            >
                              <Play className="h-3.5 w-3.5 fill-current shrink-0" />
                              <span>
                                {selectedNode.status === 'completed'
                                  ? isEn
                                    ? 'Review lesson'
                                    : 'Powtórz lekcję'
                                  : isEn
                                  ? 'Start lesson'
                                  : 'Rozpocznij lekcję'}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                            </button>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Branch Final Exam Stepping Stone */}
                    {moduleExam && (
                      <div className="mt-3 flex flex-col items-center">
                        <div
                          aria-hidden="true"
                          className="h-5 border-l-2 border-dashed border-slate-700"
                        />
                        <button
                          type="button"
                          data-testid={`open-module-exam-${zone.module.id}`}
                          onClick={() =>
                            onOpenModuleExam({ id: zone.module.id, title: zone.module.title })
                          }
                          className="group flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer"
                        >
                          <HexStoneVisual
                            variant={examPassed ? 'exam-passed' : 'exam-pending'}
                          >
                            {examPassed ? (
                              <Check className="h-6 w-6 stroke-[3]" color="#ffffff" />
                            ) : (
                              <GraduationCap className="h-6 w-6" color="#ffffff" />
                            )}
                          </HexStoneVisual>
                          <span className="text-[11px] font-semibold text-slate-300 group-hover:text-white transition-colors">
                            {moduleExam.title} ·{' '}
                            <span className="font-mono text-amber-300">
                              +{moduleExam.xpReward} XP
                            </span>
                          </span>
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Floating Quick-Scroll Anchor Button */}
              {mapSummary.currentTargetNode && (
                <div className="sticky bottom-6 z-20 flex justify-end pointer-events-none pr-1 mt-6">
                  <button
                    type="button"
                    onClick={scrollToCurrentNode}
                    title={isEn ? 'Jump to current lesson' : 'Skocz do aktualnej lekcji'}
                    aria-label={isEn ? 'Jump to current lesson' : 'Skocz do aktualnej lekcji'}
                    className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/95 hover:bg-slate-800 text-slate-200 hover:text-white shadow-xl transition-colors cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =====================================================================
            RIGHT TELEMETRY & ACTION RAIL (Level, Daily Card, PRO, League, Missions)
        ===================================================================== */}
        <aside
          data-testid="path-telemetry-rail"
          aria-label={isEn ? 'Progress and missions panel' : 'Panel postępu i misji'}
          className="fsda-transparent-aside w-full lg:w-[320px] xl:w-[336px] shrink-0 space-y-3.5 lg:sticky lg:top-4"
        >
          {/* Quick Status Strip (Streak / Hearts / XP) */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-2.5">
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950/70 py-1.5 px-2 text-xs font-bold text-amber-300">
              <Flame className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0" />
              <span className="tabular-nums">{currentUser.streakDays ?? 0}d</span>
            </div>

            <button
              type="button"
              onClick={() => setIsLivesModalOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 py-1.5 px-2 text-xs font-bold text-rose-300 transition-colors cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 shrink-0 ${
                  currentUser.isPro
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-rose-500 text-rose-500'
                }`}
              />
              <span className="tabular-nums">
                {currentUser.isPro ? '∞ PRO' : `${currentLives}/5`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950/70 py-1.5 px-2 text-xs font-bold text-indigo-300">
              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
              <span className="tabular-nums">{currentUser.xp ?? 0}</span>
            </div>
          </div>

          {/* 1. Level Progress Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white whitespace-nowrap">
                    {isEn ? `Level ${levelInfo.level}` : `Poziom ${levelInfo.level}`}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                    {xpRemainingToNext > 0
                      ? isEn
                        ? `${xpRemainingToNext} XP left`
                        : `Jeszcze ${xpRemainingToNext} XP`
                      : isEn
                      ? 'Max tier'
                      : 'Maks. poziom'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{levelInfo.title}</p>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* 2. Today's Insight Card ("Dzisiejsza karta") */}
          <div
            data-testid="todays-insight-card"
            className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-2.5 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-bold text-white truncate">
                {dailyCard.title}
              </h2>
              <button
                type="button"
                data-testid="todays-card-toggle"
                onClick={() => setIsCardRevealed((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isCardRevealed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Hide' : 'Ukryj'}</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Reveal it' : 'Odkryj ją'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-start gap-3">
              <p className="text-xs text-slate-300 leading-relaxed flex-1">
                {isCardRevealed ? dailyCard.fact : dailyCard.teaser}
              </p>

              {/* Decorative Isometric Code Card Emblem */}
              <div
                aria-hidden="true"
                className="fsda-keep-dark flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-[10px] font-mono font-bold text-cyan-300 shadow-inner whitespace-nowrap"
              >
                {dailyCard.badge}
              </div>
            </div>

            {isCardRevealed && (
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setCardDayShift((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{isEn ? 'Next card' : 'Inna karta'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(dailyCard.targetTab)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{dailyCard.actionLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          {/* 3. PRO Upgrade Card (or Active PRO Status Card) */}
          {!currentUser.isPro ? (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                isLight
                  ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-50/70'
                  : 'border-amber-500/35 bg-gradient-to-br from-amber-950/35 via-slate-900 to-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-white">
                    {isEn ? 'Achieve more with PRO' : 'Zdobądź więcej'}
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isEn
                      ? 'Unlock unlimited hearts, ad-free learning, and official certificates.'
                      : 'Odblokuj rozszerzoną naukę bez limitu serc i bez reklam!'}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                  <Crown className="h-5 w-5" />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSubModalOpen(true)}
                className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 transition-colors shadow-lg cursor-pointer"
              >
                {isEn ? 'Upgrade to PRO' : 'Przejdź na PRO'}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <Crown className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {isEn ? 'Full Stack PRO Active' : 'Aktywny pakiet PRO'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {isEn ? 'Unlimited hearts & ad-free' : 'Nielimitowane serca i brak reklam'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('certificate')}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'Certificate' : 'Certyfikat'}
              </button>
            </div>
          )}

          {/* 4. Weekly League Card ("Liga Akademii") */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">{league.tierName}</h2>
              <button
                type="button"
                onClick={() => setActiveTab('leaderboard')}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'View' : 'Zobacz'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300">
                <Shield className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  {isEn
                    ? `Rank #${league.rankPosition} of ${league.totalParticipants}`
                    : `Miejsce #${league.rankPosition} z ${league.totalParticipants}`}
                </p>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {league.nextTierName
                    ? isEn
                      ? `Earn ${league.xpToNextTier} more XP to reach ${league.nextTierName}.`
                      : `Zdobądź jeszcze ${league.xpToNextTier} XP do: ${league.nextTierName}.`
                    : isEn
                    ? 'Highest developer league unlocked!'
                    : 'Odblokowano najwyższą ligę w Akademii!'}
                </p>
              </div>
            </div>
          </div>

          {/* 5. Daily Missions ("Codzienne misje") */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">
                {isEn ? 'Path Missions' : 'Codzienne misje'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'View' : 'Zobacz'}
              </button>
            </div>

            <div className="space-y-3">
              {missions.map((mission) => (
                <div key={mission.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-200 truncate">
                        {mission.title}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        {mission.current}/{mission.target}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          mission.completed ? 'bg-emerald-500' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${Math.max(4, mission.percent)}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold tabular-nums ${
                      mission.completed
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-cyan-300'
                    }`}
                  >
                    {mission.completed ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      `+${mission.xpReward}`
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Interactive Workshop Launcher Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                <Terminal className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-bold text-white">
                  {isEn ? 'Live Code & SQL Labs' : 'Warsztat Kodu i SQL'}
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  {isEn ? 'Practice beyond the path' : 'Ćwicz w interaktywnych laboratoriach'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className="rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Sandbox
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sql_studio')}
                className="rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                SQL
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('terminal')}
                className="rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Git CLI
              </button>
            </div>
          </div>

          {/* 7. Ad-Free CTA for Free Users */}
          {!currentUser.isPro && (
            <button
              type="button"
              onClick={() => setIsSubModalOpen(true)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/70 hover:bg-slate-800 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {isEn ? 'Remove ads' : 'Usuń reklamy'}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
