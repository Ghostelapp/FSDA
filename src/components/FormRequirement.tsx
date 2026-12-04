import { useState } from 'react';
import type { InteractiveExercise } from '../types';
import { validateExerciseCodeAsync } from '../utils/codeRunner';

type Code = InteractiveExercise['starterCode'];

export function FormRequirement({ exercise, code, isEn }: { exercise: InteractiveExercise; code: Code; isEn: boolean }) {
  const [result, setResult] = useState<{code: Code; passed: boolean} | null>(null);
  const [pending, setPending] = useState(false);
  async function check() {
    setPending(true);
    try {
      const validation = await validateExerciseCodeAsync({
        ...exercise,
        rules: [{
          id: 'five-letters', description: '4 → 400, 5 → 201', ruleType: 'js_runtime_assert',
          target: `(() => {
            const count = mockApiServer.db.length;
            const short = submitCourse(mockApiServer, "ABCD");
            if (short?.status !== 400 || mockApiServer.db.length !== count) return false;
            const valid = submitCourse(mockApiServer, "ABCDE");
            return valid?.status === 201 && mockApiServer.db.length === count + 1
              && mockApiServer.db[count].title === "ABCDE";
          })()`,
        }],
      }, code, isEn ? 'en' : 'pl');
      setResult({code, passed: validation.allPassed});
    } finally { setPending(false); }
  }
  return <section className="space-y-2 rounded-xl border border-teal-700/60 p-4">
    <h3 className="font-bold">{isEn ? 'Change the requirement' : 'Zmień wymaganie'}</h3>
    <p>{isEn ? 'The client now requires five characters in a course title. Edit the workshop code above, then check both boundary cases.' : 'Klient wymaga teraz pięciu znaków w tytule kursu. Zmień kod w edytorze powyżej, a potem sprawdź oba przypadki graniczne.'}</p>
    <button className="min-h-11 rounded-lg border border-teal-400 px-3" disabled={pending} onClick={check}>{pending ? '…' : (isEn ? 'Test 4 and 5 characters' : 'Przetestuj 4 i 5 znaków')}</button>
    <p role="status">{result?.code === code && (result.passed ? (isEn ? 'Passed: four rejected, five saved.' : 'Zaliczone: cztery odrzucone, pięć zapisane.') : (isEn ? 'Check the response codes and the number of saved courses.' : 'Sprawdź kody odpowiedzi i liczbę zapisanych kursów.'))}</p>
  </section>;
}
