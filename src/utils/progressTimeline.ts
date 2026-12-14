import { calendar } from './xpBoard';

export function getRecordedLessonActivity(
  lessons: readonly { id: string }[],
  user: { completedLessons: string[]; lessonCompletedAt?: Record<string, number> },
  now = Date.now()
) {
  const firstDay = new Date(Date.parse(calendar(now).day) - 29 * 86_400_000).toISOString().slice(0, 10);
  const completed = new Set(user.completedLessons);
  const counts = new Map<string, number>();
  for (const id of new Set(lessons.map(lesson => lesson.id))) {
    const timestamp = user.lessonCompletedAt?.[id];
    if (!completed.has(id) || typeof timestamp !== 'number' || !Number.isFinite(timestamp) || timestamp <= 0 || timestamp > now) continue;
    const day = calendar(timestamp).day;
    if (day >= firstDay) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
}
