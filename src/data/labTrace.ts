// Fixed snapshots for the authored snippets. No student code is evaluated here.
export function labTrace(id: string, fragment: string): string[] {
  switch (id) {
    case 'js-1':
      return ['a = 4', '4 ' + fragment + ' 2'];
    case 'js-2':
      return [1, 2, 3].map(
        (x) =>
          'x = ' +
          x +
          ' → ' +
          x +
          ' ' +
          fragment +
          ' 2 = ' +
          (fragment === '+' ? x + 2 : fragment === '*' ? x * 2 : x - 2),
      );
    case 'js-3':
      return fragment === '+='
        ? ['n = 1', 'click → 3', 'click → 5']
        : fragment === '*='
          ? ['n = 1', 'click → 2', 'click → 4']
          : ['n = 1', 'click → −1', 'click → −3'];
    case 'js-4':
      return fragment.startsWith('Promise')
        ? ['then → microtask', 'log(B)', 'microtask → log(A)']
        : fragment.startsWith('log')
          ? ['log(A)', 'log(B)']
          : ['void 0', 'log(B)'];
    case 'js-5':
      return ['status = 404', '200 ≤ 404 ≤ 299 → false', 'r.' + fragment];
    case 'js-6':
      return ['n = 3', '3 ' + fragment + ' 3 → ' + (fragment === '>='), '? "yes" : "no"'];
    case 'js-7':
      return ['[0] → 5', '[1] → 8', '[2] → 13'].slice(0, Number(fragment) + 1);
    case 'js-8':
      return ['x = 5', 'tax = ' + (fragment.split(', ')[1] ?? 2), 'x + tax'];
    case 'js-9':
      return ['Object.keys → id, age', 'user["' + fragment + '"]'];
    case 'js-10':
      return ['m.js → ' + fragment, fragment + ' → n', 'console.log(n)'];
    case 'css-1':
      return ['width = 80', fragment + ' + 80 + ' + fragment];
    case 'css-3':
      return ['width = 120', '120 ÷ ' + fragment];
    case 'react-1':
      return ['props.n = 3', '{3 ' + fragment + ' 2}'];
    case 'react-4':
      return [1, 2, 3].map(
        (n) => n + ' ' + fragment + ' 2 → ' + (fragment === '>' ? n > 2 : fragment === '<' ? n < 2 : n >= 2),
      );
    case 'node-5':
      return ['page = 3', 'size = 10', '(3 ' + fragment + ' 1) × 10'];
    default:
      return [];
  }
}
