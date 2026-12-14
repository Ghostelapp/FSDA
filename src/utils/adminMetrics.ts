import type { Module, User } from '../types';
import { aggregateRealQuizAnalytics } from './visitorAnalytics';

export function summarizeAcademy(users: User[], modules: Module[]) {
  const students = users.filter(user => user.role === 'student');
  const lessonIds = new Set(modules.flatMap(module => module.lessons.map(lesson => lesson.id)));
  const totalXp = students.reduce((sum, user) =>
    sum + (Number.isFinite(user.xp) && user.xp > 0 ? user.xp : 0), 0);
  const completedLessons = students.reduce((sum, user) =>
    sum + new Set(user.completedLessons.filter(id => lessonIds.has(id))).size, 0);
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
    completedLessons,
    moduleCount: modules.length,
    lessonCount: lessonIds.size,
    quizzes: aggregateRealQuizAnalytics(students, modules),
  };
}
