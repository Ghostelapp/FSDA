import type { CloudCallableResult } from './cloudSync';

// Only operations deduplicated by the server can be replayed after a lost response.
const operations = ['verifyLessonExercise', 'submitQuizAnswers', 'completeLesson', 'completeProject', 'claimActivityReward'];
type Submit = (name: string, payload: unknown) => Promise<CloudCallableResult<unknown>>;
const prefix = (uid: string) => 'fsda.progress.v1:' + encodeURIComponent(uid) + ':';

export async function sendProgress(uid: string, name: string, payload: unknown, submit: Submit) {
  if (!operations.includes(name)) throw new Error('Unsupported progress operation');
  const body = JSON.stringify({ name, payload });
  let key = '';
  let saved = false;
  try {
    key = prefix(uid) + crypto.randomUUID();
    localStorage.setItem(key, body);
    saved = true;
  } catch { /* The online request can still succeed when local storage is full. */ }
  const result = await submit(name, payload);
  if (result.status !== 'unavailable' && saved) {
    try { localStorage.removeItem(key); } catch { /* Replay is idempotent. */ }
  }
  return { ...result, queued: saved && result.status === 'unavailable' };
}

export async function retryProgress(uid: string, submit: Submit) {
  const keys = Object.keys(localStorage).filter(key => key.startsWith(prefix(uid)));
  const entries = keys.flatMap(key => {
    try {
      const entry = JSON.parse(localStorage.getItem(key) || 'null');
      if (entry && operations.includes(entry.name)) return [{ name: String(entry.name), payload: entry.payload, storageKey: key }];
    } catch { /* Ignore damaged entries without stopping the remaining queue. */ }
    return [];
  });
  entries.sort((a, b) => operations.indexOf(a.name) - operations.indexOf(b.name));
  let rejected = 0;
  let confirmed = 0;
  for (const entry of entries) {
    const result = await submit(entry.name, entry.payload);
    if (result.status === 'unavailable') break;
    if (result.status === 'rejected') rejected++;
    else confirmed++;
    localStorage.removeItem(entry.storageKey);
  }
  return { confirmed, rejected };
}
