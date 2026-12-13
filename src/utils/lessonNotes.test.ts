import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA } from '../data/modulesData';
import { GUIDES_DATA } from '../data/guidesData';
import { getBeginnerLessonAid } from './lessonReadability';

for (const language of ['pl', 'en'] as const) {
  test('Each public lesson has its own example and defined terms in ' + language, () => {
    const examples = new Set<string>();
    for (const lesson of MODULES_DATA.flatMap(module => module.lessons)) {
      const aid = getBeginnerLessonAid(lesson, language);
      assert.ok(aid.analogyText && !examples.has(aid.analogyText), lesson.id);
      examples.add(aid.analogyText);
      assert.ok(aid.glossary.length >= 2, lesson.id);
      for (const entry of aid.glossary) {
        assert.doesNotMatch(entry.term, /Kluczowy koncept #|Key Concept #/);
        assert.ok(entry.simpleDefinition && !lesson.objectives.includes(entry.simpleDefinition), lesson.id);
      }
    }
  });
}

test('Every public handbook contains a practice task with an expected result', () => {
  for (const guide of GUIDES_DATA) {
    const task = guide.sections.find(section => section.id === 'projekt-praktyczny');
    assert.ok(task?.paragraphs.length && task.codeSnippet?.code && task.codeSnippet.caption, guide.slug);
  }
});
