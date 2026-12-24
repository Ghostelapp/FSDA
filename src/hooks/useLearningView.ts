import { useEffect, useRef } from 'react';
import { COOKIE_CONSENT_EVENT } from '../utils/cookieConsent';
import { trackLearningEvent } from '../utils/learningAnalytics';

export function useLearningView(
  event: 'learning_home_viewed' | 'lesson_opened',
  enabled: boolean,
  lessonId?: string,
) {
  const tracked = useRef(false);
  useEffect(() => {
    tracked.current = false;
    if (!enabled) return;
    const track = () => {
      if (!tracked.current) tracked.current = trackLearningEvent(event, lessonId);
    };
    track();
    window.addEventListener(COOKIE_CONSENT_EVENT, track);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, track);
  }, [event, enabled, lessonId]);
}
