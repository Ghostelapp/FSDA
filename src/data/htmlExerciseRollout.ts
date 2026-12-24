import type { Lesson, Module } from '../types';

export function keepHtmlExercisesCompatible(module: Module, en: boolean): Module {
  if (module.id !== 2) return module;
  return { ...module, lessons: module.lessons.map(lesson => addLegacyMarkup(lesson, en)) };
}

function addLegacyMarkup(lesson: Lesson, en: boolean): Lesson {
  const exercise = lesson.interactiveExercise;
  if (lesson.id === 'html-4') {
    const table = en
      ? '<table><tr><th>Topic</th><th>Status</th></tr><tr><td>HTML</td><td>In progress</td></tr></table>'
      : '<table><tr><th>Temat</th><th>Status</th></tr><tr><td>HTML</td><td>W trakcie</td></tr></table>';
    const withTable = (code: typeof exercise.starterCode) => ({ ...code, html: code.html + '\n\n' + table });
    return { ...lesson, interactiveExercise: {
      ...exercise,
      instructions: exercise.instructions + (en ? ' Keep the progress table in the example.' : ' Zachowaj przykładową tabelę postępów.'),
      starterCode: withTable(exercise.starterCode),
      solutionCode: withTable(exercise.solutionCode),
      rules: [...exercise.rules, {
        id: 'keep-table', description: en ? 'Keep the starter table' : 'Zachowaj tabelę z przykładu',
        ruleType: 'html_tag_exists', target: 'table',
      }],
    } };
  }
  if (lesson.id === 'html-11') {
    const contact = en ? 'Contact by email' : 'Napisz e-mail';
    const withContact = (code: typeof exercise.starterCode) => ({
      ...code,
      html: code.html.replace('<a href=', '<a target="_blank" rel="noopener noreferrer" href=')
        .replace('</div>', `  <a href="mailto:kontakt@kurs.pl">${contact}</a>\n</div>`),
    });
    return { ...lesson, interactiveExercise: {
      ...exercise,
      instructions: exercise.instructions + (en ? ' Keep both links and their existing attributes.' : ' Zachowaj oba linki i ich gotowe atrybuty.'),
      starterCode: withContact(exercise.starterCode),
      solutionCode: withContact(exercise.solutionCode),
      rules: [...exercise.rules,
        { id: 'keep-target', description: en ? 'Keep the new-tab setting' : 'Zachowaj otwarcie w nowej karcie',
          ruleType: 'html_attr_exists', target: 'target', param: '_blank' },
        { id: 'keep-contact', description: en ? 'Keep the contact link' : 'Zachowaj link kontaktowy',
          ruleType: 'html_contains', target: 'mailto:' },
      ],
    } };
  }
  return lesson;
}
