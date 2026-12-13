import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA } from '../data/modulesData';
import { milestones, basics, basicKeys, basicOptions } from '../data/courseStudio';
import { projectExam } from '../data/projectExam';
import { parseDraft, starter, preview, portfolio, projectFiles, safeLink } from './courseStudio';
import { buildZipArchive, isValidZipBuffer } from './zipBuilder';

test('Taskboard maps every module to bilingual milestones and two exam cases', () => {
  assert.equal(milestones.length, MODULES_DATA.length);
  assert.equal(projectExam.length, milestones.length);
  MODULES_DATA.forEach(({ id }, index) => {
    assert.equal(id, index + 1);
    const cases = projectExam[id - 1];
    assert.equal(cases.length, 2);
    for (const [pl, en, answer, why, reason] of cases) {
      assert.equal(typeof answer, 'boolean');
      assert.ok(pl && en && why && reason);
    }
  });
  for (const x of [...milestones, ...basics]) {
    assert.ok(x.sample);
    for (const pair of [x.title, x.task, x.check]) assert.ok(pair[0] && pair[1]);
  }
  assert.equal(basics.length, 4);
  basics.forEach((_, i) => assert.ok(basicOptions[i][basicKeys[i]]));
});
test('local edits survive language switches, invalid records cannot overwrite work', () => {
  const d = starter(false);
  d.done = [1];
  d.notes[1] = 'UI';
  d.css = 'li{color:navy}';
  assert.deepEqual(parseDraft(JSON.stringify(d), true), d);
  for (const bad of [{ done: [1, 1] }, { basics: [4] }, { notes: [] }, { js: null }])
    assert.throws(() => parseDraft(JSON.stringify({ ...d, ...bad }), false));
  assert.throws(() => parseDraft('{', false));
  assert.deepEqual(parseDraft(null, true), starter(true));
});
test('portfolio omits credentials and non-HTTPS links, ZIP contains current source and all milestones', () => {
  for (const bad of ['javascript:alert(1)', 'http://example.org', 'https://user:pass@example.org'])
    assert.equal(safeLink(bad), '');
  for (const en of [true, false]) {
    const d = starter(en);
    d.html += '<p>FSDA</p>';
    d.demo = 'https://example.org/demo';
    d.repo = 'https://user:pass@example.org';
    d.notes[2] = '320px';
    const md = portfolio(d, en);
    assert.ok(md.includes(d.demo) && md.includes('320px') && !md.includes('user:pass'));
    assert.ok(preview(d).includes("connect-src 'none'"));
    const files = projectFiles(d, en);
    assert.ok(isValidZipBuffer(buildZipArchive(files)));
    const get = (path: string) => String(files.find((f) => f.path === path)?.data);
    assert.ok(get('public/index.html').includes(d.html));
    assert.equal(get('public/app.js'), d.js);
    assert.equal(get('public/style.css'), d.css);
    assert.equal(JSON.parse(get('package.json')).scripts.start, 'node start.mjs');
    assert.equal(get('WORKSHOP.md').match(/^## /gm)?.length, 15);
  }
});
