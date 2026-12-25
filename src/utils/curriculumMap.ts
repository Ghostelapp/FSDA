import { FIRST_CSS_LESSON, LAST_HTML_BASIC, isOptionalHtmlLesson } from '../data/htmlLearningPath';
import { getFullStackStudyLessons } from '../data/fullStackStudyPath';
import { Lesson, Module } from '../types';

export type MapNodeStatus = 'completed' | 'current' | 'available' | 'locked';

export type NodeLaneOffset = 'left' | 'center-left' | 'center' | 'center-right' | 'right';

export interface MapLessonNode {
  lesson: Lesson;
  moduleId: number;
  moduleTitle: string;
  moduleCategory: string;
  globalIndex: number;
  indexInModule: number;
  totalInModule: number;
  status: MapNodeStatus;
  quizScore: number | null;
  hasSavedCode: boolean;
  laneOffset: NodeLaneOffset;
  offsetPx: number;
  isMilestoneNode: boolean;
}

export interface MapModuleZone {
  module: Module;
  nodes: MapLessonNode[];
  completedCount: number;
  totalCount: number;
  completionPercent: number;
  earnedXp: number;
  totalXp: number;
  isZoneCompleted: boolean;
  containsCurrentTarget: boolean;
  currentTargetLessonId: string | null;
}

export interface CurriculumMapSummary {
  zones: MapModuleZone[];
  flatNodes: MapLessonNode[];
  currentTargetNode: MapLessonNode | null;
  completedLessonsCount: number;
  totalLessonsCount: number;
  overallPercent: number;
  completedModulesCount: number;
  totalModulesCount: number;
}

const WINDING_PATTERN: { lane: NodeLaneOffset; px: number }[] = [
  { lane: 'center', px: 0 },
  { lane: 'center-right', px: 56 },
  { lane: 'right', px: 96 },
  { lane: 'center-right', px: 48 },
  { lane: 'center', px: 0 },
  { lane: 'center-left', px: -56 },
  { lane: 'left', px: -96 },
  { lane: 'center-left', px: -48 },
];

export function computeNodeLaneOffset(indexInModule: number): {
  laneOffset: NodeLaneOffset;
  offsetPx: number;
} {
  const safeIdx = Math.max(0, indexInModule);
  const entry = WINDING_PATTERN[safeIdx % WINDING_PATTERN.length];
  return {
    laneOffset: entry.lane,
    offsetPx: entry.px,
  };
}

export interface BuildCurriculumMapOptions {
  modules: Module[];
  completedLessonIds: string[];
  quizScores?: Record<string, number>;
  savedCode?: Record<string, { html: string; css: string; js: string }>;
  activeLessonId?: string | null;
  searchQuery?: string;
  categoryFilter?: string;
  guided?: boolean;
}

export function buildCurriculumMap(options: BuildCurriculumMapOptions): CurriculumMapSummary {
  const {
    modules,
    completedLessonIds,
    quizScores = {},
    savedCode = {},
    activeLessonId = null,
    searchQuery = '',
    categoryFilter = 'Wszystkie',
    guided = false,
  } = options;

  const completedSet = new Set(completedLessonIds);
  const cleanQuery = searchQuery.trim().toLowerCase();

  const unfinished = modules.flatMap(mod => mod.lessons).filter(lesson => !completedSet.has(lesson.id));
  const firstUncompletedLessonId =
    (guided ? getFullStackStudyLessons(unfinished)[0]?.id : undefined)
    ?? unfinished.find(lesson => !isOptionalHtmlLesson(lesson.id))?.id ?? unfinished[0]?.id ?? null;

  const activeIsUncompleted =
    Boolean(activeLessonId) &&
    !completedSet.has(activeLessonId as string) &&
    modules.some((mod) => mod.lessons.some((lesson) => lesson.id === activeLessonId));

  const targetLessonId = activeIsUncompleted ? activeLessonId : firstUncompletedLessonId;

  const zones: MapModuleZone[] = [];
  const flatNodes: MapLessonNode[] = [];
  let globalIdx = 0;
  let currentTargetNode: MapLessonNode | null = null;
  let totalAllLessons = 0;
  let totalCompletedLessons = 0;
  let completedModulesCount = 0;

  for (const mod of modules) {
    const modCompletedCount = mod.lessons.filter((l) => completedSet.has(l.id)).length;
    const modTotalCount = mod.lessons.length;
    totalAllLessons += modTotalCount;
    totalCompletedLessons += modCompletedCount;
    if (modTotalCount > 0 && modCompletedCount === modTotalCount) {
      completedModulesCount += 1;
    }

    const matchesCategory =
      !categoryFilter ||
      categoryFilter === 'Wszystkie' ||
      mod.category === categoryFilter;

    if (!matchesCategory) {
      continue;
    }

    const modTextMatches =
      !cleanQuery ||
      mod.title.toLowerCase().includes(cleanQuery) ||
      mod.description.toLowerCase().includes(cleanQuery);

    const filteredLessons = mod.lessons.filter((lesson) => {
      if (!cleanQuery || modTextMatches) return true;
      return (
        lesson.title.toLowerCase().includes(cleanQuery) ||
        lesson.summary.toLowerCase().includes(cleanQuery) ||
        lesson.id.toLowerCase().includes(cleanQuery)
      );
    });

    if (cleanQuery && filteredLessons.length === 0) {
      continue;
    }

    const nodes: MapLessonNode[] = [];
    let earnedXp = 0;

    filteredLessons.forEach((lesson, idx) => {
      globalIdx += 1;
      const isDone = completedSet.has(lesson.id);
      const isCurrent = lesson.id === targetLessonId;
      if (isDone) {
        earnedXp += lesson.xpReward;
      }

      const status: MapNodeStatus = isDone
        ? 'completed'
        : isCurrent
        ? 'current'
        : 'available';

      const { laneOffset, offsetPx } = computeNodeLaneOffset(idx);
      const rawScore = quizScores[lesson.id];
      const quizScore = typeof rawScore === 'number' ? rawScore : null;
      const exId = lesson.interactiveExercise?.id;
      const hasSavedCode = Boolean(exId && savedCode[exId]);

      const node: MapLessonNode = {
        lesson,
        moduleId: mod.id,
        moduleTitle: mod.title,
        moduleCategory: mod.displayCategory || mod.category,
        globalIndex: globalIdx,
        indexInModule: idx + 1,
        totalInModule: mod.lessons.length,
        status,
        quizScore,
        hasSavedCode,
        laneOffset,
        offsetPx,
        isMilestoneNode: idx === filteredLessons.length - 1,
      };

      if (isCurrent || (!currentTargetNode && !isDone)) {
        if (isCurrent) {
          currentTargetNode = node;
        }
      }

      nodes.push(node);
      flatNodes.push(node);
    });

    if (!currentTargetNode && nodes.length > 0) {
      currentTargetNode = nodes.find((n) => n.status !== 'completed') || nodes[0];
    }

    const completionPercent =
      modTotalCount > 0 ? Math.round((modCompletedCount / modTotalCount) * 100) : 0;

    zones.push({
      module: mod,
      nodes,
      completedCount: modCompletedCount,
      totalCount: modTotalCount,
      completionPercent,
      earnedXp,
      totalXp: mod.totalXp,
      isZoneCompleted: modTotalCount > 0 && modCompletedCount === modTotalCount,
      containsCurrentTarget: nodes.some((n) => n.lesson.id === targetLessonId),
      currentTargetLessonId: targetLessonId,
    });
  }

  const overallPercent =
    totalAllLessons > 0 ? Math.round((totalCompletedLessons / totalAllLessons) * 100) : 0;

  return {
    zones,
    flatNodes,
    currentTargetNode,
    completedLessonsCount: totalCompletedLessons,
    totalLessonsCount: totalAllLessons,
    overallPercent,
    completedModulesCount,
    totalModulesCount: modules.length,
  };
}

export interface LessonTransitionContext {
  currentNode: MapLessonNode | null;
  prevNode: MapLessonNode | null;
  nextNode: MapLessonNode | null;
  moduleZone: MapModuleZone | null;
  nextUncompletedNode: MapLessonNode | null;
  routePosition: number;
  routeLength: number;
  onStudyPath: boolean;
  isCrossingModuleBoundaryOnNext: boolean;
  isCrossingModuleBoundaryOnPrev: boolean;
}

export function getLessonTransitionContext(
  mapSummary: CurriculumMapSummary,
  currentLessonId: string,
  guided = false
): LessonTransitionContext {
  const { flatNodes, zones } = mapSummary;
  const nodesById = new Map(flatNodes.map(node => [node.lesson.id, node]));
  const studyNodes = guided
    ? getFullStackStudyLessons(flatNodes.map(node => node.lesson)).map(lesson => nodesById.get(lesson.id)!)
    : [];
  const onStudyPath = studyNodes.some(node => node.lesson.id === currentLessonId);
  const route = onStudyPath ? studyNodes : flatNodes;
  const idx = route.findIndex((node) => node.lesson.id === currentLessonId);
  const currentNode = route[idx] ?? null;
  const previous = route[idx - 1] ?? null;
  const next = idx >= 0 ? route[idx + 1] ?? null : null;
  const prevNode = !onStudyPath && currentLessonId === FIRST_CSS_LESSON
    ? flatNodes.find(node => node.lesson.id === LAST_HTML_BASIC) ?? previous
    : previous;
  const nextNode = !onStudyPath && currentLessonId === LAST_HTML_BASIC
    ? flatNodes.find(node => node.lesson.id === FIRST_CSS_LESSON) ?? next
    : next;
  const moduleZone = currentNode
    ? zones.find((z) => z.module.id === currentNode.moduleId) || null
    : null;

  const unfinished = [...route.slice(idx + 1), ...route.slice(0, idx + 1)]
    .filter(node => node.status !== 'completed');
  const nextUncompletedNode = (onStudyPath || isOptionalHtmlLesson(currentLessonId) ? undefined
    : unfinished.find(node => !isOptionalHtmlLesson(node.lesson.id)))
    ?? unfinished[0] ?? null;

  return {
    currentNode,
    prevNode,
    nextNode,
    moduleZone,
    nextUncompletedNode,
    routePosition: idx + 1,
    routeLength: route.length,
    onStudyPath,
    isCrossingModuleBoundaryOnNext: Boolean(
      currentNode && nextNode && currentNode.moduleId !== nextNode.moduleId
    ),
    isCrossingModuleBoundaryOnPrev: Boolean(
      currentNode && prevNode && currentNode.moduleId !== prevNode.moduleId
    ),
  };
}

export interface ModuleTreeBranchMeta {
  shortTechLabel: string;
  badgeCode: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}

const MODULE_TECH_LABELS_PL: Record<number, { short: string; code: string }> = {
  1: { short: 'Start od zera', code: 'START' },
  2: { short: 'HTML5', code: 'HTML' },
  3: { short: 'CSS3 & RWD', code: 'CSS' },
  4: { short: 'JavaScript', code: 'JS' },
  5: { short: 'Git & GitHub', code: 'GIT' },
  6: { short: 'TypeScript', code: 'TS' },
  7: { short: 'React.js', code: 'REACT' },
  8: { short: 'Node.js & API', code: 'NODE' },
  9: { short: 'Bazy SQL', code: 'SQL' },
  10: { short: 'Bezpieczeństwo', code: 'SEC' },
  11: { short: 'Full Stack', code: 'STACK' },
  12: { short: 'Testowanie', code: 'TEST' },
  13: { short: 'DevOps & Docker', code: 'OPS' },
  14: { short: 'Next.js & SSR', code: 'NEXT' },
  15: { short: 'Kariera & CV', code: 'PRO' },
};

const MODULE_TECH_LABELS_EN: Record<number, { short: string; code: string }> = {
  1: { short: 'Start from Zero', code: 'START' },
  2: { short: 'HTML5', code: 'HTML' },
  3: { short: 'CSS3 & RWD', code: 'CSS' },
  4: { short: 'JavaScript', code: 'JS' },
  5: { short: 'Git & GitHub', code: 'GIT' },
  6: { short: 'TypeScript', code: 'TS' },
  7: { short: 'React.js', code: 'REACT' },
  8: { short: 'Node.js & API', code: 'NODE' },
  9: { short: 'SQL Databases', code: 'SQL' },
  10: { short: 'Web Security', code: 'SEC' },
  11: { short: 'Full Stack', code: 'STACK' },
  12: { short: 'Testing & QA', code: 'TEST' },
  13: { short: 'DevOps & Docker', code: 'OPS' },
  14: { short: 'Next.js & SSR', code: 'NEXT' },
  15: { short: 'Career & Prep', code: 'PRO' },
};

const MODULE_ACCENT_STYLES: {
  text: string;
  border: string;
  bg: string;
}[] = [
  { text: 'text-emerald-300', border: 'border-emerald-500/35', bg: 'bg-emerald-500/12' },
  { text: 'text-amber-300', border: 'border-amber-500/35', bg: 'bg-amber-500/12' },
  { text: 'text-sky-300', border: 'border-sky-500/35', bg: 'bg-sky-500/12' },
  { text: 'text-yellow-300', border: 'border-yellow-500/35', bg: 'bg-yellow-500/12' },
  { text: 'text-rose-300', border: 'border-rose-500/35', bg: 'bg-rose-500/12' },
  { text: 'text-blue-300', border: 'border-blue-500/35', bg: 'bg-blue-500/12' },
  { text: 'text-cyan-300', border: 'border-cyan-500/35', bg: 'bg-cyan-500/12' },
  { text: 'text-emerald-300', border: 'border-emerald-500/35', bg: 'bg-emerald-500/12' },
  { text: 'text-indigo-300', border: 'border-indigo-500/35', bg: 'bg-indigo-500/12' },
];

export function getModuleTreeBranchMeta(
  moduleId: number,
  language: 'pl' | 'en' = 'pl'
): ModuleTreeBranchMeta {
  const dict = language === 'en' ? MODULE_TECH_LABELS_EN : MODULE_TECH_LABELS_PL;
  const entry = dict[moduleId] || {
    short: language === 'en' ? `Module ${moduleId}` : `Moduł ${moduleId}`,
    code: `M${moduleId}`,
  };
  const style = MODULE_ACCENT_STYLES[(Math.max(1, moduleId) - 1) % MODULE_ACCENT_STYLES.length];
  return {
    shortTechLabel: entry.short,
    badgeCode: entry.code,
    accentTextClass: style.text,
    accentBorderClass: style.border,
    accentBgClass: style.bg,
  };
}

