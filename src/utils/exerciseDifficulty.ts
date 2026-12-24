import { isOptionalHtmlLesson } from '../data/htmlLearningPath';
import type { ExerciseDifficulty, InteractiveExercise, Lesson } from '../types';
import type { AppLanguage } from './i18n';

export interface DifficultyBadgeMeta {
  difficulty: ExerciseDifficulty;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
}

const BEGINNER_OVERRIDE_IDS = new Set([
  'js-1',
  'js-6',
  'git-1',
  'ts-1',
]);

const ADVANCED_OVERRIDE_IDS = new Set([
  'html-15',
  'html-16',
  'html-17',
  'html-18',
  'css-5',
  'css-6',
  'js-4',
  'js-5',
  'ts-3',
  'ts-4',
  'react-2',
  'react-3',
  'node-3',
  'db-5',
  'sec-2',
  'sec-3',
  'sec-4',
  'fullstack-1',
  'fullstack-2',
  'fullstack-3',
  'devops-2',
  'devops-3',
  'next-2',
]);

/**
 * Deterministically assigns a pedagogical difficulty tier (`beginner` | `intermediate` | `advanced`)
 * to every lesson and interactive exercise across all 15 modules.
 */
export function getLessonDifficulty(
  lesson: Pick<Lesson, 'id' | 'moduleId' | 'order'> & {
    interactiveExercise?: Pick<InteractiveExercise, 'difficulty'>;
  }
): ExerciseDifficulty {
  if (lesson.interactiveExercise?.difficulty) {
    return lesson.interactiveExercise.difficulty;
  }
  if (BEGINNER_OVERRIDE_IDS.has(lesson.id)) return 'beginner';
  if (ADVANCED_OVERRIDE_IDS.has(lesson.id)) return 'advanced';

  if (lesson.moduleId === 2 && isOptionalHtmlLesson(lesson.id)) return 'intermediate';
  if (lesson.moduleId <= 2) return 'beginner';
  if (lesson.moduleId === 3) {
    return lesson.order <= 4 ? 'beginner' : 'intermediate';
  }
  if (lesson.moduleId >= 4 && lesson.moduleId <= 7) {
    return 'intermediate';
  }
  if (lesson.moduleId >= 8 && lesson.moduleId <= 14) {
    return lesson.order === 1 ? 'intermediate' : 'advanced';
  }
  return lesson.order <= 2 ? 'intermediate' : 'advanced';
}

export function getDifficultyBadgeMeta(
  difficulty: ExerciseDifficulty,
  language: AppLanguage = 'pl'
): DifficultyBadgeMeta {
  const isEn = language === 'en';
  switch (difficulty) {
    case 'beginner':
      return {
        difficulty,
        label: isEn ? 'Basic' : 'Podstawowy',
        shortLabel: isEn ? 'Basic' : 'Podstawowy',
        description: isEn
          ? 'Guided starter code, step hints, and reference template.'
          : 'Gotowy szkielet startowy, pełne podpowiedzi i podgląd wzorca.',
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        dotClass: 'bg-emerald-400',
      };
    case 'intermediate':
      return {
        difficulty,
        label: isEn ? 'Intermediate' : 'Średniozaawansowany',
        shortLabel: isEn ? 'Intermediate' : 'Średni',
        description: isEn
          ? 'Reduced starter comments and only 1 architectural hint.'
          : 'Ograniczony szkielet startowy i maksymalnie 1 wskazówka architektoniczna.',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        dotClass: 'bg-amber-400',
      };
    case 'advanced':
      return {
        difficulty,
        label: isEn ? 'Advanced' : 'Zaawansowany',
        shortLabel: isEn ? 'Advanced' : 'Zaawansowany',
        description: isEn
          ? 'Independent mode: minimal canvas, no hints, no solution peek.'
          : 'Tryb samodzielny: czyste pole robocze bez podpowiedzi i podglądu wzorca.',
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        dotClass: 'bg-rose-400',
      };
  }
}

function stripGuidanceComments(code: string, lang: 'html' | 'css' | 'js'): string {
  if (!code) return '';
  if (lang === 'html') {
    return code.replace(/<!--[\s\S]*?-->\s*/g, '').trim();
  }
  if (lang === 'css') {
    return code.replace(/\/\*[\s\S]*?\*\/\s*/g, '').trim();
  }
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Produces an adapted interactive exercise configuration for the selected challenge tier
 * (`beginner` | `intermediate` | `advanced`) without mutating the base exercise.
 */
export function buildTieredExercise(
  exercise: InteractiveExercise,
  tier: ExerciseDifficulty,
  language: AppLanguage = 'pl'
): InteractiveExercise {
  const isEn = language === 'en';
  if (exercise.examMode || tier === 'beginner') {
    return {
      ...exercise,
      difficulty: exercise.examMode ? 'advanced' : tier,
    };
  }

  if (tier === 'intermediate') {
    return {
      ...exercise,
      difficulty: 'intermediate',
      starterCode: {
        html: stripGuidanceComments(exercise.starterCode.html, 'html') || exercise.starterCode.html,
        css: stripGuidanceComments(exercise.starterCode.css, 'css'),
        js: stripGuidanceComments(exercise.starterCode.js, 'js'),
      },
      hints: exercise.hints.slice(0, 1),
    };
  }

  // Advanced independent challenge tier: keep only minimal DOM hook anchors if runtime tests target specific IDs
  const hasJsRuntimeRules = exercise.rules.some(
    (r) =>
      r.ruleType === 'js_runtime_assert' ||
      r.ruleType === 'js_console_output' ||
      r.ruleType === 'react_render_assert' ||
      r.ruleType === 'ts_typecheck_pass'
  );
  return {
    ...exercise,
    difficulty: 'advanced',
    examMode: false,
    starterCode: {
      html: hasJsRuntimeRules
        ? stripGuidanceComments(exercise.starterCode.html, 'html')
        : isEn
        ? '<!-- Write your complete HTML structure from scratch -->'
        : '<!-- Napisz kompletną strukturę HTML samodzielnie od zera -->',
      css: '',
      js: hasJsRuntimeRules
        ? isEn
          ? '// Advanced mode: implement the complete logic from scratch without starter scaffolding\n'
          : '// Tryb zaawansowany: zaimplementuj całą logikę samodzielnie bez gotowego szkieletu\n'
        : '',
    },
    hints: [],
  };
}
