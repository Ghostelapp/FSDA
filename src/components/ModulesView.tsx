import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCategoryLabel } from '../utils/i18n';
import {
  buildCurriculumMap,
  getModuleTreeBranchMeta,
  MapLessonNode,
  MapModuleZone,
} from '../utils/curriculumMap';
import { getBeginnerLessonAid } from '../utils/lessonReadability';
import { getLessonDifficulty, getDifficultyBadgeMeta } from '../utils/exerciseDifficulty';
import { getModuleExam } from '../data/moduleExams';
import { ExerciseDifficulty } from '../types';
import { GoogleAdSenseBanner } from './GoogleAdSenseBanner';
import { ModuleExamModal } from './ModuleExamModal';
import { RichInlineText } from './RichInlineText';
import { KidsRobloxModuleCard } from './KidsRobloxModuleCard';
import { JUNIOR_ROBLOX_MISSIONS } from '../data/robloxJuniorData';
import {
  Clock,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  BookOpen,
  Award,
  ArrowRight,
  Map as MapIcon,
  List,
  Compass,
  Play,
  Search,
  Flag,
  Target,
  Check,
  Terminal,
  GraduationCap,
  GitBranch,
  ChevronsUpDown,
  Gamepad2,
} from 'lucide-react';

const getLaneOffsetPx = (laneOffset: MapLessonNode['laneOffset']): number => {
  switch (laneOffset) {
    case 'right':
      return 48;
    case 'center-right':
      return 24;
    case 'left':
      return -48;
    case 'center-left':
      return -24;
    case 'center':
    default:
      return 0;
  }
};

export const ModulesView: React.FC = () => {
  const { currentUser, setActiveTab, selectedLessonId, allModules, language } = useApp();
  const isEn = language === 'en';

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [treeBranchStyle, setTreeBranchStyle] = useState<'compact' | 'winding'>('compact');
  const [singleBranchMode, setSingleBranchMode] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Wszystkie');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | ExerciseDifficulty>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedModuleId, setExpandedModuleId] = useState<number | null>(1);
  const [inspectedLessonId, setInspectedLessonId] = useState<string | null>(null);
  const [activeExamModule, setActiveExamModule] = useState<{ id: number; title: string } | null>(null);

  const categories = [
    'Wszystkie',
    'Podstawy',
    'Frontend',
    'Backend',
    'Bazy danych',
    'DevOps & Bezpieczeństwo',
    'Kariera',
    'Dzieci & Roblox',
  ];

  const showKidsModule =
    selectedCategory === 'Wszystkie' || selectedCategory === 'Dzieci & Roblox';

  const mapSummary = useMemo(
    () =>
      buildCurriculumMap({
        modules: allModules,
        completedLessonIds: currentUser.completedLessons,
        quizScores: currentUser.quizScores,
        savedCode: currentUser.savedCode,
        activeLessonId: selectedLessonId,
        searchQuery,
        categoryFilter: selectedCategory,
      }),
    [
      allModules,
      currentUser.completedLessons,
      currentUser.quizScores,
      currentUser.savedCode,
      selectedLessonId,
      searchQuery,
      selectedCategory,
    ]
  );

  // Collapsible tree state: all modules start collapsed so the user sees the entire technology tree on one screen without scrolling
  const [expandedTreeModules, setExpandedTreeModules] = useState<number[]>([]);

  const filteredZones = useMemo(() => {
    if (selectedDifficulty === 'all') return mapSummary.zones;
    return mapSummary.zones
      .map((zone) => {
        const nodes = zone.nodes.filter(
          (node) => getLessonDifficulty(node.lesson) === selectedDifficulty
        );
        return { ...zone, nodes };
      })
      .filter((zone) => zone.nodes.length > 0);
  }, [mapSummary.zones, selectedDifficulty]);

  const filteredFlatNodes = useMemo(
    () => filteredZones.flatMap((zone) => zone.nodes),
    [filteredZones]
  );

  const isSearching = searchQuery.trim().length > 0 || selectedDifficulty !== 'all';

  const isTreeBranchExpanded = (moduleId: number) => {
    if (isSearching) return true;
    return expandedTreeModules.includes(moduleId);
  };

  const toggleTreeBranch = (moduleId: number) => {
    const isCurrentlyOpen = expandedTreeModules.includes(moduleId);
    if (isCurrentlyOpen) {
      setExpandedTreeModules((prev) => prev.filter((id) => id !== moduleId));
    } else {
      if (singleBranchMode) {
        setExpandedTreeModules([moduleId]);
      } else {
        setExpandedTreeModules((prev) => [...prev, moduleId]);
      }
      const zone = filteredZones.find((z) => z.module.id === moduleId);
      if (zone && zone.nodes.length > 0) {
        const preferred =
          zone.nodes.find((n) => n.status === 'current') ||
          zone.nodes.find((n) => n.status !== 'completed') ||
          zone.nodes[0];
        if (preferred) {
          setInspectedLessonId(preferred.lesson.id);
        }
      }
    }
  };

  const expandAllBranches = () => {
    setSingleBranchMode(false);
    setExpandedTreeModules(filteredZones.map((z) => z.module.id));
  };

  const collapseAllBranches = () => {
    setExpandedTreeModules([]);
  };

  const activeNode: MapLessonNode | null = useMemo(() => {
    if (inspectedLessonId) {
      const found = filteredFlatNodes.find((n) => n.lesson.id === inspectedLessonId);
      if (found) return found;
    }
    const targetInFilter =
      mapSummary.currentTargetNode &&
      filteredFlatNodes.find((n) => n.lesson.id === mapSummary.currentTargetNode!.lesson.id);
    return targetInFilter || filteredFlatNodes[0] || null;
  }, [inspectedLessonId, filteredFlatNodes, mapSummary.currentTargetNode]);

  const activeNodeZone: MapModuleZone | null = useMemo(() => {
    if (!activeNode) return null;
    return filteredZones.find((z) => z.module.id === activeNode.moduleId) || null;
  }, [activeNode, filteredZones]);

  const activeNodeIndex = useMemo(() => {
    if (!activeNode) return -1;
    return filteredFlatNodes.findIndex((n) => n.lesson.id === activeNode.lesson.id);
  }, [activeNode, filteredFlatNodes]);

  const prevInspectNode =
    activeNodeIndex > 0 ? filteredFlatNodes[activeNodeIndex - 1] : null;
  const nextInspectNode =
    activeNodeIndex >= 0 && activeNodeIndex < filteredFlatNodes.length - 1
      ? filteredFlatNodes[activeNodeIndex + 1]
      : null;

  const activeBeginnerAid = useMemo(() => {
    if (!activeNode) return null;
    return getBeginnerLessonAid(activeNode.lesson, language);
  }, [activeNode, language]);

  const selectAndExpandZone = (moduleId: number) => {
    setExpandedTreeModules((prev) =>
      singleBranchMode
        ? [moduleId]
        : prev.includes(moduleId)
        ? prev
        : [...prev, moduleId]
    );
    const zone = filteredZones.find((z) => z.module.id === moduleId);
    if (zone && zone.nodes.length > 0) {
      const preferred =
        zone.nodes.find((n) => n.status === 'current') ||
        zone.nodes.find((n) => n.status !== 'completed') ||
        zone.nodes[0];
      if (preferred) {
        setInspectedLessonId(preferred.lesson.id);
      }
    }
    setTimeout(() => {
      const el = document.getElementById(`map-zone-${moduleId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const scrollToNode = (lessonId: string) => {
    const targetNode = filteredFlatNodes.find((n) => n.lesson.id === lessonId);
    if (targetNode) {
      setExpandedTreeModules((prev) =>
        prev.includes(targetNode.moduleId) ? prev : [...prev, targetNode.moduleId]
      );
    }
    setInspectedLessonId(lessonId);
    setTimeout(() => {
      const el = document.getElementById(`map-node-${lessonId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 40);
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8 lg:px-8 space-y-4 sm:space-y-6">
      {/* Header & Interactive View Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-400">
            <span className="font-semibold text-indigo-400 inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              <span>{isEn ? 'Interactive Learning Tree' : 'Interaktywne Drzewko Nauki'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-300">
              {mapSummary.completedLessonsCount} / {mapSummary.totalLessonsCount}{' '}
              {isEn ? 'lessons' : 'lekcji'} ({mapSummary.overallPercent}%)
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="font-mono tabular-nums text-emerald-400">
              {mapSummary.completedModulesCount} / {mapSummary.totalModulesCount}{' '}
              {isEn ? 'branches completed' : 'gałęzi ukończonych'}
            </span>
          </div>

          <h1 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
            {isEn
              ? `Interactive Skill Tree (${allModules.length} Technologies)`
              : `Drzewko Ścieżki Nauki (${allModules.length} Technologii)`}
          </h1>

          <p className="text-xs sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {isEn
              ? 'Click any technology branch (HTML5, CSS3, JavaScript, React, Node.js...) to expand its lessons without endless scrolling. Inspect any lesson in the side panel or jump straight into the code editor.'
              : 'Kliknij dowolną gałąź technologii (np. HTML5, CSS3, JavaScript, React, Node.js...), aby rozwinąć jej lekcje bez zbędnego przewijania całej strony.'}
          </p>
        </div>

        {/* View Mode Switcher & Jump to Current Station */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
          <div
            role="group"
            aria-label={isEn ? 'Curriculum display mode' : 'Tryb wyświetlania ścieżki'}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5 shrink-0" />
              <span>{isEn ? 'Interactive Tree' : 'Drzewko + Inspektor'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" />
              <span>{isEn ? 'Full Syllabus' : 'Pełny Sylabus'}</span>
            </button>
          </div>

          {mapSummary.currentTargetNode && (
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'map') {
                  scrollToNode(mapSummary.currentTargetNode!.lesson.id);
                } else {
                  setActiveTab('lesson', mapSummary.currentTargetNode!.lesson.id);
                }
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-lg shadow-emerald-950/40 whitespace-nowrap cursor-pointer"
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span>
                {isEn ? 'Current lesson' : 'Aktualna lekcja'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Search, Interactive Technology Branch Bar & Filter Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search lesson in tree (e.g. Flexbox, HTML tags, async, SQL, Docker, React)...'
                  : 'Szukaj lekcji w drzewku (np. znaczniki HTML, Flexbox, async, SQL, Docker, React)...'
              }
              aria-label={isEn ? 'Search lessons in the tree' : 'Szukaj lekcji w drzewku'}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Tree Controls: Compact vs Graphical + Auto-Collapse Toggle + Expand/Collapse All */}
          {viewMode === 'map' && (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <div className="inline-flex items-center rounded-xl bg-slate-950 border border-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setTreeBranchStyle('compact')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    treeBranchStyle === 'compact'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isEn ? 'Compact Tree' : 'Kompaktowe Drzewko'}
                </button>
                <button
                  type="button"
                  onClick={() => setTreeBranchStyle('winding')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    treeBranchStyle === 'winding'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MapIcon className="h-3 w-3 inline mr-1" />
                  {isEn ? 'Visual Map' : 'Ścieżka Graficzna'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSingleBranchMode((prev) => !prev)}
                title={
                  isEn
                    ? 'When enabled, opening a new module automatically collapses previous modules to prevent scrolling'
                    : 'Gdy włączone, otwarcie kolejnego modułu (np. CSS) automatycznie zwija poprzedni (np. HTML), eliminując przewijanie'
                }
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  singleBranchMode
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {singleBranchMode
                  ? isEn
                    ? '1 branch at a time: ON'
                    : 'Auto-zwijanie gałęzi: WŁ.'
                  : isEn
                  ? '1 branch at a time: OFF'
                  : 'Auto-zwijanie gałęzi: WYŁ.'}
              </button>

              <button
                type="button"
                onClick={() =>
                  expandedTreeModules.length >= filteredZones.length
                    ? collapseAllBranches()
                    : expandAllBranches()
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white hover:border-slate-700 whitespace-nowrap cursor-pointer"
              >
                <ChevronsUpDown className="h-3.5 w-3.5 text-indigo-400" />
                <span>
                  {expandedTreeModules.length >= filteredZones.length
                    ? isEn
                      ? 'Collapse all'
                      : 'Zwiń wszystkie'
                    : isEn
                    ? 'Expand all'
                    : 'Rozwiń wszystkie'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Fast Technology Tree Branch Jumper (Start -> HTML5 -> CSS3 -> JS -> Git -> TS -> React -> Node -> SQL...) */}
        {viewMode === 'map' && filteredZones.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap mr-1 shrink-0">
                {isEn ? 'Branches:' : 'Gałęzie:'}
              </span>
              {filteredZones.map((z) => {
                const branchMeta = getModuleTreeBranchMeta(z.module.id, language);
                const isOpen = isTreeBranchExpanded(z.module.id);
                return (
                  <button
                    key={z.module.id}
                    type="button"
                    onClick={() => selectAndExpandZone(z.module.id)}
                    title={`${z.module.id}. ${z.module.title} (${z.completedCount}/${z.totalCount})`}
                    className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap cursor-pointer border ${
                      isOpen
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-sm'
                        : z.isZoneCompleted
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                        : z.containsCurrentTarget
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80 tabular-nums">
                      {String(z.module.id).padStart(2, '0')}
                    </span>
                    <span>{branchMeta.shortTechLabel}</span>
                    <span className="font-mono text-[10px] opacity-75 tabular-nums">
                      ({z.completedCount}/{z.totalCount})
                    </span>
                  </button>
                );
              })}

              {/* Separate Module 16 Branch Button: Kids & Roblox Studio (36 lessons) */}
              <button
                type="button"
                onClick={() => selectAndExpandZone(16)}
                title={
                  isEn
                    ? `16. Kids & Roblox Studio Course (${JUNIOR_ROBLOX_MISSIONS.length} lessons)`
                    : `16. Osobny Moduł: Kurs dla Dzieci & Roblox Studio (${JUNIOR_ROBLOX_MISSIONS.length} lekcji)`
                }
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-extrabold transition-all shrink-0 whitespace-nowrap cursor-pointer border ${
                  isTreeBranchExpanded(16) || selectedCategory === 'Dzieci & Roblox'
                    ? 'bg-emerald-600 border-emerald-400 text-white shadow-sm'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span className="font-mono text-[10px] opacity-90 tabular-nums">16</span>
                <span>{isEn ? 'Kids & Roblox' : 'Dzieci & Roblox'}</span>
                <span className="font-mono text-[10px] opacity-85 tabular-nums">
                  ({JUNIOR_ROBLOX_MISSIONS.length})
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Categories & Difficulty Compact Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => {
              const isKidsCat = cat === 'Dzieci & Roblox';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    if (isKidsCat) {
                      setExpandedTreeModules((prev) => (prev.includes(16) ? prev : [...prev, 16]));
                      setExpandedModuleId(16);
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? isKidsCat
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-indigo-600 text-white'
                      : isKidsCat
                      ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/40 font-bold'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {isKidsCat && <Gamepad2 className="h-3 w-3 shrink-0" />}
                  <span>
                    {isKidsCat
                      ? isEn
                        ? `Mod 16: Kids & Roblox (${JUNIOR_ROBLOX_MISSIONS.length})`
                        : `Moduł 16: Dzieci & Roblox (${JUNIOR_ROBLOX_MISSIONS.length})`
                      : formatCategoryLabel(cat, language)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: isEn ? 'All levels' : 'Wszystkie poziomy' },
                { id: 'beginner', label: isEn ? 'Basic' : 'Podstawowy' },
                { id: 'intermediate', label: isEn ? 'Intermediate' : 'Średni' },
                { id: 'advanced', label: isEn ? 'Advanced' : 'Zaawansowany' },
              ] as { id: 'all' | ExerciseDifficulty; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`difficulty-filter-${opt.id}`}
                onClick={() => setSelectedDifficulty(opt.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedDifficulty === opt.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Google AdSense Display Unit */}
      <GoogleAdSenseBanner placement="modules" />

      {/* =====================================================================
          INTERACTIVE SKILL TREE VIEW (2-ZONE LAYOUT: COLLAPSIBLE TREE + INSPECTOR)
      ===================================================================== */}
      {viewMode === 'map' ? (
        filteredZones.length === 0 && !showKidsModule ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center space-y-3">
            <p className="text-base font-bold text-white">
              {isEn ? 'No lessons in the tree match your filter' : 'Brak lekcji w drzewku pasujących do filtra'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Wszystkie');
                setSelectedDifficulty('all');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
            >
              {isEn ? 'Reset tree filters' : 'Resetuj filtry drzewka'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT 7 COLUMNS: Interactive Collapsible Skill Tree (Modules -> Expandable Lessons) */}
            <div
              data-testid="interactive-curriculum-map"
              className="lg:col-span-7 relative space-y-2.5"
            >
              {/* Main Vertical Tree Trunk Spine connecting all Module Branches */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-6 sm:left-7 top-6 bottom-6 w-0.5 bg-gradient-to-b from-indigo-500/60 via-slate-700/70 to-emerald-500/50"
              />

              {filteredZones.map((zone) => {
                const { module, nodes, completedCount, totalCount, completionPercent, isZoneCompleted } =
                  zone;
                const branchMeta = getModuleTreeBranchMeta(module.id, language);
                const isBranchOpen = isTreeBranchExpanded(module.id);
                const moduleExam = getModuleExam(module.id, language);
                const examPassed = Boolean(
                  currentUser.claimedRewards?.includes(`module-exam-${module.id}`)
                );

                return (
                  <section
                    key={module.id}
                    id={`map-zone-${module.id}`}
                    aria-label={`${isEn ? 'Module' : 'Moduł'} ${module.id}: ${module.title}`}
                    className={`relative scroll-mt-24 rounded-2xl border transition-all overflow-hidden ${
                      isBranchOpen
                        ? 'border-indigo-500/50 bg-slate-900/90 shadow-xl'
                        : isZoneCompleted
                        ? 'border-emerald-500/30 bg-slate-900/65 hover:border-emerald-500/50'
                        : zone.containsCurrentTarget
                        ? 'border-amber-500/45 bg-slate-900/80 hover:border-amber-400'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    {/* Clickable Module Tree Branch Header (Expand / Collapse Lessons) */}
                    <button
                      type="button"
                      onClick={() => toggleTreeBranch(module.id)}
                      aria-expanded={isBranchOpen}
                      className="w-full text-left p-3 sm:p-4 flex items-center justify-between gap-3 cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Tree Trunk Node Medallion */}
                        <div
                          className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl font-mono font-extrabold text-xs sm:text-sm tabular-nums border transition-colors ${
                            isZoneCompleted
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                              : isBranchOpen
                              ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-950/50'
                              : zone.containsCurrentTarget
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                              : 'bg-slate-950 border-slate-800 text-slate-300 group-hover:border-indigo-500/40'
                          }`}
                        >
                          {isZoneCompleted ? (
                            <Check className="h-4 w-4 text-emerald-400" />
                          ) : (
                            String(module.id).padStart(2, '0')
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                            <span className={`font-extrabold ${branchMeta.accentTextClass}`}>
                              {branchMeta.shortTechLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-400">{module.displayCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-slate-300">
                              {completedCount}/{totalCount} {isEn ? 'lessons' : 'lekcji'}
                            </span>
                            <span aria-hidden="true" className="hidden sm:inline">·</span>
                            <span className="hidden sm:inline font-mono tabular-nums text-amber-300">
                              +{module.totalXp} XP
                            </span>
                            {zone.containsCurrentTarget && !isZoneCompleted && (
                              <span className="font-bold text-amber-300">
                                · {isEn ? 'Current stage' : 'Aktualny etap'}
                              </span>
                            )}
                          </div>

                          <h2 className="text-sm sm:text-base font-bold text-white truncate group-hover:text-indigo-300 transition-colors mt-0.5">
                            {module.title}
                          </h2>
                        </div>
                      </div>

                      {/* Right Progress Pill + Expand/Collapse Affordance */}
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="hidden sm:flex flex-col items-end w-24 space-y-1">
                          <span
                            className={`text-[11px] font-mono font-bold tabular-nums ${
                              isZoneCompleted ? 'text-emerald-400' : 'text-slate-300'
                            }`}
                          >
                            {completionPercent}%
                          </span>
                          <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isZoneCompleted ? 'bg-emerald-500' : 'bg-indigo-500'
                              }`}
                              style={{ width: `${Math.max(5, completionPercent)}%` }}
                            />
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            isBranchOpen
                              ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200'
                              : 'bg-slate-950 border-slate-800 text-slate-300 group-hover:text-white group-hover:border-slate-700'
                          }`}
                        >
                          <span className="hidden md:inline">
                            {isBranchOpen
                              ? isEn
                                ? 'Collapse'
                                : 'Zwiń'
                              : isEn
                              ? `Lessons (${nodes.length})`
                              : `Lekcje (${nodes.length})`}
                          </span>
                          {isBranchOpen ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </button>

                    {/* EXPANDED TREE BRANCH: Lessons inside this technology module */}
                    {isBranchOpen && (
                      <div className="border-t border-slate-800/90 bg-slate-950/75 px-3 sm:px-5 py-3.5 sm:py-4">
                        {treeBranchStyle === 'compact' ? (
                          /* =========================================================
                             COMPACT INTERACTIVE LESSON TREE (Fast, Zero-Scroll Overload)
                          ========================================================= */
                          <div className="relative pl-4 sm:pl-6 space-y-1.5">
                            {/* Vertical Sub-Branch Line for Lessons */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute left-2 sm:left-3 top-2 bottom-4 w-0.5 bg-slate-800"
                            />

                            {nodes.map((node) => {
                              const isSelected = activeNode?.lesson.id === node.lesson.id;
                              const isDone = node.status === 'completed';
                              const isCurrent = node.status === 'current';
                              const diff = getLessonDifficulty(node.lesson);
                              const diffMeta = getDifficultyBadgeMeta(diff, language);

                              return (
                                <div
                                  key={node.lesson.id}
                                  id={`map-node-${node.lesson.id}`}
                                  className="relative"
                                >
                                  {/* Horizontal Tree Connector Twig (├─) */}
                                  <div
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute -left-2 sm:-left-3 top-5 w-2.5 sm:w-3.5 h-0.5 ${
                                      isDone
                                        ? 'bg-emerald-500/60'
                                        : isSelected || isCurrent
                                        ? 'bg-indigo-400'
                                        : 'bg-slate-700'
                                    }`}
                                  />

                                  <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setInspectedLessonId(node.lesson.id)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setInspectedLessonId(node.lesson.id);
                                      }
                                    }}
                                    className={`group rounded-xl border px-3 py-2.5 transition-all cursor-pointer select-none ${
                                      isSelected
                                        ? 'border-indigo-400 bg-indigo-950/60 shadow-md ring-1 ring-indigo-500/40'
                                        : isCurrent
                                        ? 'border-amber-500/50 bg-slate-900/95 hover:border-amber-400'
                                        : isDone
                                        ? 'border-emerald-500/25 bg-slate-900/60 hover:border-emerald-500/50'
                                        : 'border-slate-800/90 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2.5">
                                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                        {/* Compact Node Status Icon / Number */}
                                        <div
                                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold tabular-nums border ${
                                            isDone
                                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                              : isCurrent
                                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                                              : isSelected
                                              ? 'bg-indigo-600 border-indigo-400 text-white'
                                              : 'bg-slate-950 border-slate-800 text-slate-400 group-hover:text-slate-200'
                                          }`}
                                        >
                                          {isDone ? (
                                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                                          ) : (
                                            <span>
                                              {module.id}.{node.indexInModule}
                                            </span>
                                          )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                            <span className="font-mono text-slate-400 tabular-nums">
                                              #{node.globalIndex}
                                            </span>
                                            <span aria-hidden="true">·</span>
                                            <span className="font-mono tabular-nums">
                                              {node.lesson.durationMinutes}m
                                            </span>
                                            <span aria-hidden="true">·</span>
                                            <span className="font-mono text-amber-300 tabular-nums">
                                              +{node.lesson.xpReward} XP
                                            </span>
                                            <span aria-hidden="true">·</span>
                                            <span className="text-[10px] font-semibold text-slate-400">
                                              {diffMeta.shortLabel}
                                            </span>
                                            {isCurrent && !isDone && (
                                              <span className="text-amber-300 font-bold">
                                                · {isEn ? 'Now' : 'Teraz'}
                                              </span>
                                            )}
                                          </div>
                                          <h3 className="text-xs sm:text-sm font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors line-clamp-1">
                                            <RichInlineText text={node.lesson.title} />
                                          </h3>
                                        </div>
                                      </div>

                                      {/* Quick Enter Lesson Button */}
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveTab('lesson', node.lesson.id);
                                        }}
                                        aria-label={`${isEn ? 'Enter lesson' : 'Wejdź do lekcji'}: ${node.lesson.title}`}
                                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                          isDone
                                            ? 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/30'
                                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                                        }`}
                                      >
                                        <Play className="h-3 w-3 fill-current shrink-0" />
                                        <span>
                                          {isDone
                                            ? isEn
                                              ? 'Replay'
                                              : 'Powtórz'
                                            : isEn
                                            ? 'Start'
                                            : 'Start'}
                                        </span>
                                      </button>
                                    </div>

                                    {/* Inline Quick Summary when selected (helpful on mobile where right inspector is below) */}
                                    {isSelected && (
                                      <div className="mt-2 pt-2 border-t border-indigo-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
                                        <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
                                          <RichInlineText text={node.lesson.summary} />
                                        </p>
                                        <span className="lg:hidden inline-flex items-center gap-1 text-[11px] font-bold text-indigo-300 shrink-0">
                                          <span>
                                            {isEn
                                              ? 'Tap Start to open editor'
                                              : 'Kliknij Start, aby otworzyć lekcję'}
                                          </span>
                                          <ChevronRight className="h-3.5 w-3.5" />
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          /* =========================================================
                             GRAPHICAL WINDING S-CURVE PATH (Inside Expanded Branch)
                          ========================================================= */
                          <div className="relative flex flex-col py-2">
                            {nodes.map((node, nodeIdx) => {
                              const isSelected = activeNode?.lesson.id === node.lesson.id;
                              const isDone = node.status === 'completed';
                              const isCurrent = node.status === 'current';
                              const nextNodeInZone =
                                nodeIdx < nodes.length - 1 ? nodes[nodeIdx + 1] : null;

                              const shiftClass =
                                node.laneOffset === 'right'
                                  ? 'sm:translate-x-10'
                                  : node.laneOffset === 'center-right'
                                  ? 'sm:translate-x-5'
                                  : node.laneOffset === 'left'
                                  ? 'sm:-translate-x-10'
                                  : node.laneOffset === 'center-left'
                                  ? 'sm:-translate-x-5'
                                  : 'sm:translate-x-0';

                              return (
                                <div
                                  key={node.lesson.id}
                                  id={`map-node-${node.lesson.id}`}
                                  className="relative flex flex-col items-center"
                                >
                                  <div
                                    className={`w-full max-w-md transition-transform duration-200 ${shiftClass}`}
                                  >
                                    <div
                                      role="button"
                                      tabIndex={0}
                                      onClick={() => setInspectedLessonId(node.lesson.id)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          setInspectedLessonId(node.lesson.id);
                                        }
                                      }}
                                      aria-label={`${isEn ? 'Station' : 'Stacja'} ${node.globalIndex}: ${node.lesson.title}`}
                                      aria-current={isSelected ? 'step' : undefined}
                                      className={`group relative rounded-2xl border p-3 sm:p-3.5 transition-all cursor-pointer select-none ${
                                        isSelected
                                          ? 'border-indigo-400 bg-indigo-950/60 shadow-lg ring-2 ring-indigo-500/40'
                                          : isCurrent
                                          ? 'border-amber-500/60 bg-slate-900/95 hover:border-amber-400'
                                          : isDone
                                          ? 'border-emerald-500/35 bg-slate-900/80 hover:border-emerald-500/60'
                                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-2.5 min-w-0">
                                          <div
                                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold tabular-nums border ${
                                              isDone
                                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                                : isCurrent
                                                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                                                : isSelected
                                                ? 'bg-indigo-600 border-indigo-400 text-white'
                                                : 'bg-slate-950 border-slate-800 text-slate-300'
                                            }`}
                                          >
                                            {isDone ? (
                                              <Check className="h-4 w-4 text-emerald-400" />
                                            ) : node.isMilestoneNode ? (
                                              <Flag className="h-4 w-4 text-amber-400" />
                                            ) : (
                                              <span>
                                                {module.id}.{node.indexInModule}
                                              </span>
                                            )}
                                          </div>

                                          <div className="space-y-0.5 min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                                              <span className="font-mono font-semibold text-slate-300 tabular-nums">
                                                #{node.globalIndex}
                                              </span>
                                              <span aria-hidden="true">·</span>
                                              <span className="font-mono tabular-nums">
                                                {node.lesson.durationMinutes} min
                                              </span>
                                              <span aria-hidden="true">·</span>
                                              <span className="font-mono font-semibold text-amber-300 tabular-nums">
                                                +{node.lesson.xpReward} XP
                                              </span>
                                            </div>

                                            <h3 className="text-xs sm:text-sm font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors">
                                              <RichInlineText text={node.lesson.title} />
                                            </h3>
                                          </div>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveTab('lesson', node.lesson.id);
                                          }}
                                          className={`shrink-0 self-center inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                            isDone
                                              ? 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/30'
                                              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                                          }`}
                                        >
                                          <Play className="h-3 w-3 fill-current shrink-0" />
                                          <span>{isDone ? (isEn ? 'Replay' : 'Powtórz') : 'Start'}</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {nextNodeInZone && (() => {
                                    const startX = 224 + getLaneOffsetPx(node.laneOffset);
                                    const endX = 224 + getLaneOffsetPx(nextNodeInZone.laneOffset);
                                    const isNextActive = isCurrent || nextNodeInZone.status === 'current';
                                    const strokeColor = isDone
                                      ? '#10b981'
                                      : isNextActive
                                      ? '#6366f1'
                                      : '#334155';
                                    const pathD = `M ${startX} 0 C ${startX} 14, ${endX} 14, ${endX} 28`;

                                    return (
                                      <div
                                        aria-hidden="true"
                                        className="w-full flex items-center justify-center pointer-events-none select-none"
                                      >
                                        <svg
                                          viewBox="0 0 448 28"
                                          className="hidden sm:block w-full max-w-md h-7 overflow-visible"
                                        >
                                          <path
                                            d={pathD}
                                            fill="none"
                                            stroke={strokeColor}
                                            strokeWidth={2}
                                            strokeDasharray={isDone ? undefined : '4 4'}
                                            strokeLinecap="round"
                                          />
                                        </svg>
                                        <div className="sm:hidden h-4 border-l-2 border-dashed border-slate-700" />
                                      </div>
                                    );
                                  })()}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Independent Module Final Exam Node at the end of the branch */}
                        {moduleExam && (
                          <div className="mt-3 rounded-xl border border-rose-500/30 bg-gradient-to-r from-rose-950/35 via-slate-900/90 to-indigo-950/35 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                  examPassed
                                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                                }`}
                              >
                                {examPassed ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <GraduationCap className="h-4 w-4" />
                                )}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                  <span className="font-bold uppercase tracking-wider text-rose-300">
                                    {isEn ? 'Branch Final Exam' : 'Egzamin końcowy gałęzi'}
                                  </span>
                                  <span className="font-mono font-bold text-amber-300">
                                    +{moduleExam.xpReward} XP
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-white">
                                  {moduleExam.title}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              data-testid={`open-module-exam-${module.id}`}
                              onClick={() =>
                                setActiveExamModule({ id: module.id, title: module.title })
                              }
                              className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                examPassed
                                  ? 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40'
                                  : 'bg-rose-600 hover:bg-rose-500 text-white'
                              }`}
                            >
                              <GraduationCap className="h-3.5 w-3.5" />
                              <span>
                                {examPassed
                                  ? isEn
                                    ? 'Retake exam'
                                    : 'Powtórz egzamin'
                                  : isEn
                                  ? 'Start exam'
                                  : 'Rozpocznij egzamin'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}

              {/* SEPARATE MODULE 16: Kids Game Coding & Roblox Studio (Ages 7–16, 36 Lessons) */}
              {showKidsModule && (
                <KidsRobloxModuleCard
                  isExpanded={isTreeBranchExpanded(16) || selectedCategory === 'Dzieci & Roblox'}
                  onToggleExpand={() => toggleTreeBranch(16)}
                  searchQuery={searchQuery}
                />
              )}
            </div>

            {/* RIGHT 5 COLUMNS: Sticky Interactive Station Inspector Deck */}
            <aside
              data-testid="map-station-inspector"
              aria-label={isEn ? 'Selected map station inspector' : 'Inspektor wybranej stacji na mapie'}
              className="lg:col-span-5 lg:sticky lg:top-20 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl space-y-5"
            >
              {activeNode ? (
                <>
                  {/* Station Navigation Header (Prev / Next Node on Map) */}
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-800">
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                      <Compass className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>
                        {isEn ? 'Station' : 'Stacja'} #{activeNode.globalIndex} / {filteredFlatNodes.length}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isEn ? 'Zone' : 'Strefa'} {activeNode.moduleId}.{activeNode.indexInModule}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!prevInspectNode}
                        onClick={() => prevInspectNode && scrollToNode(prevInspectNode.lesson.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        ← {isEn ? 'Prev' : 'Poprzednia'}
                      </button>
                      <button
                        type="button"
                        disabled={!nextInspectNode}
                        onClick={() => nextInspectNode && scrollToNode(nextInspectNode.lesson.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        {isEn ? 'Next' : 'Następna'} →
                      </button>
                    </div>
                  </div>

                  {/* Active Station Title & Status */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-indigo-400">
                        {activeNode.moduleCategory}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {activeNode.lesson.durationMinutes} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-amber-300 tabular-nums">
                        +{activeNode.lesson.xpReward} XP
                      </span>
                      {activeNode.quizScore !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                            Quiz: {activeNode.quizScore}%
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-xl font-extrabold text-white tracking-tight leading-snug">
                      <RichInlineText text={activeNode.lesson.title} />
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <RichInlineText text={activeNode.lesson.summary} />
                    </p>
                  </div>

                  {/* Real-world Analogy Preview */}
                  {activeBeginnerAid && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {isEn ? '30-Second Analogy' : 'Analogia w 30 sekund'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-white">
                        <RichInlineText text={activeBeginnerAid.analogyTitle} />
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                        <RichInlineText text={activeBeginnerAid.analogyText} />
                      </p>
                    </div>
                  )}

                  {/* Station Learning Goals */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {isEn ? 'What you will master at this station:' : 'Co opanujesz na tej stacji:'}
                    </h3>
                    <ul className="space-y-2">
                      {activeNode.lesson.objectives.slice(0, 3).map((obj, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span><RichInlineText text={obj} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Hands-on Workshop Task Preview */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Terminal className="h-4 w-4 text-indigo-400 shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-white truncate">
                          <RichInlineText text={activeNode.lesson.interactiveExercise.title} />
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {isEn
                            ? `Code editor + ${activeNode.lesson.quiz.length} quiz questions`
                            : `Warsztat kodu + quiz (${activeNode.lesson.quiz.length} pyt.)`}
                        </p>
                      </div>
                    </div>
                    {activeNode.hasSavedCode && (
                      <span className="text-[11px] font-mono text-emerald-400 shrink-0">
                        {isEn ? 'Saved draft' : 'Zapisany kod'}
                      </span>
                    )}
                  </div>

                  {/* Primary Action CTA: Enter Station */}
                  <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('lesson', activeNode.lesson.id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold transition-colors shadow-lg shadow-indigo-950/60 cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>
                        {activeNode.status === 'completed'
                          ? isEn
                            ? 'Open & review station'
                            : 'Otwórz i powtórz stację'
                          : isEn
                          ? 'Enter lesson station'
                          : 'Wejdź na stację lekcji'}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  </div>

                  {/* Mini Zone Nodes Strip inside Inspector for instant hopping */}
                  {activeNodeZone && (
                    <div className="pt-3 border-t border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          {isEn
                            ? `All stations in Zone ${activeNodeZone.module.id}:`
                            : `Wszystkie stacje w Strefie ${activeNodeZone.module.id}:`}
                        </span>
                        <span className="font-mono tabular-nums">
                          {activeNodeZone.completedCount}/{activeNodeZone.totalCount}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeNodeZone.nodes.map((n) => {
                          const active = n.lesson.id === activeNode.lesson.id;
                          const done = n.status === 'completed';
                          return (
                            <button
                              key={n.lesson.id}
                              type="button"
                              onClick={() => scrollToNode(n.lesson.id)}
                              title={n.lesson.title}
                              className={`h-8 px-2.5 rounded-lg font-mono text-xs font-bold transition-all tabular-nums cursor-pointer ${
                                active
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : done
                                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {n.moduleId}.{n.indexInModule}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </aside>
          </div>
        )
      ) : (
        /* =====================================================================
           CLASSIC ACCORDION SYLLABUS VIEW (Secondary Mode)
        ===================================================================== */
        <div className="space-y-6">
          {filteredZones.map(({ module, nodes, completedCount, totalCount }) => {
            const isExpanded = expandedModuleId === module.id;
            const isModuleActive = totalCount > 0;
            const moduleExam = getModuleExam(module.id, language);
            const examPassed = Boolean(
              currentUser.claimedRewards?.includes(`module-exam-${module.id}`)
            );

            return (
              <div
                key={module.id}
                className={`rounded-3xl border transition-all ${
                  isModuleActive
                    ? 'border-slate-800 bg-slate-900/70 shadow-lg'
                    : 'border-slate-800/60 bg-slate-950/40 opacity-90'
                }`}
              >
                <div
                  className="p-6 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  onClick={() => setExpandedModuleId(isExpanded ? null : module.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-extrabold text-lg">
                      {module.id}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-semibold text-slate-300">
                          {module.displayCategory}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-indigo-400 font-semibold flex items-center gap-1">
                          <Award className="h-3.5 w-3.5" />
                          {isEn ? 'Badge:' : 'Odznaka:'} {module.badgeName}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white">{module.title}</h3>
                      <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                        <RichInlineText text={module.description} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 border-slate-800 pt-3 lg:pt-0">
                    <div className="flex items-center gap-4 text-xs font-mono text-slate-400 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {module.durationHours}h
                      </span>
                      <span className="flex items-center gap-1 text-indigo-300 font-semibold">
                        <Sparkles className="h-3.5 w-3.5" />+{module.totalXp} XP
                      </span>
                      {totalCount > 0 && (
                        <span className="text-emerald-400 font-semibold">
                          {completedCount} / {totalCount} {isEn ? 'lessons' : 'lekcji'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={
                        isExpanded
                          ? isEn
                            ? 'Collapse module'
                            : 'Zwiń moduł'
                          : isEn
                          ? 'Expand module'
                          : 'Rozwiń moduł'
                      }
                      className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/60 p-6 space-y-4">
                    {nodes.map(({ lesson }) => {
                      const isDone = currentUser.completedLessons.includes(lesson.id);
                      const diffMeta = getDifficultyBadgeMeta(getLessonDifficulty(lesson), language);
                      return (
                        <div
                          key={lesson.id}
                          onClick={() => setActiveTab('lesson', lesson.id)}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-800 bg-slate-900/80 hover:bg-slate-800/90 hover:border-indigo-500/40 transition-all cursor-pointer group"
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                                isDone
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {lesson.order}
                            </div>
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h5 className="text-sm sm:text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                                  {isEn ? 'Lesson' : 'Lekcja'} {lesson.order}:{' '}
                                  <RichInlineText text={lesson.title} />
                                </h5>
                                <span
                                  className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold border ${diffMeta.badgeClass}`}
                                >
                                  {diffMeta.label}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                                <RichInlineText text={lesson.summary} />
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="self-end sm:self-center shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/30 text-indigo-200 group-hover:bg-indigo-600 group-hover:text-white text-xs font-semibold transition-all"
                          >
                            <span>
                              {isDone
                                ? isEn
                                  ? 'Review lesson'
                                  : 'Powtórz lekcję'
                                : isEn
                                ? 'Open lesson'
                                : 'Otwórz lekcję'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    {/* Independent Final Exam Row in Classic Syllabus */}
                    {moduleExam && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-rose-500/35 bg-rose-950/20">
                        <div className="flex items-start gap-3">
                          <GraduationCap className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <p className="text-sm font-bold text-white">
                              {moduleExam.title}{' '}
                              <span className="text-xs font-mono text-amber-300">
                                (+{moduleExam.xpReward} XP)
                              </span>
                            </p>
                            <p className="text-xs text-slate-300">{moduleExam.instructions}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveExamModule({ id: module.id, title: module.title })
                          }
                          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <GraduationCap className="h-3.5 w-3.5" />
                          <span>
                            {examPassed
                              ? isEn
                                ? 'Passed — Retake'
                                : 'Zaliczony — Powtórz'
                              : isEn
                              ? 'Start Module Exam'
                              : 'Rozpocznij Egzamin'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* SEPARATE MODULE 16 IN FULL SYLLABUS MODE */}
          {showKidsModule && (
            <KidsRobloxModuleCard
              isExpanded={expandedModuleId === 16 || selectedCategory === 'Dzieci & Roblox'}
              onToggleExpand={() =>
                setExpandedModuleId((prev) => (prev === 16 ? null : 16))
              }
              searchQuery={searchQuery}
            />
          )}
        </div>
      )}

      {activeExamModule && (
        <ModuleExamModal
          moduleId={activeExamModule.id}
          moduleTitle={activeExamModule.title}
          onClose={() => setActiveExamModule(null)}
        />
      )}
    </div>
  );
};
