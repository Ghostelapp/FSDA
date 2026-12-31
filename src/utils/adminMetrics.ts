import type { Module, User } from '../types';
import { HTML_STARTER_REWARD } from '../data/htmlStarter';
import { aggregateRealQuizAnalytics } from './visitorAnalytics';

export function summarizeAcademy(users: User[], modules: Module[]) {
  const students = users.filter(user => user.role === 'student');
  const lessonIds = new Set(modules.flatMap(module => module.lessons.map(lesson => lesson.id)));
  const totalXp = students.reduce((sum, user) =>
    sum + (Number.isFinite(user.xp) && user.xp > 0 ? user.xp : 0), 0);
  const recordedLessonCounts = students.map(user =>
    new Set(user.completedLessons.filter(id => lessonIds.has(id))).size);
  const starterStudents = students.filter(user => user.claimedRewards?.includes(HTML_STARTER_REWARD));
  const proStudents = students.filter(user => user.isPro).length;

  return {
    accounts: users.length,
    students: students.length,
    enabledAccounts: users.filter(user => user.status === 'active').length,
    restrictedAccounts: users.filter(user => user.status === 'banned' || user.status === 'suspended').length,
    pendingAccounts: users.filter(user => user.status === 'pending_verification').length,
    proStudents,
    proShare: students.length ? Math.round(proStudents * 100 / students.length) : null,
    averageXp: students.length ? Math.round(totalXp / students.length) : null,
    htmlStarterStudents: starterStudents.length,
    starterOnlyStudents: starterStudents.filter(user => !user.completedLessons.some(id => lessonIds.has(id))).length,
    studentsWithCompletedLesson: recordedLessonCounts.filter(count => count > 0).length,
    completedLessons: recordedLessonCounts.reduce((sum, count) => sum + count, 0),
    moduleCount: modules.length,
    lessonCount: lessonIds.size,
    quizzes: aggregateRealQuizAnalytics(students, modules),
  };
}
