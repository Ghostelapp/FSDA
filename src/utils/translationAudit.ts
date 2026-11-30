import { Lesson, Module, Project } from '../types';
import { localizeModule, localizeProject } from '../locales/curriculumEn';
import { MODULE_EXAMS, getModuleExam } from '../data/moduleExams';

export interface TranslationAuditIssue {
  scope: 'module' | 'lesson' | 'exam' | 'project';
  id: string;
  field: string;
  severity: 'error' | 'warning';
  reason: string;
  sample?: string;
}

export interface TranslationAuditReport {
  checkedModules: number;
  checkedLessons: number;
  checkedExams: number;
  checkedProjects: number;
  issues: TranslationAuditIssue[];
  errorCount: number;
  warningCount: number;
  passed: boolean;
}

const POLISH_DIACRITICS_RE = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;

const POLISH_PROSE_WORDS_RE =
  /\b(lekcja|moduł|zadanie|ćwiczenie|podpowiedź|rozwiązanie|przeglądarka|przeglądarki|zmienna|zmiennej|funkcja|funkcji|tablica|tablicy|obiektu|właściwość|właściwości|elementu|elementy|użytkownika|użytkownik|hasło|hasła|błąd|błędy|błędu|kodzie|kodu|pamięci|zamiast|ponieważ|dlatego|następnie|przykładowy|przykład|wartość|wartości|warunek|pętla|klasa|klasy|atrybut|atrybuty|znacznik|znaczniki|pliku|pliki|katalogu|folderu|zapytanie|zapytania|tabeli|tabele|relacja|relacje|bazy|danych|serwera|klienta|odpowiedź|żądanie|przycisk|formularz|formularza|nagłówek|akapit|lista|obrazek|obrazka|stylów|układ|siatka|wiersz|kolumna|krok|kroku|sprawdź|dodaj|utwórz|napisz|zwróć|wyświetl|uruchom|zapisz|otwórz|zamknij)\b/i;

function stripFencedCodeAndInlineCode(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ');
}

export function detectPolishLeakage(text: string | undefined | null): string | null {
  if (!text) return null;
  const prose = stripFencedCodeAndInlineCode(text);
  const diacriticMatch = prose.match(POLISH_DIACRITICS_RE);
  if (diacriticMatch) {
    return `Polish diacritic "${diacriticMatch[0]}" detected`;
  }
  const wordMatch = prose.match(POLISH_PROSE_WORDS_RE);
  if (wordMatch) {
    return `Polish word "${wordMatch[0]}" detected`;
  }
  return null;
}

function checkTextField(
  issues: TranslationAuditIssue[],
  scope: TranslationAuditIssue['scope'],
  id: string,
  field: string,
  enValue: string | undefined,
  plValue?: string
): void {
  if (!enValue || !enValue.trim()) {
    issues.push({
      scope,
      id,
      field,
      severity: 'error',
      reason: 'Missing English translation (empty string)',
    });
    return;
  }

  const leak = detectPolishLeakage(enValue);
  if (leak) {
    issues.push({
      scope,
      id,
      field,
      severity: 'error',
      reason: leak,
      sample: enValue.slice(0, 120),
    });
    return;
  }

  // Flag untranslated identical long prose (>45 chars without code blocks)
  if (plValue && plValue.trim() === enValue.trim()) {
    const prose = stripFencedCodeAndInlineCode(enValue).trim();
    if (prose.length > 45 && /[a-zA-Z]{4,}/.test(prose) && POLISH_PROSE_WORDS_RE.test(prose)) {
      issues.push({
        scope,
        id,
        field,
        severity: 'error',
        reason: 'Untranslated string identical to Polish source',
        sample: enValue.slice(0, 120),
      });
    }
  }
}

function auditLessonParity(
  issues: TranslationAuditIssue[],
  plLesson: Lesson,
  enLesson: Lesson
): void {
  const id = plLesson.id;

  checkTextField(issues, 'lesson', id, 'title', enLesson.title, plLesson.title);
  checkTextField(issues, 'lesson', id, 'summary', enLesson.summary, plLesson.summary);
  checkTextField(issues, 'lesson', id, 'moduleTitle', enLesson.moduleTitle, plLesson.moduleTitle);
  checkTextField(issues, 'lesson', id, 'theoryMarkdown', enLesson.theoryMarkdown, plLesson.theoryMarkdown);

  // Prerequisites
  enLesson.prerequisites.forEach((p, idx) =>
    checkTextField(issues, 'lesson', id, `prerequisites[${idx}]`, p, plLesson.prerequisites[idx])
  );

  // Objectives parity
  if (enLesson.objectives.length !== plLesson.objectives.length) {
    issues.push({
      scope: 'lesson',
      id,
      field: 'objectives.length',
      severity: 'error',
      reason: `Expected ${plLesson.objectives.length} objectives, got ${enLesson.objectives.length}`,
    });
  }
  enLesson.objectives.forEach((obj, idx) =>
    checkTextField(issues, 'lesson', id, `objectives[${idx}]`, obj, plLesson.objectives[idx])
  );

  // Code examples parity
  if (enLesson.codeExamples.length !== plLesson.codeExamples.length) {
    issues.push({
      scope: 'lesson',
      id,
      field: 'codeExamples.length',
      severity: 'error',
      reason: `Expected ${plLesson.codeExamples.length} codeExamples, got ${enLesson.codeExamples.length}`,
    });
  }
  enLesson.codeExamples.forEach((ex, idx) => {
    checkTextField(issues, 'lesson', id, `codeExamples[${idx}].title`, ex.title, plLesson.codeExamples[idx]?.title);
    checkTextField(
      issues,
      'lesson',
      id,
      `codeExamples[${idx}].explanation`,
      ex.explanation,
      plLesson.codeExamples[idx]?.explanation
    );
  });

  // Step-by-step guide parity
  if (enLesson.stepByStepGuide.length !== plLesson.stepByStepGuide.length) {
    issues.push({
      scope: 'lesson',
      id,
      field: 'stepByStepGuide.length',
      severity: 'error',
      reason: `Expected ${plLesson.stepByStepGuide.length} steps, got ${enLesson.stepByStepGuide.length}`,
    });
  }
  enLesson.stepByStepGuide.forEach((step, idx) => {
    checkTextField(issues, 'lesson', id, `stepByStepGuide[${idx}].title`, step.title, plLesson.stepByStepGuide[idx]?.title);
    checkTextField(
      issues,
      'lesson',
      id,
      `stepByStepGuide[${idx}].description`,
      step.description,
      plLesson.stepByStepGuide[idx]?.description
    );
  });

  // Interactive exercise parity
  checkTextField(
    issues,
    'lesson',
    id,
    'interactiveExercise.title',
    enLesson.interactiveExercise.title,
    plLesson.interactiveExercise.title
  );
  checkTextField(
    issues,
    'lesson',
    id,
    'interactiveExercise.instructions',
    enLesson.interactiveExercise.instructions,
    plLesson.interactiveExercise.instructions
  );
  checkTextField(
    issues,
    'lesson',
    id,
    'interactiveExercise.task',
    enLesson.interactiveExercise.task,
    plLesson.interactiveExercise.task
  );
  enLesson.interactiveExercise.hints.forEach((hint, idx) =>
    checkTextField(
      issues,
      'lesson',
      id,
      `interactiveExercise.hints[${idx}]`,
      hint,
      plLesson.interactiveExercise.hints[idx]
    )
  );

  if (enLesson.interactiveExercise.rules.length !== plLesson.interactiveExercise.rules.length) {
    issues.push({
      scope: 'lesson',
      id,
      field: 'interactiveExercise.rules.length',
      severity: 'error',
      reason: `Expected ${plLesson.interactiveExercise.rules.length} rules, got ${enLesson.interactiveExercise.rules.length}`,
    });
  }
  enLesson.interactiveExercise.rules.forEach((rule, idx) => {
    const plRule = plLesson.interactiveExercise.rules[idx];
    if (plRule && rule.id !== plRule.id) {
      issues.push({
        scope: 'lesson',
        id,
        field: `interactiveExercise.rules[${idx}].id`,
        severity: 'error',
        reason: `Rule ID mismatch: PL "${plRule.id}" vs EN "${rule.id}"`,
      });
    }
    const ruleDescWithoutTargetLiteral = rule.description.replace(/"[^"]*"/g, '""');
    checkTextField(
      issues,
      'lesson',
      id,
      `interactiveExercise.rules[${idx}].description`,
      ruleDescWithoutTargetLiteral,
      plRule?.description
    );
  });

  // Independent task
  checkTextField(
    issues,
    'lesson',
    id,
    'independentTask.title',
    enLesson.independentTask.title,
    plLesson.independentTask.title
  );
  checkTextField(
    issues,
    'lesson',
    id,
    'independentTask.instructions',
    enLesson.independentTask.instructions,
    plLesson.independentTask.instructions
  );
  checkTextField(
    issues,
    'lesson',
    id,
    'independentTask.expectedOutcome',
    enLesson.independentTask.expectedOutcome,
    plLesson.independentTask.expectedOutcome
  );
  checkTextField(
    issues,
    'lesson',
    id,
    'independentTask.starterHint',
    enLesson.independentTask.starterHint,
    plLesson.independentTask.starterHint
  );

  // Common mistakes
  enLesson.commonMistakes.forEach((cm, idx) => {
    checkTextField(issues, 'lesson', id, `commonMistakes[${idx}].mistake`, cm.mistake, plLesson.commonMistakes[idx]?.mistake);
    checkTextField(
      issues,
      'lesson',
      id,
      `commonMistakes[${idx}].whyItHappens`,
      cm.whyItHappens,
      plLesson.commonMistakes[idx]?.whyItHappens
    );
    checkTextField(
      issues,
      'lesson',
      id,
      `commonMistakes[${idx}].howToFix`,
      cm.howToFix,
      plLesson.commonMistakes[idx]?.howToFix
    );
  });

  // Practical task
  if (enLesson.practicalTask && plLesson.practicalTask) {
    checkTextField(issues, 'lesson', id, 'practicalTask.title', enLesson.practicalTask.title, plLesson.practicalTask.title);
    checkTextField(
      issues,
      'lesson',
      id,
      'practicalTask.brief',
      enLesson.practicalTask.brief,
      plLesson.practicalTask.brief
    );
    if (enLesson.practicalTask.instructions || plLesson.practicalTask.instructions) {
      checkTextField(
        issues,
        'lesson',
        id,
        'practicalTask.instructions',
        enLesson.practicalTask.instructions,
        plLesson.practicalTask.instructions
      );
    }
    (enLesson.practicalTask.steps || []).forEach((step, idx) =>
      checkTextField(
        issues,
        'lesson',
        id,
        `practicalTask.steps[${idx}]`,
        step,
        plLesson.practicalTask?.steps?.[idx]
      )
    );
    checkTextField(
      issues,
      'lesson',
      id,
      'practicalTask.deliverable',
      enLesson.practicalTask.deliverable,
      plLesson.practicalTask.deliverable
    );
  }

  // Quiz parity
  if (enLesson.quiz.length !== plLesson.quiz.length) {
    issues.push({
      scope: 'lesson',
      id,
      field: 'quiz.length',
      severity: 'error',
      reason: `Expected ${plLesson.quiz.length} quiz questions, got ${enLesson.quiz.length}`,
    });
  }
  enLesson.quiz.forEach((q, idx) => {
    const plQ = plLesson.quiz[idx];
    if (plQ) {
      if (q.id !== plQ.id) {
        issues.push({
          scope: 'lesson',
          id,
          field: `quiz[${idx}].id`,
          severity: 'error',
          reason: `Quiz ID mismatch: PL "${plQ.id}" vs EN "${q.id}"`,
        });
      }
      if (q.options.length !== plQ.options.length) {
        issues.push({
          scope: 'lesson',
          id,
          field: `quiz[${idx}].options.length`,
          severity: 'error',
          reason: `Quiz options length mismatch: PL ${plQ.options.length} vs EN ${q.options.length}`,
        });
      }
      if (q.correctAnswer !== plQ.correctAnswer) {
        issues.push({
          scope: 'lesson',
          id,
          field: `quiz[${idx}].correctAnswer`,
          severity: 'error',
          reason: `Quiz correctAnswer mismatch: PL ${plQ.correctAnswer} vs EN ${q.correctAnswer}`,
        });
      }
    }
    checkTextField(issues, 'lesson', id, `quiz[${idx}].question`, q.question, plQ?.question);
    q.options.forEach((opt, oIdx) =>
      checkTextField(issues, 'lesson', id, `quiz[${idx}].options[${oIdx}]`, opt, plQ?.options[oIdx])
    );
    checkTextField(issues, 'lesson', id, `quiz[${idx}].explanation`, q.explanation, plQ?.explanation);
  });

  // Completion criteria
  enLesson.completionCriteria.forEach((c, idx) =>
    checkTextField(issues, 'lesson', id, `completionCriteria[${idx}]`, c, plLesson.completionCriteria[idx])
  );
}

export function auditCurriculumTranslations(
  modules: Module[],
  projects: Project[]
): TranslationAuditReport {
  const issues: TranslationAuditIssue[] = [];
  let checkedLessons = 0;

  for (const plMod of modules) {
    const enMod = localizeModule(plMod, 'en');
    const modId = `module-${plMod.id}`;

    checkTextField(issues, 'module', modId, 'title', enMod.title, plMod.title);
    checkTextField(issues, 'module', modId, 'description', enMod.description, plMod.description);
    checkTextField(issues, 'module', modId, 'badgeName', enMod.badgeName, plMod.badgeName);
    if (plMod.projectBrief) {
      checkTextField(issues, 'module', modId, 'projectBrief', enMod.projectBrief, plMod.projectBrief);
    }
    enMod.topics.forEach((topic, idx) =>
      checkTextField(issues, 'module', modId, `topics[${idx}]`, topic, plMod.topics[idx])
    );
    enMod.prerequisites.forEach((p, idx) =>
      checkTextField(issues, 'module', modId, `prerequisites[${idx}]`, p, plMod.prerequisites[idx])
    );

    plMod.lessons.forEach((plLesson, idx) => {
      checkedLessons += 1;
      const enLesson = enMod.lessons[idx];
      if (!enLesson) {
        issues.push({
          scope: 'lesson',
          id: plLesson.id,
          field: 'lesson',
          severity: 'error',
          reason: 'Missing English localized lesson',
        });
        return;
      }
      auditLessonParity(issues, plLesson, enLesson);
    });
  }

  // Audit all 15 Module Final Exams
  for (const exam of MODULE_EXAMS) {
    const plExam = getModuleExam(exam.moduleId, 'pl');
    const enExam = getModuleExam(exam.moduleId, 'en');
    const examId = `exam-mod-${exam.moduleId}`;
    if (!plExam || !enExam) {
      issues.push({
        scope: 'exam',
        id: examId,
        field: 'exam',
        severity: 'error',
        reason: 'Missing PL or EN exam definition',
      });
      continue;
    }
    checkTextField(issues, 'exam', examId, 'title', enExam.title, plExam.title);
    checkTextField(issues, 'exam', examId, 'instructions', enExam.instructions, plExam.instructions);
    checkTextField(issues, 'exam', examId, 'task', enExam.task, plExam.task);
    enExam.rules.forEach((r, idx) =>
      checkTextField(
        issues,
        'exam',
        examId,
        `rules[${idx}].description`,
        r.description,
        plExam.rules[idx]?.description
      )
    );
  }

  // Audit all 12 Projects
  for (const plProj of projects) {
    const enProj = localizeProject(plProj, 'en');
    checkTextField(issues, 'project', plProj.id, 'title', enProj.title, plProj.title);
    checkTextField(issues, 'project', plProj.id, 'description', enProj.description, plProj.description);
    enProj.requirements.forEach((req, idx) =>
      checkTextField(issues, 'project', plProj.id, `requirements[${idx}]`, req, plProj.requirements[idx])
    );
    enProj.acceptanceTests.forEach((t, idx) =>
      checkTextField(issues, 'project', plProj.id, `acceptanceTests[${idx}]`, t, plProj.acceptanceTests[idx])
    );
    enProj.deployInstructions.forEach((d, idx) =>
      checkTextField(issues, 'project', plProj.id, `deployInstructions[${idx}]`, d, plProj.deployInstructions[idx])
    );
    enProj.stages.forEach((s, idx) => {
      checkTextField(issues, 'project', plProj.id, `stages[${idx}].title`, s.title, plProj.stages[idx]?.title);
      checkTextField(
        issues,
        'project',
        plProj.id,
        `stages[${idx}].description`,
        s.description,
        plProj.stages[idx]?.description
      );
      s.tasks.forEach((task, tIdx) =>
        checkTextField(
          issues,
          'project',
          plProj.id,
          `stages[${idx}].tasks[${tIdx}]`,
          task,
          plProj.stages[idx]?.tasks[tIdx]
        )
      );
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    checkedModules: modules.length,
    checkedLessons,
    checkedExams: MODULE_EXAMS.length,
    checkedProjects: projects.length,
    issues,
    errorCount,
    warningCount,
    passed: errorCount === 0,
  };
}
