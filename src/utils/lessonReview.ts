export type Mistake = { lesson: string; item: string; level: number; due: number };
export const intervals = [1, 3, 7, 14];
const key = (uid: string) => 'fsda.review.v1.' + uid;

export function readReviews(uid: string): Mistake[] {
  try {
    const data = JSON.parse(localStorage.getItem(key(uid)) || '[]');
    return data
      .filter(
        (m: Mistake) =>
          m &&
          typeof m.lesson === 'string' &&
          typeof m.item === 'string' &&
          Number.isFinite(m.due) &&
          Number.isInteger(m.level) &&
          m.level >= 0 &&
          m.level < intervals.length,
      )
      .sort((a: Mistake, b: Mistake) => a.due - b.due);
  } catch {
    return [];
  }
}

export function schedule(uid: string, lesson: string, item: string, correct = false, now = Date.now()) {
  const list = readReviews(uid);
  const old = list.find((m) => m.lesson === lesson && m.item === item);
  if (correct && (!old || old.due > now)) return;
  const level = correct ? old!.level + 1 : 0;
  const next = list.filter((m) => m !== old);
  if (level < intervals.length) {
    next.push({ lesson, item, level, due: now + intervals[level] * 86400000 });
  }
  try {
    localStorage.setItem(key(uid), JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
