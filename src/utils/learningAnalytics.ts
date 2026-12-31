import { trackFirebaseEvent } from '../firebase';
import { readStoredCookieConsent } from './cookieConsent';

type LearningEvent =
  | 'learning_home_viewed'
  | 'html_starter_edited'
  | 'html_starter_continue'
  | 'html_starter_checked'
  | 'html_starter_saved'
  | 'lesson_opened'
  | 'lesson_exercise_checked'
  | 'lesson_exercise_saved'
  | 'lesson_quiz_submitted'
  | 'lesson_quiz_saved'
  | 'lesson_completion_saved';

type LearningResult = 'passed' | 'failed' | 'confirmed' | 'pending' | 'rejected';

export function trackLearningEvent(event: LearningEvent, lessonId?: string, result?: LearningResult): boolean {
  if (readStoredCookieConsent() !== 'all') return false;
  const nativeApp = (window as Window & { __FSDA_MOBILE_APP__?: boolean; ReactNativeWebView?: unknown });
  trackFirebaseEvent(event, {
    app_surface: nativeApp.__FSDA_MOBILE_APP__ || nativeApp.ReactNativeWebView ? 'mobile_app' : 'web',
    ...(lessonId ? { lesson_id: lessonId } : {}),
    ...(result ? { result } : {}),
  });
  return true;
}

export function trackLearningSave(
  event: 'html_starter_saved' | 'lesson_exercise_saved' | 'lesson_quiz_saved' | 'lesson_completion_saved',
  outcome: { status: 'ok' | 'unavailable' | 'rejected'; queued?: boolean },
  lessonId?: string,
) {
  trackLearningEvent(event, lessonId, outcome.status === 'ok' ? 'confirmed' : outcome.queued ? 'pending' : 'rejected');
}
