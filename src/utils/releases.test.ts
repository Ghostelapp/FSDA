import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeNews, badgeFor, destinations, fortnight, terminalUpdate } from './releases';
import { readFileSync } from 'node:fs';
const update = terminalUpdate(false);
const t = update.release.published;
test('Ordinary, invalid, expired and scheduled announcements stay out of navigation', () => {
  assert.deepEqual(
    activeNews(
      [
        { ...update, release: undefined },
        { ...update, release: { ...update.release, target: 'admin' as any } },
      ],
      t,
    ),
    [],
  );
  assert.deepEqual(activeNews([update], t - 1), []);
  assert.deepEqual(activeNews([update], t + fortnight), []);
  assert.deepEqual(activeNews([update], t), [update]);
});
test('Newest matching release wins and long-lived announcements lose the badge after two weeks', () => {
  const next = {
    ...update,
    id: 'ann-2',
    release: { ...update.release, kind: 'new' as const, published: t + 1, expires: t + fortnight * 2 },
  };
  const items = activeNews([update, next], t + 5);
  assert.equal(badgeFor(items, ['terminal', 'editor'], t + 5), 'new');
  assert.equal(badgeFor(items, ['editor'], t + 5), undefined);
  assert.equal(activeNews(items, t + fortnight + 1).length, 1);
  assert.equal(badgeFor(items, ['terminal'], t + fortnight + 1), undefined);
});
test('Both languages share release identity and every destination is permitted by Firestore', () => {
  assert.equal(terminalUpdate(true).id, update.id);
  const rules = readFileSync('firestore.rules', 'utf8')
    .split('function validRelease')[1]
    .split('function isValidAnnouncement')[0];
  for (const target of Object.keys(destinations)) assert.ok(rules.includes("'" + target + "'"), target);
});
