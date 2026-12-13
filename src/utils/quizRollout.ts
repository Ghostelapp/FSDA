export const QUIZ_VERSION = 'fsda-five-v1';

// Both functions score answers. During a rolling deploy they can run different versions.
export async function supportsFiveQuestions(read: (name: string) => Promise<unknown>) {
  try {
    const versions = await Promise.all(['submitQuizAnswers', 'completeLesson'].map(read));
    return versions.every(version => version === QUIZ_VERSION);
  } catch {
    return false;
  }
}
