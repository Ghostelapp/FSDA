import type { InteractiveExercise } from '../types';

type Pair = [string, string];
type Drill = {
  name: Pair;
  brief: Pair;
  hint: Pair;
  signature: string;
  body: string;
  checks: [string, string, string][];
};
const drills: Drill[] = [
  {
    name: ['Koszyk sklepu', 'Store cart'],
    brief: [
      'Napisz total(items). Zsumuj price × qty w groszach. Pomiń pozycje z qty ≤ 0. Nie zmieniaj danych.',
      'Implement total(items). Sum price × qty in cents. Ignore qty ≤ 0. Leave input unchanged.',
    ],
    hint: [
      'Zacznij od zera i sprawdź ilość przed mnożeniem.',
      'Start at zero and check quantity before multiplying.',
    ],
    signature: 'total(items)',
    body: 'return items.reduce((sum, item) => item.qty > 0 ? sum + item.price * item.qty : sum, 0);',
    checks: [
      ['Pusty koszyk', 'Empty cart', 'total([]) === 0'],
      [
        'Dwie pozycje i różne ilości',
        'Two items with different quantities',
        'total([{price:129,qty:3},{price:20,qty:1}]) === 407',
      ],
      [
        'Zwroty i niezmienność danych',
        'Returns and immutability',
        '(() => {const a=[{price:51,qty:-2},{price:12,qty:0},{price:2,qty:4}]; const before=JSON.stringify(a);return total(a)===8 && before===JSON.stringify(a)})()',
      ],
    ],
  },
  {
    name: ['Lista zaproszeń', 'Invitation list'],
    brief: [
      'Napisz invites(emails). Usuń skrajne spacje i puste wpisy. Zwróć unikalne adresy małymi literami w kolejności pierwszego wystąpienia.',
      'Implement invites(emails). Trim whitespace, drop blank entries and return unique lowercase addresses in first-seen order.',
    ],
    hint: ['Ujednolić zapis pomoże metoda toLowerCase(). Użyj jej przed usunięciem duplikatów.', 'Normalize before removing duplicates.'],
    signature: 'invites(emails)',
    body: 'return [...new Set(emails.map(s => s.trim().toLowerCase()).filter(Boolean))];',
    checks: [
      ['Same spacje', 'Whitespace only', 'JSON.stringify(invites(["  ",""]))==="[]"'],
      [
        'Różna pisownia',
        'Different casing',
        'JSON.stringify(invites([" A@X.io ","a@x.io"]))===JSON.stringify(["a@x.io"])',
      ],
      [
        'Kolejność zgłoszeń',
        'Submission order',
        'JSON.stringify(invites(["z@x.io","b@x.io","z@x.io"]))===JSON.stringify(["z@x.io","b@x.io"])',
      ],
    ],
  },
  {
    name: ['Paginacja wyników', 'Result pagination'],
    brief: [
      'Napisz page(rows, n, size). Numeracja zaczyna się od 1. Dla n lub size spoza dodatnich liczb całkowitych zwróć []. Zachowaj źródło bez zmian.',
      'Implement page(rows, n, size). Start at 1. Return [] unless n and size are positive integers. Keep the source intact.',
    ],
    hint: ['Oblicz liczbę pominiętych wierszy i użyj slice.', 'Count the skipped rows and use slice.'],
    signature: 'page(rows, n, size)',
    body: 'if (![n,size].every(v => Number.isInteger(v) && v > 0)) return [];\n  return rows.slice((n-1)*size, n*size);',
    checks: [
      [
        'Druga strona i zachowanie wejścia',
        'Second page and original input',
        '(() => {const a=[1,2,3,4,5];return JSON.stringify(page(a,2,2))==="[3,4]" && JSON.stringify(a)==="[1,2,3,4,5]"})()',
      ],
      [
        'Ostatnia strona i koniec listy',
        'Final page and end of list',
        'JSON.stringify(page([1,2,3],2,2))==="[3]" && JSON.stringify(page([1],2,1))==="[]"',
      ],
      [
        'Niepoprawne argumenty',
        'Invalid arguments',
        '[[0,2],[1,0],[1.5,2],[1,-1],[1,1.5],["1",1]].every(p => JSON.stringify(page([1,2,3],p[0],p[1]))==="[]")',
      ],
    ],
  },
];
export function interviewDrills(en: boolean): InteractiveExercise[] {
  const l = Number(en);
  return drills.map((d, i) => {
    const code = (body: string) => ({
      html: '',
      css: '',
      js: 'function ' + d.signature + ' {\n  ' + body + '\n}',
    });
    return {
      id: 'practice-job-' + i,
      title: d.name[l],
      task: d.brief[l],
      instructions: d.brief[l],
      hints: [d.hint[l]],
      runtimeMode: 'web',
      starterCode: code('// TODO'),
      solutionCode: code(d.body),
      rules: d.checks.map((c, j) => ({
        id: 'job-' + j,
        description: c[l],
        ruleType: 'js_runtime_assert',
        target: c[2],
      })),
    };
  });
}
