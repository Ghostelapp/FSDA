import { lessonNote } from '../data/lessonNotes';
import { Lesson } from '../types';
import { AppLanguage } from './i18n';
import { CURATED_BEGINNER_AIDS_EN } from '../locales/curriculumEn';

export type InlineToken =
  | { type: 'text'; content: string }
  | { type: 'bold'; content: string }
  | { type: 'code'; content: string; category: 'html' | 'css' | 'cli' | 'js' | 'general' };

export type TheoryBlock =
  | { type: 'heading'; title: string }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'ordered_list'; items: { number: string; title?: InlineToken[]; body: InlineToken[] }[] }
  | { type: 'unordered_list'; items: InlineToken[][] }
  | { type: 'code_block'; language: string; code: string };

export interface GlossaryItem {
  term: string;
  simpleDefinition: string;
}

export interface TheoryTopicSection {
  index: number;
  id: string;
  title: string;
  blocks: TheoryBlock[];
}

export interface BeginnerLessonAid {
  difficultyLabel: 'Start od Zera' | 'Podstawy' | 'Średniozaawansowany' | 'Zaawansowany';
  displayDifficultyLabel: string;
  difficultySummary: string;
  analogyTitle: string;
  analogyText: string;
  keyTakeaways: string[];
  glossary: GlossaryItem[];
  exerciseWalkthrough: string[];
}

export function classifyCodeCategory(snippet: string): 'html' | 'css' | 'cli' | 'js' | 'general' {
  const trimmed = snippet.trim();
  if (
    (trimmed.startsWith('<') && trimmed.endsWith('>')) ||
    trimmed.startsWith('&lt;') ||
    trimmed.startsWith('<!')
  ) {
    return 'html';
  }
  if (
    trimmed.startsWith('git ') ||
    trimmed.startsWith('npm ') ||
    trimmed.startsWith('npx ') ||
    trimmed.startsWith('cd ') ||
    trimmed.startsWith('ls') ||
    trimmed.startsWith('mkdir ') ||
    trimmed.startsWith('docker ')
  ) {
    return 'cli';
  }
  if (
    trimmed.startsWith(':') ||
    trimmed.startsWith('@media') ||
    trimmed.startsWith('@keyframes') ||
    trimmed.startsWith('@import') ||
    trimmed.startsWith('@tailwind') ||
    trimmed.startsWith('.') && /^.[a-zA-Z_-]+$/.test(trimmed) && !trimmed.startsWith('.env') && !trimmed.startsWith('.git') ||
    /^(?:display|flex-direction|justify-content|align-items|grid-template|margin|padding|border|border-radius|box-sizing|background|color|font-size|line-height|position)\b/.test(trimmed) ||
    (trimmed.includes(':') && !trimmed.startsWith('http') && !trimmed.includes('://'))
  ) {
    return 'css';
  }
  if (
    trimmed.startsWith('const ') ||
    trimmed.startsWith('let ') ||
    trimmed.startsWith('var ') ||
    trimmed.startsWith('function ') ||
    trimmed.includes('=>') ||
    trimmed.includes('()') ||
    /^(?:console|document|window|localStorage|app|res|req|bcrypt|jwt|Promise|Object|Array|JSON|useState|useEffect|useContext|useMemo|useRef|useCallback|addEventListener|querySelector|fetch|requireRole)\b/.test(trimmed)
  ) {
    return 'js';
  }
  return 'general';
}

const PLAIN_CODE_PATTERN = new RegExp(
  [
    // 1. Paired short HTML/JSX tag with inner text (no nested < or >), e.g. <button type="submit">Wyślij</button>
    '<([a-zA-Z][a-zA-Z0-9-]*)(?:\\s+[^<>\\n]{1,70})?>[^<>\\n]{0,45}<\\/\\1>',
    // 2. DOCTYPE, closing tag, self-closing tag, or opening tag with optional attributes
    '<!DOCTYPE[^>\\n]{1,40}>|<\\/?[a-zA-Z][a-zA-Z0-9-]*(?:\\s+[^<>\\n]{1,80})?\\s*\\/?>',
    // 3. CSS at-rules & pseudo-classes/elements
    '@(?:media|keyframes|import|tailwind|layer)\\b|:(?:hover|focus|active|root|before|after|nth-child\\([^)]*\\))\\b',
    // 4. CSS declaration snippets like display: flex; or color: #2563eb;
    '\\b(?:display|flex-direction|justify-content|align-items|color|background|padding|margin|border|border-radius|font-size|line-height|position)\\s*:\\s*[a-zA-Z0-9#.%(),\\s-]{1,28};?',
    // 5. CLI commands (without swallowing single-letter Polish conjunctions like "i", "w", "z")
    '\\b(?:npm|npx|git|docker)\\s+[a-zA-Z0-9_.:/@-]+(?:\\s+(?:--?[a-zA-Z0-9_.-]+(?:=[^\\s,;)]+)?|@[a-zA-Z0-9_.-]+\\/[a-zA-Z0-9_.-]+|[a-zA-Z0-9_./-]{2,}))?',
    // 6. JS/TS dotted calls & React hooks (with optional (...) invocation)
    '\\b(?:console\\.(?:log|error|warn|table)|document\\.(?:querySelector|querySelectorAll|getElementById|createElement)|window\\.(?:localStorage|addEventListener)|localStorage\\.(?:getItem|setItem|removeItem)|res\\.(?:cookie|json|status|send)|req\\.(?:body|params|query|user)|app\\.(?:get|post|put|delete|use|listen)|bcrypt\\.(?:hash|compare)|jwt\\.(?:sign|verify)|Promise\\.(?:all|race)|JSON\\.(?:parse|stringify)|useState|useEffect|useContext|useMemo|useRef|useCallback|addEventListener|querySelector|requireRole)(?:\\([^()\\n]{0,45}\\))?',
    // 7. HTML attributes written as key="value" in prose
    '\\b(?:type|href|src|alt|id|class|for|name|value|placeholder|poster|width|height|action|method|rel|target|aria-[a-z-]+)="[^"\\n]{1,40}"',
    // 8. Config dotfiles & API paths
    '(?:\\.env(?:\\.local|\\.example)?|\\.gitignore|\\/api\\/[a-zA-Z0-9_/*-]+)',
  ].join('|'),
  'g'
);

const POLISH_WORD_CHAR = /[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ0-9_]/;

function tokenizePlainTextWithAutoCode(text: string, isBold: boolean): InlineToken[] {
  if (!text) return [];
  const result: InlineToken[] = [];
  let lastIndex = 0;

  PLAIN_CODE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = PLAIN_CODE_PATTERN.exec(text)) !== null) {
    const matched = match[0];
    const start = match.index;
    const end = start + matched.length;

    // Guard word-like matches (non-<, non-@, non-:, non-.) against Polish diacritic boundaries
    const startsLikeWord = /^[a-zA-Z]/.test(matched);
    const endsLikeWord = /[a-zA-Z0-9]$/.test(matched);
    const prevChar = start > 0 ? text[start - 1] : '';
    const nextChar = end < text.length ? text[end] : '';

    if ((startsLikeWord && prevChar && POLISH_WORD_CHAR.test(prevChar)) ||
        (endsLikeWord && nextChar && POLISH_WORD_CHAR.test(nextChar))) {
      continue;
    }

    // For dotfiles/API routes starting with . or /, require boundary before them (not inside e.g. file.env or https://foo.pl/api)
    if ((matched.startsWith('.') || matched.startsWith('/')) && prevChar && /[a-zA-Z0-9:/]/.test(prevChar)) {
      continue;
    }

    if (start > lastIndex) {
      const prefix = text.slice(lastIndex, start).replace(/\*([^*]+)\*/g, '$1').replace(/`/g, '');
      if (prefix) {
        result.push({ type: isBold ? 'bold' : 'text', content: prefix });
      }
    }

    result.push({
      type: 'code',
      content: matched,
      category: classifyCodeCategory(matched),
    });

    lastIndex = end;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex).replace(/\*([^*]+)\*/g, '$1').replace(/`/g, '');
    if (tail) {
      result.push({ type: isBold ? 'bold' : 'text', content: tail });
    }
  }

  return result;
}

/**
 * Parses inline markdown tokens (**bold**, `code`, nested **`code`**) AND
 * automatically detects HTML tags, CSS rules, CLI commands, and JS calls in plain text
 * so tags stand out clearly everywhere across lessons.
 */
export function parseInlineTokens(rawText: string): InlineToken[] {
  if (!rawText) return [];

  // Normalize **`code`** or `**code**` into `code` so code badges render cleanly without literal backticks
  const normalized = rawText
    .replace(/\*\*`([^`]+)`\*\*/g, '`$1`')
    .replace(/`\*\*([^*]+)\*\*`/g, '`$1`');

  const parts = normalized.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((p) => p.length > 0);
  const tokens: InlineToken[] = [];

  for (const part of parts) {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const content = part.slice(1, -1).replace(/`/g, '');
      tokens.push({
        type: 'code',
        content,
        category: classifyCodeCategory(content),
      });
    } else if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2);
      if (inner.includes('`')) {
        const subParts = inner.split(/(`[^`]+`)/g).filter((sp) => sp.length > 0);
        for (const sp of subParts) {
          if (sp.startsWith('`') && sp.endsWith('`') && sp.length >= 2) {
            const codeContent = sp.slice(1, -1).replace(/`/g, '');
            tokens.push({
              type: 'code',
              content: codeContent,
              category: classifyCodeCategory(codeContent),
            });
          } else {
            tokens.push(...tokenizePlainTextWithAutoCode(sp, true));
          }
        }
      } else {
        tokens.push(...tokenizePlainTextWithAutoCode(inner, true));
      }
    } else {
      tokens.push(...tokenizePlainTextWithAutoCode(part, false));
    }
  }

  return tokens;
}

/**
 * Parses lesson theoryMarkdown into structured visual blocks (headings, paragraphs,
 * numbered step cards, bullet lists, and fenced code blocks) even when lists use single line breaks (\n).
 */
export function parseTheoryBlocks(markdown: string): TheoryBlock[] {
  if (!markdown || !markdown.trim()) return [];

  const rawLines = markdown.replace(/\r\n/g, '\n').split('\n');

  const blocks: TheoryBlock[] = [];
  let currentOrdered: { number: string; title?: InlineToken[]; body: InlineToken[] }[] = [];
  let currentUnordered: InlineToken[][] = [];
  let currentParagraphLines: string[] = [];
  let inCodeBlock = false;
  let codeBlockLang = 'bash';
  let codeBlockLines: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const joined = currentParagraphLines.join(' ');
      blocks.push({
        type: 'paragraph',
        tokens: parseInlineTokens(joined),
      });
      currentParagraphLines = [];
    }
  };

  const flushOrdered = () => {
    if (currentOrdered.length > 0) {
      blocks.push({
        type: 'ordered_list',
        items: currentOrdered,
      });
      currentOrdered = [];
    }
  };

  const flushUnordered = () => {
    if (currentUnordered.length > 0) {
      blocks.push({
        type: 'unordered_list',
        items: currentUnordered,
      });
      currentUnordered = [];
    }
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (!inCodeBlock) {
        flushParagraph();
        flushOrdered();
        flushUnordered();
        inCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim() || 'javascript';
        codeBlockLines = [];
      } else {
        inCodeBlock = false;
        blocks.push({
          type: 'code_block',
          language: codeBlockLang,
          code: codeBlockLines.join('\n'),
        });
        codeBlockLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(rawLine);
      continue;
    }

    const line = trimmed;
    if (!line) {
      flushParagraph();
      flushOrdered();
      flushUnordered();
      continue;
    }

    // Check if standalone bold section header, e.g. "**1. Czym jest algorytm?**" or "### Nagłówek"
    const headingMatch =
      line.match(/^\*\*(\d+\.\s+[^*]+)\*\*:?$/) ||
      line.match(/^#{1,3}\s+(.+)$/);

    if (headingMatch) {
      flushParagraph();
      flushOrdered();
      flushUnordered();
      blocks.push({
        type: 'heading',
        title: headingMatch[1].replace(/\*\*/g, '').trim(),
      });
      continue;
    }

    // Check if numbered list item: "1. **Title:** Description" or "1. Description"
    const orderedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      flushUnordered();
      const num = orderedMatch[1];
      const rest = orderedMatch[2];

      // Split optional lead-in bold title before colon or dash
      const colonSplit = rest.match(/^(\*\*[^*]+\*\*:?|\*\*`[^`]+`\*\*:?)\s*(.*)$/);
      if (colonSplit && colonSplit[2]) {
        const rawLead = colonSplit[1].replace(/:$/, '');
        currentOrdered.push({
          number: num,
          title: parseInlineTokens(rawLead),
          body: parseInlineTokens(colonSplit[2].replace(/^[:—–-]\s*/, '')),
        });
      } else {
        currentOrdered.push({
          number: num,
          body: parseInlineTokens(rest),
        });
      }
      continue;
    }

    // Check if unordered list item: "- item" or "* item"
    const unorderedMatch = line.match(/^[-•]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      flushOrdered();
      currentUnordered.push(parseInlineTokens(unorderedMatch[1]));
      continue;
    }

    // Otherwise regular paragraph line
    flushOrdered();
    flushUnordered();
    currentParagraphLines.push(line);
  }

  flushParagraph();
  flushOrdered();
  flushUnordered();

  return blocks;
}

const CURATED_BEGINNER_AIDS: Record<
  string,
  {
    analogyTitle: string;
    analogyText: string;
    glossary: GlossaryItem[];
  }
> = {
  'fund-1': {
    analogyTitle: 'Wyobraź sobie wizytę w restauracji',
    analogyText:
      'Przeglądarka (np. Chrome) to Ty siedzący przy stoliku. Serwer to kuchnia na zapleczu. Kiedy wpisujesz adres strony, wysyłasz kelnera (protokół HTTP) z zamówieniem (Request). Kuchnia przygotowuje danie i odsyła kelnera z gotowym talerzem — czyli stroną HTML, którą widzisz na ekranie (Response 200 OK). Jeśli poprosisz o danie, którego nie ma w karcie, kelner wróci z informacją „404 Nie znaleziono”.',
    glossary: [
      { term: 'Klient (Przeglądarka)', simpleDefinition: 'Program na Twoim komputerze lub telefonie (np. Chrome, Safari), który wyświetla strony.' },
      { term: 'Serwer', simpleDefinition: 'Komputer działający 24/7 w internecie, który przechowuje pliki strony i wysyła je na żądanie.' },
      { term: 'HTTP / HTTPS', simpleDefinition: 'Język, w jakim przeglądarka rozmawia z serwerem (literka S oznacza bezpieczne, szyfrowane połączenie).' },
      { term: 'Kod 200 i 404', simpleDefinition: '200 oznacza „Wszystko działa, oto strona”, a 404 oznacza „Taka podstrona nie istnieje”.' },
    ],
  },
  'fund-2': {
    analogyTitle: 'Algorytm to po prostu przepis kulinarny',
    analogyText:
      'Komputer nie potrafi się domyślać — wykonuje dokładnie to, co napiszesz, krok po kroku, jak przepis na naleśniki. Zmienna w pamięci RAM to podpisane pudełko na półce (np. pudełko z napisem „wiek” i włożoną do środka karteczką „20”). Warunek „if” to zwykłe pytanie: „Jeśli masz co najmniej 18 lat, wejdź do środka”.',
    glossary: [
      { term: 'Algorytm', simpleDefinition: 'Lista prostych kroków prowadzących od problemu do wyniku (jak instrukcja składania mebli).' },
      { term: 'Zmienna (const / let)', simpleDefinition: 'Nazwane pudełko w pamięci komputera, w którym przechowujemy liczbę lub tekst.' },
      { term: 'Warunek if (...) ', simpleDefinition: 'Instrukcja „Jeżeli to prawda, wykonaj kod w klamrach { ... }”.' },
      { term: 'console.log(...)', simpleDefinition: 'Polecenie, które wypisuje wiadomość tekstową w okienku podglądu programisty.' },
    ],
  },
  'html-1': {
    analogyTitle: 'Szkielet HTML to koperta z adresem (<head>) i list w środku (<body>)',
    analogyText:
      'Wyobraź sobie wysyłanie tradycyjnego listu. Niewidoczna dla czytelnika metryczka na kopercie (znaczek, kod pocztowy i tytuł listu) to sekcja <head>. Natomiast kartka papieru włożona do środka koperty — czyli wszystko, co odbiorca wyjmuje i czyta oczami — to sekcja <body>.',
    glossary: [
      { term: '<!DOCTYPE html>', simpleDefinition: 'Pierwsza linijka mówiąca przeglądarce: „To jest nowoczesna strona HTML5”.' },
      { term: '<head> (Głowa)', simpleDefinition: 'Niewidoczne ustawienia strony — np. tytuł karty u góry przeglądarki (<title>).' },
      { term: '<body> (Ciało)', simpleDefinition: 'Widoczna część strony! Wszystko, co tu wpiszesz (<h1>, <p>, zdjęcia), pojawi się na ekranie.' },
      { term: '<title>', simpleDefinition: 'Nazwa wyświetlana na pasku karty w przeglądarce oraz w wynikach Google.' },
    ],
  },
  'html-7': {
    analogyTitle: 'Strona internetowa jak pierwsza strona w gazecie',
    analogyText:
      'Wyobraź sobie gazetę, w której cały tekst ma identyczną czcionkę — nikt by jej nie przeczytał! Dlatego w HTML używamy jednego dużego tytułu na górze (<h1>), mniejszego podtytułu (<h2>), zwykłych akapitów tekstu (<p>) oraz pogrubień najważniejszych słów (<strong>). Każdy znacznik otwieramy <p> i na końcu zamykamy ukośnikiem </p>.',
    glossary: [
      { term: '<h1> oraz <h2>', simpleDefinition: 'Nagłówki: <h1> to największy główny tytuł strony, a <h2> to mniejszy podtytuł.' },
      { term: '<p> (Akapit)', simpleDefinition: 'Zwykły akapit tekstu (od ang. paragraph) z automatycznym odstępem.' },
      { term: '<strong>', simpleDefinition: 'Pogrubia ważne słowo wewnątrz zdania, np. <strong>HTML</strong>.' },
      { term: 'Domknięcie </...>', simpleDefinition: 'Każdy otwarty znacznik (np. <p>) zamykamy na końcu ukośnikiem (</p>).' },
    ],
  },
  'html-8': {
    analogyTitle: 'Lista zakupów (<ul>), przepis kulinarny (<ol>) i drogowskaz (<a href>)',
    analogyText:
      'Kiedy idziesz do sklepu, kolejność produktów na kartce nie ma znaczenia — to lista z kropkami (<ul>). Kiedy jednak pieczesz ciasto, musisz wykonać krok 1, potem krok 2 i krok 3 — to lista ponumerowana (<ol>). W obu listach każdy pojedynczy wiersz wkładamy w znacznik <li>. A znacznik <a href="..."> działa jak drogowskaz: po kliknięciu przenosi Cię pod wskazany adres!',
    glossary: [
      { term: '<ul> (Kropki)', simpleDefinition: 'Lista wypunktowana (kropki) — gdy kolejność nie ma znaczenia.' },
      { term: '<ol> (Numery 1, 2, 3)', simpleDefinition: 'Lista ponumerowana — przeglądarka sama nada numery 1, 2, 3.' },
      { term: '<li> (Podpunkt)', simpleDefinition: 'Pojedyncza pozycja na liście (wiersz wewnątrz <ul> lub <ol>).' },
      { term: '<a href="adres">', simpleDefinition: 'Klikalny link — w cudzysłowie po href= wpisujemy dokąd ma prowadzić.' },
    ],
  },
  'html-4': {
    analogyTitle: 'Ramka na zdjęcie (<img>) z podpisem wystawowym (<figure> i <figcaption>)',
    analogyText:
      'Znacznik <img> działa jak ramka na zdjęcie powieszona w galerii: w dopisku src="..." podajesz skąd wziąć fotografię, a w alt="..." piszesz jedno zdanie opisu (na wypadek, gdyby zdjęcie się nie wczytało lub oglądała je osoba niewidoma). A gdy chcesz pod obrazkiem umieścić tabliczkę z podpisem jak w muzeum, otaczasz całość znacznikiem <figure> i podpisujesz w <figcaption>!',
    glossary: [
      { term: '<img src="..." alt="...">', simpleDefinition: 'Wstawia obrazek na stronę (nie wymaga osobnego znacznika zamykającego).' },
      { term: 'src oraz alt', simpleDefinition: 'src to adres pliku ze zdjęciem, a alt to obowiązkowy opis słowny obrazka.' },
      { term: '<figure> i <figcaption>', simpleDefinition: '<figure> otacza zdjęcie wraz z jego podpisem umieszczonym w <figcaption>.' },
      { term: 'loading="lazy"', simpleDefinition: 'Przyspiesza stronę — pobiera zdjęcie dopiero wtedy, gdy użytkownik do niego przewinie.' },
    ],
  },
  'html-10': {
    analogyTitle: 'Narzędzia redaktora: zakreślacz (<mark>), cytat w ramce (<blockquote>) i czcionka maszynowa (<code>)',
    analogyText:
      'Kiedy uczysz się z podręcznika, najważniejsze hasła zaznaczasz żółtym zakreślaczem (<mark>), słowa wypowiadane z naciskiem piszesz pochyłym drukiem (<em>), a cytat znanego autora wycinasz w osobny blok z bocznym paskiem (<blockquote>). Z kolei <hr /> to pozioma kreska oddzielająca dwa wątki w zeszycie.',
    glossary: [
      { term: '<em> (Kursywa)', simpleDefinition: 'Pochyla tekst i nadaje słowu emocjonalny nacisk podczas czytania.' },
      { term: '<mark> (Zakreślacz)', simpleDefinition: 'Podświetla kluczowe słowo (domyślnie na żółto) jak zakreślacz w notatkach.' },
      { term: '<blockquote> i <code>', simpleDefinition: '<blockquote> wyróżnia dłuższy cytat, a <code> wyświetla fragment kodu komputerowego.' },
      { term: '<br /> oraz <hr />', simpleDefinition: '<br /> łamie pojedynczą linię tekstu, a <hr /> rysuje poziomą linię podziału.' },
    ],
  },
  'html-11': {
    analogyTitle: 'Centrala telefoniczna i drogowskazy: nowa karta, winda na piętro (#id) i szybki telefon (tel:)',
    analogyText:
      'Zwykły link przenosi Cię do innego pokoju. Dopisek target="_blank" otwiera drugie okno obok, żebyś nie zgubił aktualnej strony. Link z kratką href="#cennik" działa jak winda w tym samym budynku — zjeżdża od razu na piętro oznaczone tabliczką id="cennik". A przedrostki mailto: oraz tel: od razu otwierają pocztę lub wybierają numer na smartfonie!',
    glossary: [
      { term: 'target="_blank"', simpleDefinition: 'Otwiera kliknięty link w nowej karcie przeglądarki.' },
      { term: 'rel="noopener noreferrer"', simpleDefinition: 'Zabezpieczenie dodawane zawsze obok target="_blank" dla ochrony strony.' },
      { term: 'href="#sekcja" (Kotwica)', simpleDefinition: 'Przewija ekran do elementu posiadającego na tej samej stronie atrybut id="sekcja".' },
      { term: 'mailto: oraz tel:', simpleDefinition: 'Specjalne linki uruchamiające program pocztowy lub dzwonienie na telefonie.' },
    ],
  },
  'html-12': {
    analogyTitle: 'Tabela (<table>) jak przejrzysty arkusz kalkulacyjny z nagłówkiem i sumą na dole',
    analogyText:
      'Dobrze ułożona tabela przypomina fakturę lub arkusz w Excelu: na samej górze ma wyróżniony pasek z nazwami kolumn (<thead> i pogrubione <th>), w środku główne rzędy z pozycjami (<tbody> i komórki <td>), a na samym dole pasek podsumowania (<tfoot>), w którym napis „Razem” może rozciągać się na dwie kolumny dzięki colspan="2".',
    glossary: [
      { term: '<thead>, <tbody>, <tfoot>', simpleDefinition: 'Trzy części tabeli: górny nagłówek (thead), główne dane (tbody) i dolne podsumowanie (tfoot).' },
      { term: '<tr> (Table Row)', simpleDefinition: 'Pojedynczy poziomy wiersz (rząd) w tabeli.' },
      { term: '<th> vs <td>', simpleDefinition: '<th> to pogrubiona komórka tytułowa kolumny, a <td> to zwykła komórka z danymi.' },
      { term: 'colspan="2"', simpleDefinition: 'Łączy dwie sąsiednie komórki w poziomie w jedną szerszą komórkę.' },
    ],
  },
  'html-13': {
    analogyTitle: 'Rozbudowana ankieta: rozwijane menu (<select>), duże pole na opis (<textarea>) i pola wyboru',
    analogyText:
      'Gdy wypełniasz ankietę w sklepie internetowym, kraj wybierasz z rozwijanej listy (<select> z opcjami <option>), uwagi dla kuriera wpisujesz w dużym wieloliniowym okienku (<textarea>), metodę płatności zaznaczasz kółkiem jednokrotnego wyboru (radio), a zgodę na regulamin kwadratowym okienkiem (checkbox).',
    glossary: [
      { term: '<select> i <option>', simpleDefinition: 'Tworzy rozwijaną listę wyboru (<select>), w której każda pozycja to osobny <option>.' },
      { term: '<textarea>', simpleDefinition: 'Duże, wieloliniowe pole tekstowe na dłuższą wiadomość lub komentarz.' },
      { term: 'checkbox vs radio', simpleDefinition: 'checkbox pozwala zaznaczyć wiele opcji naraz, a radio tylko jedną opcję z grupy.' },
      { term: 'minlength="10"', simpleDefinition: 'Wbudowana walidacja pilnująca, by użytkownik wpisał co najmniej 10 znaków.' },
    ],
  },
  'html-14': {
    analogyTitle: 'Szuflada na kliknięcie (<details> i <summary>) oraz okno w ścianie (<iframe>)',
    analogyText:
      'Znacznik <details> działa jak szufladka z uchwytem (<summary>): dopóki nie klikniesz w uchwyt z pytaniem, odpowiedź w środku jest schowana i nie zajmuje miejsca na ekranie! Z kolei <iframe> to okienko wycięte w ścianie Twojej strony, przez które widać np. interaktywną mapę Google.',
    glossary: [
      { term: '<details> i <summary>', simpleDefinition: 'Tworzy rozwijany po kliknięciu akordeon (np. pytanie i odpowiedź FAQ) bez użycia JavaScriptu.' },
      { term: '<dialog>', simpleDefinition: 'Natywne wyskakujące okienko modalne wbudowane w standard HTML5.' },
      { term: '<iframe src="..." title="...">', simpleDefinition: 'Osadza na stronie zewnętrzny element (np. mapę Google lub film z YouTube).' },
    ],
  },
  'html-15': {
    analogyTitle: 'Inteligentny magazyn zdjęć (<picture> + srcset)',
    analogyText:
      'Wyobraź sobie sklep z plakatami: klientowi w kieszeni (smartfon) nie wręczasz dwumetrowego billboardu, lecz poręczną wersję w ultralekkim formacie WebP/AVIF. <picture> i srcset robią to automatycznie w przeglądarce.',
    glossary: [
      { term: '<picture> i <source>', simpleDefinition: 'Pozwalają serwować lżejsze formaty AVIF/WebP lub różne kadry zależnie od szerokości ekranu.' },
      { term: 'srcset i sizes', simpleDefinition: 'Informują przeglądarkę o dostępnych rozmiarach pliku i szerokości miejsca w układzie.' },
      { term: 'fetchpriority="high"', simpleDefinition: 'Sygnał dla przeglądarki, by główny obraz Hero (LCP) pobrała jako pierwszy.' },
    ],
  },
  'html-16': {
    analogyTitle: 'Klawiatura szyta na miarę (inputmode) i żywy kalkulator (<output>)',
    analogyText:
      'Kiedy wpisujesz kod pocztowy na telefonie, nie chcesz szukać cyfr na małej klawiaturze QWERTY — inputmode="numeric" podsuwa dużą klawiaturę cyfrową, pattern pilnuje formatu, a <output> czytelnie pokazuje wynik wyliczeń.',
    glossary: [
      { term: '<datalist>', simpleDefinition: 'Lista podpowiedzi podpięta przez list="id" do <input>, która wciąż pozwala wpisać własny tekst.' },
      { term: 'inputmode="numeric"', simpleDefinition: 'Otwiera mobilną klawiaturę cyfrową bez wad pola type="number".' },
      { term: '<output>', simpleDefinition: 'Semantyczny znacznik pokazujący wyliczony wynik w formularzu.' },
    ],
  },
  'html-17': {
    analogyTitle: 'Wyskakująca karteczka na samej górze (popover) i zamrożone tło (inert)',
    analogyText:
      'Popover działa jak karteczka samoprzylepna przyklejona na wierzchu biurka (Top Layer) — nic jej nie zasłoni, a jedno kliknięcie obok od razu ją zdejmuje. Z kolei <template> to gotowa pieczątka czekająca w szufladzie, a inert zamraża klikanie w tło.',
    glossary: [
      { term: 'popover i popovertarget', simpleDefinition: 'Natywne panele i menu wyskakujące bez JavaScriptu i bez walki z z-index.' },
      { term: '<template>', simpleDefinition: 'Niewidoczny szablon HTML gotowy do szybkiego klonowania w DOM.' },
      { term: 'inert', simpleDefinition: 'Wyłącza kliknięcia, fokus klawiatury i czytniki ekranu dla wybranej sekcji.' },
    ],
  },
  'html-18': {
    analogyTitle: 'Lektor statusu (aria-live) i wizytówka dla robotów Google (JSON-LD)',
    analogyText:
      'aria-live="polite" to uprzejmy asystent, który odczytuje osobie niewidomej napis „Zapisano!” bez przerywania w pół słowa. Natomiast blok JSON-LD to uporządkowana karta katalogowa, z której Google od razu rozumie, że strona jest kursem lub artykułem.',
    glossary: [
      { term: 'aria-live="polite"', simpleDefinition: 'Ogłasza czytnikom ekranu dynamiczne zmiany statusu w przyjazny sposób.' },
      { term: 'application/ld+json', simpleDefinition: 'Format danych strukturalnych Schema.org wspierający rozszerzone wyniki Google.' },
      { term: 'rel="noopener noreferrer"', simpleDefinition: 'Zabezpiecza linki otwierane w nowej karcie przed przejęciem window.opener.' },
    ],
  },
  'html-9': {
    analogyTitle: 'Kartonowe pudełko przeprowadzkowe (<div>) i żółty zakreślacz (<span>)',
    analogyText:
      'Wyobraź sobie przeprowadzkę: <div> to duże kartonowe pudełko, do którego wkładasz kilka rzeczy naraz (np. tytuł produktu, opis i przycisk), a na pudełku przyklejasz naklejkę z nazwą class="karta". Natomiast <span> to żółty flamaster-zakreślacz, którym zaznaczasz jedno słowo lub cenę w środku zdania, bez rozbijania tekstu na osobne pudełka.',
    glossary: [
      { term: '<div> (Pudełko blokowe)', simpleDefinition: 'Grupuje kilka elementów w jeden blok i zawsze zaczyna się od nowej linii.' },
      { term: '<span> (W linii tekstu)', simpleDefinition: 'Otacza pojedyncze słowo lub kwotę wewnątrz zdania, by nadać mu np. inny kolor.' },
      { term: 'class="nazwa"', simpleDefinition: 'Etykieta wielokrotnego użytku — pozwala nadać ten sam wygląd wielu pudełkom.' },
      { term: 'id="unikalna-nazwa"', simpleDefinition: 'Unikalny identyfikator (jak PESEL) dla jednego konkretnego elementu na stronie.' },
    ],
  },
  'html-2': {
    analogyTitle: 'Mieszkanie z podpisanymi pokojami (Kuchnia, Salon, Przedpokój)',
    analogyText:
      'Zamiast nazywać każde pomieszczenie w domu „Pokój nr 1, Pokój nr 2” (czyli same <div>), znacznie wygodniej nazwać je po imieniu: Przedpokój na górze (<header> i menu <nav>), duży Salon w środku (<main>) oraz Piwnica/Stopka na samym dole (<footer>). Wyglądają jak zwykłe pudełka, ale każdy od razu wie, co jest w środku!',
    glossary: [
      { term: '<header>', simpleDefinition: 'Górny pasek strony (zazwyczaj zawiera logo i główne menu).' },
      { term: '<nav>', simpleDefinition: 'Menu nawigacji z linkami do podstron.' },
      { term: '<main>', simpleDefinition: 'Główna, najważniejsza treść danej podstrony (występuje raz na stronie).' },
      { term: '<footer>', simpleDefinition: 'Stopka na samym dole strony (np. podpis autora i rok utworzenia).' },
    ],
  },
  'html-3': {
    analogyTitle: 'Formularz jak papierowy druk zamówienia na poczcie',
    analogyText:
      'Cała kartka papieru to znacznik <form>. Wydrukowany napis nad kratkami („Twoje imię:”) to <label>. Puste okienko, w które wpisujesz długopisem tekst, to <input>. A pieczątka i wrzucenie druku do skrzynki na końcu to przycisk <button type="submit">Wyślij</button>.',
    glossary: [
      { term: '<form>', simpleDefinition: 'Ramka otaczająca cały formularz (wszystkie pola i przycisk wysyłania).' },
      { term: '<label>', simpleDefinition: 'Podpis tekstowy nad polem mówiący użytkownikowi, co ma wpisać.' },
      { term: '<input type="email" required>', simpleDefinition: 'Okienko do wpisywania tekstu; słówko required pilnuje, by nie zostało puste.' },
      { term: '<button type="submit">', simpleDefinition: 'Przycisk zatwierdzający i wysyłający formularz.' },
    ],
  },
  'html-6': {
    analogyTitle: 'Telewizor z pilotem (<video controls>) i odtwarzacz muzyki (<audio controls>)',
    analogyText:
      'Sam znacznik <video> to ekran telewizora, ale dopiero dopisanie słówka controls daje użytkownikowi do ręki „pilota” z przyciskami Play, Pauza i Głośność. A dopisek poster="okladka.jpg" to ładna miniaturka wyświetlana na ekranie zanim widz naciśnie Play.',
    glossary: [
      { term: '<video controls>', simpleDefinition: 'Wbudowany odtwarzacz filmów z widocznym paskiem przycisków Play/Pauza.' },
      { term: '<audio controls>', simpleDefinition: 'Wbudowany odtwarzacz plików dźwiękowych (np. piosenek lub podcastów MP3).' },
      { term: 'controls', simpleDefinition: 'Włącza pasek sterowania (Play, czas trwania, głośność, pełny ekran).' },
      { term: 'poster="obrazek.jpg"', simpleDefinition: 'Miniaturka (okładka) wyświetlana na wideo przed kliknięciem Play.' },
    ],
  },
  'html-5': {
    analogyTitle: 'Wizytówka w katalogu Google (SEO) i lektor dla osób niewidomych (aria-label)',
    analogyText:
      'Znacznik <meta name="description"> to krótkie jednozdaniowe zaproszenie na szyldzie Twojego sklepu — Google wyświetla je w wynikach wyszukiwania pod tytułem strony. Natomiast aria-label="Zamknij" to głosowa podpowiedź dla osoby niewidomej, dzięki której wie ona, że przycisk ze znaczkiem „X” służy do zamknięcia okienka.',
    glossary: [
      { term: 'SEO', simpleDefinition: 'Dbanie o to, aby strona była dobrze opisana i wysoko wyświetlała się w wyszukiwarce Google.' },
      { term: '<meta name="description">', simpleDefinition: 'Krótki opis strony (1–2 zdania) wyświetlany w wynikach wyszukiwania Google.' },
      { term: 'Dostępność (WCAG / a11y)', simpleDefinition: 'Tworzenie stron tak, aby mogły z nich korzystać również osoby niewidome lub używające samej klawiatury.' },
      { term: 'aria-label="Opis"', simpleDefinition: 'Niewidoczny podpis głosowy dla czytników ekranu (np. na przycisku z samą ikonką).' },
    ],
  },
  'css-7': {
    analogyTitle: 'CSS to pędzel z farbą i wybór czcionki',
    analogyText:
      'Gdy masz już gotowy tekst w HTML, CSS pozwala nadać mu kolor i odpowiedni rozmiar. Zasada jest zawsze taka sama: najpierw piszesz nazwę elementu (np. h1 lub body), otwierasz nawias klamrowy { }, a w środku podajesz cechę i wartość po dwukropku, np. color: white; (kolor tekstu) lub background: blue; (kolor tła).',
    glossary: [
      { term: 'color', simpleDefinition: 'Zmienia kolor liter (tekstu), np. color: #2563eb;' },
      { term: 'background', simpleDefinition: 'Zmienia kolor tła pod elementem (lub ustawia płynne przejście kolorów — gradient).' },
      { term: 'font-size i line-height', simpleDefinition: 'font-size określa wielkość liter, a line-height odstęp między linijkami tekstu.' },
    ],
  },
  'css-6': {
    analogyTitle: 'Selektory CSS to adresowanie listu do konkretnego elementu',
    analogyText:
      'Na stronie masz dziesiątki przycisków i akapitów. Jak powiedzieć przeglądarce, że chcesz pokolorować tylko jeden wybrany przycisk? Nadajesz mu w HTML klasę (np. class="ważny-przycisk"), a w CSS zaczynasz nazwę od kropki (.ważny-przycisk { ... }). Dopisek :hover oznacza: „zmień kolor, gdy użytkownik najedzie na ten element myszką”.',
    glossary: [
      { term: '.klasa (z kropką)', simpleDefinition: 'Wybiera wszystkie elementy posiadające w HTML atrybut class="klasa".' },
      { term: ':hover', simpleDefinition: 'Styl, który włącza się w momencie najechania kursorem myszy na element.' },
      { term: 'px vs rem', simpleDefinition: 'px to sztywne piksele ekranu, a rem to elastyczna jednostka (1rem = standardowo 16 pikseli).' },
    ],
  },
  'css-1': {
    analogyTitle: 'Każdy element na stronie to pudełko na prezent (Box Model)',
    analogyText:
      'Wyobraź sobie zegarek zapakowany w pudełko. Sam zegarek to treść (Content). Gąbka ochronna wewnątrz pudełka wokół zegarka to odstęp wewnętrzny (Padding). Kartonowe ścianki pudełka to obramowanie (Border). A wolne miejsce na półce między tym pudełkiem a sąsiednim pudełkiem to margines zewnętrzny (Margin).',
    glossary: [
      { term: 'padding (do środka)', simpleDefinition: 'Odstęp wewnątrz pudełka — odsuwa tekst od krawędzi ramki.' },
      { term: 'border (ramka)', simpleDefinition: 'Widoczna linia obramowania wokół elementu, np. border: 1px solid gray;' },
      { term: 'margin (na zewnątrz)', simpleDefinition: 'Zewnętrzny odstęp odpychający od siebie sąsiednie elementy.' },
      { term: 'border-radius', simpleDefinition: 'Zaokrąglenie rogów pudełka (np. 12px daje ładnie zaokrągloną kartę).' },
    ],
  },
  'js-1': {
    analogyTitle: 'Zmienne w JavaScript to podpisane szufladki na dane',
    analogyText:
      'Gdy tworzysz grę lub sklep internetowy, program musi pamiętać imię gracza i liczbę jego punktów. Służą do tego zmienne: słowo const tworzy szufladkę ze stałą zawartością (np. imię użytkownika), a słowo let tworzy szufladkę, w której liczba może się zmieniać (np. licznik punktów XP).',
    glossary: [
      { term: 'const (stała)', simpleDefinition: 'Tworzy zmienną, której wartości nie zamierzamy później nadpisywać.' },
      { term: 'let (zmienna)', simpleDefinition: 'Tworzy zmienną, której wartość będzie się zmieniać (np. punkty = punkty + 10).' },
      { term: '=== (potrójne równa się)', simpleDefinition: 'Sprawdza, czy dwie wartości są sobie dokładnie równe.' },
      { term: 'console.log(...)', simpleDefinition: 'Wypisuje wartość zmiennej w okienku konsoli po prawej stronie edytora.' },
    ],
  },
  'js-6': {
    analogyTitle: 'Instrukcja if / else to rozwidlenie dróg z drogowskazem',
    analogyText:
      'Program komputerowy podejmuje decyzje dokładnie tak jak bramkarz przed wejściem: „JEŚLI (if) masz bilet — zapraszamy do środka, W PRZECIWNYM RAZIE (else) — musisz najpierw kupić bilet”. Warunek zawsze zapisujemy w zwykłych nawiasach ( ), a czynność do wykonania w nawiasach klamrowych { }.',
    glossary: [
      { term: 'if (warunek) { ... }', simpleDefinition: 'Wykonuje kod w klamrach tylko wtedy, gdy warunek w nawiasie jest prawdziwy.' },
      { term: 'else { ... }', simpleDefinition: 'Wykonuje się automatycznie, gdy warunek w if okazał się nieprawdziwy.' },
      { term: '>= oraz <=', simpleDefinition: 'Oznacza „większe lub równe” (>=) oraz „mniejsze lub równe” (<=).' },
    ],
  },
};

export function detectPrimaryExerciseTab(
  exercise: Lesson['interactiveExercise']
): 'html' | 'css' | 'js' {
  if (!exercise) {
    return 'html';
  }
  if (exercise.runtimeMode === 'react-tsx' || exercise.runtimeMode === 'typescript') {
    return 'js';
  }
  if (!exercise.rules || exercise.rules.length === 0) {
    return 'html';
  }
  const hasJsRule = exercise.rules.some(
    (r) =>
      r.ruleType.startsWith('js_') ||
      r.ruleType.startsWith('ts_') ||
      r.ruleType.startsWith('react_')
  );
  const hasCssRule = exercise.rules.some((r) => r.ruleType.startsWith('css_'));
  const hasHtmlRule = exercise.rules.some((r) => r.ruleType.startsWith('html_'));

  if (hasJsRule && !hasHtmlRule && !hasCssRule) return 'js';
  if (hasCssRule && !hasHtmlRule && !hasJsRule) return 'css';
  return 'html';
}

export function getBeginnerLessonAid(lesson: Lesson, language: AppLanguage = 'pl'): BeginnerLessonAid {
  const isVeryFirstSteps =
    lesson.moduleId === 1 ||
    lesson.id.startsWith('html-') ||
    (lesson.moduleId === 2 && lesson.order <= 4) ||
    (lesson.moduleId === 3 && lesson.order <= 3) ||
    (lesson.moduleId === 4 && lesson.order <= 3);

  const isBasicModule = lesson.moduleId <= 5;
  const isIntermediateModule = lesson.moduleId >= 6 && lesson.moduleId <= 10;

  const difficultyLabel: BeginnerLessonAid['difficultyLabel'] = isVeryFirstSteps
    ? 'Start od Zera'
    : isBasicModule
    ? 'Podstawy'
    : isIntermediateModule
    ? 'Średniozaawansowany'
    : 'Zaawansowany';

  const displayDifficultyLabel =
    language === 'en'
      ? difficultyLabel === 'Start od Zera'
        ? 'From Scratch'
        : difficultyLabel === 'Podstawy'
        ? 'Foundations'
        : difficultyLabel === 'Średniozaawansowany'
        ? 'Intermediate'
        : 'Advanced'
      : difficultyLabel;

  const difficultySummary =
    language === 'en'
      ? difficultyLabel === 'Start od Zera'
        ? 'Built for complete beginners starting from zero. Nothing needs to be memorized — lean on step-by-step hints anytime.'
        : difficultyLabel === 'Podstawy'
        ? 'Gentle introduction to core foundations. Every snippet can be copied or previewed with built-in hints.'
        : difficultyLabel === 'Średniozaawansowany'
        ? 'Combining previous building blocks into real components. Toggle hints or solution code whenever needed.'
        : 'Commercial production standard preparing you for engineering teams and technical interviews.'
      : difficultyLabel === 'Start od Zera'
      ? 'Lekcja stworzona dla osób zaczynających całkowicie od zera. Nie musisz nic pamiętać na pamięć — korzystaj z gotowych podpowiedzi krok po kroku.'
      : difficultyLabel === 'Podstawy'
      ? 'Łagodne wprowadzenie do praktycznych fundamentów. Każdy fragment kodu możesz skopiować lub podejrzeć w podpowiedziach.'
      : difficultyLabel === 'Średniozaawansowany'
      ? 'Łączymy poznane wcześniej klocki w prawdziwe komponenty. W razie trudności włącz podpowiedź lub wzorzec rozwiązania.'
      : 'Poziom komercyjny przygotowujący do pracy zespołowej i rozmów rekrutacyjnych.';

  const curated = language === 'en' ? CURATED_BEGINNER_AIDS_EN[lesson.id] : CURATED_BEGINNER_AIDS[lesson.id];

  const note = curated ?? lessonNote(lesson.id, language);

  const targetTab = detectPrimaryExerciseTab(lesson.interactiveExercise);
  const tabLabel =
    language === 'en'
      ? targetTab === 'js'
        ? 'script.js tab (JavaScript)'
        : targetTab === 'css'
        ? 'style.css tab (Stylesheet)'
        : 'index.html tab (HTML Markup)'
      : targetTab === 'js'
      ? 'zakładce script.js (JavaScript)'
      : targetTab === 'css'
      ? 'zakładce style.css (Arkusz stylów)'
      : 'zakładce index.html (Kod HTML)';

  const exerciseWalkthrough =
    language === 'en'
      ? [
          `Step 1 (Where to type?): Editor opened automatically on the ${tabLabel}. Task: ${lesson.interactiveExercise.task}`,
          ...(lesson.interactiveExercise.hints.length > 0
            ? lesson.interactiveExercise.hints.map((h, i) => `Step ${i + 2} (Hint): ${h}`)
            : []),
        ]
      : [
          `Krok 1 (Gdzie pisać?): Edytor otworzył się automatycznie na ${tabLabel}. Zadanie: ${lesson.interactiveExercise.task}`,
          ...(lesson.interactiveExercise.hints.length > 0
            ? lesson.interactiveExercise.hints.map((h, i) => `Krok ${i + 2} (Wskazówka): ${h}`)
            : []),
        ];

  return {
    difficultyLabel,
    displayDifficultyLabel,
    difficultySummary,
    analogyTitle: note?.analogyTitle ?? lesson.title,
    analogyText: note?.analogyText ?? lesson.summary,
    keyTakeaways: lesson.objectives,
    glossary: note?.glossary ?? [],
    exerciseWalkthrough,
  };
}

/**
 * Splits a flat list of TheoryBlocks into numbered, self-contained Topic Sections
 * (Karty Zagadnień) at each heading block so long lessons are broken into digestible cards.
 */
export function groupTheoryBlocksIntoSections(
  blocks: TheoryBlock[],
  fallbackTitle = 'Kluczowe zagadnienia'
): TheoryTopicSection[] {
  if (!blocks || blocks.length === 0) {
    return [];
  }

  const rawSections: { title: string; blocks: TheoryBlock[] }[] = [];
  let currentTitle = fallbackTitle;
  let currentBlocks: TheoryBlock[] = [];

  for (const block of blocks) {
    if (block.type === 'heading') {
      if (currentBlocks.length > 0) {
        rawSections.push({ title: currentTitle, blocks: currentBlocks });
        currentBlocks = [];
      }
      currentTitle = block.title.trim() || fallbackTitle;
    } else {
      currentBlocks.push(block);
    }
  }

  if (currentBlocks.length > 0) {
    rawSections.push({ title: currentTitle, blocks: currentBlocks });
  }

  return rawSections.map((sec, idx) => ({
    index: idx + 1,
    id: `temat-${idx + 1}`,
    title: sec.title,
    blocks: sec.blocks,
  }));
}

/**
 * Estimates total lesson completion time (reading theory + examples + interactive exercise).
 */
export function estimateLessonReadingMinutes(lesson: Pick<Lesson, 'theoryMarkdown' | 'codeExamples' | 'commonMistakes'>): number {
  const words = (lesson.theoryMarkdown || '').trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(2, Math.ceil(words / 140));
  const examplesMinutes = (lesson.codeExamples?.length || 0) * 2;
  const mistakesMinutes = Math.ceil((lesson.commonMistakes?.length || 0) * 1.5);
  const exerciseMinutes = 5;
  return readingMinutes + examplesMinutes + mistakesMinutes + exerciseMinutes;
}


