import type { InteractiveExercise } from '../types';
import type { ValidationSummary } from './codeRunner';

export function feedbackHint(
  ex: InteractiveExercise,
  result: ValidationSummary,
  en: boolean,
  independent: boolean,
) {
  if (independent || ex.examMode || result.allPassed) return;
  const failed = result.results.find((r) => !r.passed);
  if (!failed) return;
  const rule = ex.rules.find((r) => r.id === failed.id);
  const message = failed.message ?? '';
  if (/ReferenceError|is not defined/.test(message))
    return en
      ? 'Check spelling and scope. Was the variable declared before this line?'
      : 'Sprawdź wielkość liter i zakres. Czy zmienna została zadeklarowana przed tym wierszem?';
  if (/SyntaxError|Unexpected token/.test(message))
    return en
      ? 'Inspect the line above the error for an unclosed quote or bracket.'
      : 'Sprawdź, czy w wierszu nad błędem nie brakuje cudzysłowu lub nawiasu.';
  if (/TypeError/.test(message))
    return en
      ? 'Inspect the value and its type immediately before the failing operation.'
      : 'Sprawdź wartość i jej typ tuż przed operacją, która zgłasza błąd.';
  switch (rule?.ruleType) {
    case 'html_attr_exists':
      return en
        ? 'Check that the attribute is on the intended element and inside its opening tag.'
        : 'Sprawdź, czy atrybut jest w znaczniku otwierającym właściwego elementu.';
    case 'html_table_structure':
      return en
        ? 'Count columns per row including cells with colspan.'
        : 'Policz kolumny w każdym wierszu, uwzględniając colspan.';
    case 'html_contains':
    case 'html_tag_exists':
      return en
        ? 'Check the tag name and nesting in the HTML tab.'
        : 'W zakładce HTML sprawdź nazwę znacznika i zagnieżdżenie elementu.';
    case 'css_contains':
    case 'css_layout_scope':
      return en
        ? 'Match the selector to the HTML. Check whether the rule belongs on the parent or child.'
        : 'Porównaj selektor z HTML. Sprawdź, czy reguła dotyczy rodzica czy elementu wewnątrz.';
    case 'postgres_result':
      return en
        ? 'Compare column names, row order and NULL handling with the expected table.'
        : 'Porównaj nazwy kolumn, kolejność wierszy i obsługę NULL z oczekiwaną tabelą.';
    case 'ts_typecheck_pass':
      return en
        ? 'Start with the first diagnostic. Narrow optional values before accessing their properties.'
        : 'Zacznij od pierwszego komunikatu kompilatora. Przed odczytem pól wyklucz brak wartości.';
    case 'react_render_assert':
      return en
        ? 'Compare the initial DOM with the DOM after the event. Check the handler and state update.'
        : 'Porównaj widok przed i po zdarzeniu. Sprawdź obsługę zdarzenia i aktualizację stanu.';
    case 'js_console_output':
      return en
        ? 'Compare the order of logs, including spaces and letter case.'
        : 'Porównaj kolejność komunikatów, spacje i wielkość liter.';
    default:
      return (
        ex.hints[0] ||
        (en
          ? 'Trace one input by hand. Compare the returned value and type.'
          : 'Prześledź jedno wejście ręcznie. Porównaj zwróconą wartość i jej typ.')
      );
  }
}
