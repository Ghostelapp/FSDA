import type { PythonTestCase } from '../utils/pythonRunner';

export interface PythonModule {
  id: number;
  titlePl: string;
  titleEn: string;
  subtitlePl: string;
  subtitleEn: string;
  accent: string;
}

export interface PythonLessonQuiz {
  questionPl: string;
  questionEn: string;
  optionsPl: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationPl: string;
  explanationEn: string;
}

export interface PythonLesson {
  id: string;
  moduleId: number;
  order: number;
  titlePl: string;
  titleEn: string;
  subtitlePl: string;
  subtitleEn: string;
  minutes: number;
  difficulty: 'beginner' | 'intermediate' | 'project';
  xpReward: number;
  analogyPl: string;
  analogyEn: string;
  theoryPl: string[];
  theoryEn: string[];
  exampleCode: string;
  taskPl: string;
  taskEn: string;
  starterCode: string;
  solutionCode: string;
  hintsPl: string[];
  hintsEn: string[];
  tests: PythonTestCase[];
  quiz: PythonLessonQuiz;
}

export interface PythonPlaygroundPreset {
  id: string;
  titlePl: string;
  titleEn: string;
  code: string;
}

export const PYTHON_COURSE_MODULES: PythonModule[] = [
  {
    id: 1,
    titlePl: 'Podstawy Pythona',
    titleEn: 'Python Fundamentals',
    subtitlePl: 'Zmienne, typy danych, obliczenia i praca z tekstem',
    subtitleEn: 'Variables, data types, math operators, and strings',
    accent: 'text-sky-300',
  },
  {
    id: 2,
    titlePl: 'Decyzje i logika',
    titleEn: 'Decisions & Logic',
    subtitlePl: 'Instrukcje warunkowe, operatory logiczne i walidacja',
    subtitleEn: 'Conditionals, boolean logic, and input validation',
    accent: 'text-amber-300',
  },
  {
    id: 3,
    titlePl: 'Pętle i automatyzacja',
    titleEn: 'Loops & Automation',
    subtitlePl: 'Pętle for, while, break, continue i raporty',
    subtitleEn: 'For loops, while loops, break/continue, and totals',
    accent: 'text-emerald-300',
  },
  {
    id: 4,
    titlePl: 'Listy i kolekcje',
    titleEn: 'Lists & Collections',
    subtitlePl: 'Listy, wycinki, list comprehensions, krotki i zbiory',
    subtitleEn: 'Lists, slicing, comprehensions, tuples, and sets',
    accent: 'text-violet-300',
  },
  {
    id: 5,
    titlePl: 'Słowniki i struktury danych',
    titleEn: 'Dictionaries & Structured Data',
    subtitlePl: 'Pary klucz-wartość, zliczanie i koszyk zakupowy',
    subtitleEn: 'Key-value pairs, frequency counters, and shopping carts',
    accent: 'text-cyan-300',
  },
  {
    id: 6,
    titlePl: 'Funkcje i projekt końcowy',
    titleEn: 'Functions & Capstone',
    subtitlePl: 'Własne funkcje, lambda, sortowanie i analizator budżetu',
    subtitleEn: 'Reusable functions, lambdas, sorting, and budget analyzer',
    accent: 'text-rose-300',
  },
];

export const PYTHON_COURSE_LESSONS: PythonLesson[] = [
  // =========================================================================
  // MODULE 1: PODSTAWY PYTHONA
  // =========================================================================
  {
    id: 'py-1-1',
    moduleId: 1,
    order: 1,
    titlePl: 'Zmienne, print() i f-stringi',
    titleEn: 'Variables, print(), and f-strings',
    subtitlePl: 'Pierwszy działający skrypt w Pythonie i formatowanie tekstu.',
    subtitleEn: 'Your first Python script and clean string interpolation.',
    minutes: 8,
    difficulty: 'beginner',
    xpReward: 50,
    analogyPl:
      'Zmienna to podpisane pudełko w magazynie: na etykiecie piszesz nazwę (np. city), a do środka wkładasz wartość ("Warszawa"). f-string pozwala wkleić zawartość pudełka prosto w zdanie.',
    analogyEn:
      'A variable is a labeled box in a warehouse: the label is its name (like city) and the content is its value ("Warsaw"). An f-string drops that box value straight into a sentence.',
    theoryPl: [
      'W Pythonie nie piszesz let ani const — tworzysz zmienną samym przypisaniem: name = "Ola".',
      'Funkcja print(...) wypisuje wynik w konsoli. Możesz wywołać ją dowolną liczbę razy.',
      'f-string zaczyna się od litery f przed cudzysłowem i wstawia zmienne w nawiasach klamrowych: f"Cześć, {name}!".',
    ],
    theoryEn: [
      'Python needs no let or const — assign directly: name = "Ola".',
      'print(...) writes output to the terminal so you can inspect results immediately.',
      'Prefix a string with f to embed expressions inside curly braces: f"Hi, {name}!".',
    ],
    exampleCode: `user = "Marek"
level = 3
print(f"{user} ma poziom {level}")`,
    taskPl:
      'Utwórz zmienne course = "Python" oraz lessons = 18. Następnie stwórz zmienną summary z f-stringiem o treści "Kurs Python ma 18 lekcji" i wypisz ją funkcją print(summary).',
    taskEn:
      'Create variables course = "Python" and lessons = 18. Then build summary using an f-string equal to "Kurs Python ma 18 lekcji" and print(summary).',
    starterCode: `# Uzupełnij wartości zmiennych i f-string
course = "Python"
lessons = 0

summary = f""
print(summary)
`,
    solutionCode: `course = "Python"
lessons = 18

summary = f"Kurs {course} ma {lessons} lekcji"
print(summary)
`,
    hintsPl: [
      'Zmień wartość lessons z 0 na 18.',
      'Wpisz: summary = f"Kurs {course} ma {lessons} lekcji" i zostaw print(summary).',
    ],
    hintsEn: [
      'Change lessons from 0 to 18.',
      'Set summary = f"Kurs {course} ma {lessons} lekcji" and keep print(summary).',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Zmienna course ma wartość "Python"',
        labelEn: 'Variable course equals "Python"',
        assertExpr: 'course == "Python"',
      },
      {
        id: 't2',
        labelPl: 'Zmienna lessons ma wartość 18',
        labelEn: 'Variable lessons equals 18',
        assertExpr: 'lessons == 18',
      },
      {
        id: 't3',
        labelPl: 'Konsola wypisuje "Kurs Python ma 18 lekcji"',
        labelEn: 'Output prints "Kurs Python ma 18 lekcji"',
        expectedOutputExact: 'Kurs Python ma 18 lekcji',
      },
    ],
    quiz: {
      questionPl: 'Co wypisze kod: x = 7; print(f"Wynik: {x * 2}")?',
      questionEn: 'What does x = 7; print(f"Wynik: {x * 2}") print?',
      optionsPl: ['Wynik: {x * 2}', 'Wynik: 14', 'Wynik: 72', 'Błąd składni'],
      optionsEn: ['Wynik: {x * 2}', 'Wynik: 14', 'Wynik: 72', 'SyntaxError'],
      correctIndex: 1,
      explanationPl: 'W f-stringu wyrażenie w nawiasach klamrowych {x * 2} jest obliczane przed zamianą na tekst, więc 7 * 2 daje 14.',
      explanationEn: 'Inside an f-string, Python evaluates {x * 2} first, turning 7 * 2 into 14.',
    },
  },
  {
    id: 'py-1-2',
    moduleId: 1,
    order: 2,
    titlePl: 'Typy liczb i operatory matematyczne',
    titleEn: 'Numeric Types & Math Operators',
    subtitlePl: 'Dzielenie /, całkowite //, reszta % i potęgowanie **.',
    subtitleEn: 'Float division /, floor division //, modulo %, and exponent **.',
    minutes: 9,
    difficulty: 'beginner',
    xpReward: 50,
    analogyPl:
      'Dzielenie całkowite // mówi ile pełnych pudełek po 6 jajek zapakujesz z 20 sztuk (3), a operator modulo % podaje, ile jajek zostało luzem (2).',
    analogyEn:
      'Floor division // tells you how many full 6-egg cartons you can fill from 20 eggs (3), while modulo % tells you how many loose eggs remain (2).',
    theoryPl: [
      'int to liczby całkowite (42), a float to liczby zmiennoprzecinkowe (19.99).',
      'Operator / zawsze zwraca float (10 / 2 == 5.0), natomiast // obcina część ułamkową (10 // 3 == 3).',
      'Operator % zwraca resztę z dzielenia (10 % 3 == 1), a ** podnosi do potęgi (2 ** 3 == 8).',
      'round(kwota, 2) zaokrągla wynik finansowy do dwóch miejsc po przecinku.',
    ],
    theoryEn: [
      'int represents whole numbers (42), while float represents decimals (19.99).',
      '/ always returns a float (10 / 2 == 5.0), whereas // performs floor division (10 // 3 == 3).',
      '% returns the remainder (10 % 3 == 1), and ** raises to a power (2 ** 3 == 8).',
      'round(amount, 2) rounds currency values cleanly to two decimal places.',
    ],
    exampleCode: `total_minutes = 135
hours = total_minutes // 60
rem_minutes = total_minutes % 60
print(f"{hours}h {rem_minutes}m")`,
    taskPl:
      'Masz 145 minut kursu i rachunek net_price = 120 z podatkiem 23%. Oblicz pełne godziny (hours), pozostałe minuty (remaining_minutes) oraz kwotę brutto zaokrągloną do 2 miejsc (gross_price).',
    taskEn:
      'You have 145 course minutes and net_price = 120 with 23% tax. Compute full hours (hours), leftover minutes (remaining_minutes), and gross_price rounded to 2 decimal places.',
    starterCode: `total_minutes = 145
net_price = 120
vat_rate = 0.23

# Uzupełnij obliczenia używając //, % oraz round()
hours = 0
remaining_minutes = 0
gross_price = 0

print(f"{hours}h {remaining_minutes}m | {gross_price:.2f} PLN")
`,
    solutionCode: `total_minutes = 145
net_price = 120
vat_rate = 0.23

hours = total_minutes // 60
remaining_minutes = total_minutes % 60
gross_price = round(net_price * (1 + vat_rate), 2)

print(f"{hours}h {remaining_minutes}m | {gross_price:.2f} PLN")
`,
    hintsPl: [
      'Godziny to total_minutes // 60, a pozostałe minuty to total_minutes % 60.',
      'Kwota brutto to round(net_price * (1 + vat_rate), 2) — daje 147.6.',
    ],
    hintsEn: [
      'Use total_minutes // 60 for hours and total_minutes % 60 for remaining_minutes.',
      'Use round(net_price * (1 + vat_rate), 2) to get 147.6.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'hours wynosi 2',
        labelEn: 'hours equals 2',
        assertExpr: 'hours == 2',
      },
      {
        id: 't2',
        labelPl: 'remaining_minutes wynosi 25',
        labelEn: 'remaining_minutes equals 25',
        assertExpr: 'remaining_minutes == 25',
      },
      {
        id: 't3',
        labelPl: 'gross_price wynosi 147.6',
        labelEn: 'gross_price equals 147.6',
        assertExpr: 'gross_price == 147.6',
      },
    ],
    quiz: {
      questionPl: 'Jaki będzie wynik wyrażenia 17 // 5 + 17 % 5?',
      questionEn: 'What is the result of 17 // 5 + 17 % 5?',
      optionsPl: ['5', '6', '5.4', '3'],
      optionsEn: ['5', '6', '5.4', '3'],
      correctIndex: 0,
      explanationPl: '17 // 5 to 3, a reszta 17 % 5 to 2. Suma 3 + 2 = 5.',
      explanationEn: '17 // 5 is 3 and 17 % 5 is 2. Adding them gives 5.',
    },
  },
  {
    id: 'py-1-3',
    moduleId: 1,
    order: 3,
    titlePl: 'Napisy, metody tekstu i wycinanie (slicing)',
    titleEn: 'Strings, Text Methods & Slicing',
    subtitlePl: 'Czyszczenie danych wejściowych użytkownika za pomocą metod str.',
    subtitleEn: 'Cleaning messy user input with string methods and slices.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 60,
    analogyPl:
      'Slicing w Pythonie działa jak nożyczki z linijką: text[0:4] wycina dokładnie znaki od indeksu 0 aż do 4 (bez 4), a ujemny indeks -1 sięga po ostatni znak.',
    analogyEn:
      'Python slicing works like scissors with a ruler: text[0:4] cuts from index 0 up to (not including) 4, while negative index -1 grabs from the end.',
    theoryPl: [
      '.strip() usuwa przypadkowe spacje z początku i końca napisu.',
      '.lower(), .upper() i .title() zmieniają wielkość liter, a .replace(a, b) podmienia fragment.',
      'Wycinanie tekst[start:stop] zwraca podciąg, a tekst[::-1] odwraca napis.',
      'Metody można łączyć łańcuchowo: raw.strip().lower().',
    ],
    theoryEn: [
      '.strip() removes stray leading and trailing spaces.',
      '.lower(), .upper(), and .title() normalize casing; .replace(a, b) swaps substrings.',
      'Slicing text[start:stop] extracts a substring, and text[::-1] reverses it.',
      'Methods can be chained cleanly: raw.strip().lower().',
    ],
    exampleCode: `raw = "  PyThOn_DeV  "
clean = raw.strip().lower().replace("_", "-")
print(clean, clean[:6])`,
    taskPl:
      'Oczyść zmienną raw_tag = "   Python 3.12 Kurs   ": usuń spacje z brzegów, zamień litery na małe i zamień spacje na myślniki (zapisz w slug). Wytnij też pierwsze 6 znaków zmiennej slug do zmiennej prefix.',
    taskEn:
      'Clean raw_tag = "   Python 3.12 Kurs   ": trim outer spaces, lowercase it, and replace spaces with hyphens (store in slug). Also slice the first 6 characters of slug into prefix.',
    starterCode: `raw_tag = "   Python 3.12 Kurs   "

# Utwórz slug (np. "python-3.12-kurs") oraz prefix ("python")
slug = ""
prefix = ""

print(slug)
print(prefix)
`,
    solutionCode: `raw_tag = "   Python 3.12 Kurs   "

slug = raw_tag.strip().lower().replace(" ", "-")
prefix = slug[:6]

print(slug)
print(prefix)
`,
    hintsPl: [
      'Połącz metody: raw_tag.strip().lower().replace(" ", "-").',
      'Wytnij pierwsze 6 znaków za pomocą slug[:6].',
    ],
    hintsEn: [
      'Chain the methods: raw_tag.strip().lower().replace(" ", "-").',
      'Slice the first 6 characters with slug[:6].',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'slug ma wartość "python-3.12-kurs"',
        labelEn: 'slug equals "python-3.12-kurs"',
        assertExpr: 'slug == "python-3.12-kurs"',
      },
      {
        id: 't2',
        labelPl: 'prefix ma wartość "python"',
        labelEn: 'prefix equals "python"',
        assertExpr: 'prefix == "python"',
      },
      {
        id: 't3',
        labelPl: 'Wyjście konsoli zawiera gotowy slug',
        labelEn: 'Console output contains the clean slug',
        expectedOutputIncludes: 'python-3.12-kurs',
      },
    ],
    quiz: {
      questionPl: 'Co zwróci wyrażenie "Python"[1:4]?',
      questionEn: 'What does "Python"[1:4] return?',
      optionsPl: ['"Pyt"', '"yth"', '"ytho"', '"Pyth"'],
      optionsEn: ['"Pyt"', '"yth"', '"ytho"', '"Pyth"'],
      correctIndex: 1,
      explanationPl: 'Indeksowanie zaczyna się od 0: 0=P, 1=y, 2=t, 3=h. Górna granica 4 nie jest wliczana.',
      explanationEn: 'Indexing starts at 0: 0=P, 1=y, 2=t, 3=h. The stop index 4 is exclusive.',
    },
  },

  // =========================================================================
  // MODULE 2: DECYZJE I LOGIKA
  // =========================================================================
  {
    id: 'py-2-1',
    moduleId: 2,
    order: 4,
    titlePl: 'Instrukcje warunkowe if / elif / else',
    titleEn: 'Conditionals: if / elif / else',
    subtitlePl: 'Sterowanie przepływem programu przy pomocy wcięć.',
    subtitleEn: 'Branching program flow with clean indentation.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 60,
    analogyPl:
      'Blok if/elif/else przypomina bramki na lotnisku: pasażer przechodzi przez pierwszą bramkę, której warunek spełnia, a pozostałe są pomijane.',
    analogyEn:
      'An if/elif/else block works like airport security lanes: you enter the first lane whose condition you match, and skip the rest.',
    theoryPl: [
      'W Pythonie bloki kodu wyznaczają wcięcia (4 spacje) po dwukropku :, a nie nawiasy klamrowe.',
      'Porównania: == (równy), != (różny), >=, <=, >, <.',
      'elif sprawdza kolejny warunek tylko wtedy, gdy poprzednie były fałszywe.',
    ],
    theoryEn: [
      'Python defines blocks using a colon : and 4-space indentation rather than curly braces.',
      'Comparison operators: ==, !=, >=, <=, >, <.',
      'elif runs only if every earlier branch evaluated to False.',
    ],
    exampleCode: `temp = 24
if temp >= 25:
    label = "Gorąco"
elif temp >= 15:
    label = "Przyjemnie"
else:
    label = "Chłodno"
print(label)`,
    taskPl:
      'Napisz funkcję grade_score(score), która zwraca "A" dla wyniku >= 90, "B" dla >= 75, "C" dla >= 60, a w pozostałych przypadkach "F".',
    taskEn:
      'Write a function grade_score(score) returning "A" for >= 90, "B" for >= 75, "C" for >= 60, and "F" otherwise.',
    starterCode: `def grade_score(score):
    # Uzupełnij warunki if / elif / else
    if score >= 90:
        return "A"
    return "F"

print(grade_score(92), grade_score(80), grade_score(65), grade_score(40))
`,
    solutionCode: `def grade_score(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    elif score >= 60:
        return "C"
    else:
        return "F"

print(grade_score(92), grade_score(80), grade_score(65), grade_score(40))
`,
    hintsPl: [
      'Dodaj gałęzie elif score >= 75: return "B" oraz elif score >= 60: return "C".',
      'Sprawdź kolejność od najwyższego progu (90) w dół, inaczej 92 wpadłoby w >= 60.',
    ],
    hintsEn: [
      'Add elif score >= 75: return "B" and elif score >= 60: return "C".',
      'Check thresholds from highest (90) down so 92 matches "A" first.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'grade_score(95) zwraca "A" i grade_score(75) zwraca "B"',
        labelEn: 'grade_score(95) == "A" and grade_score(75) == "B"',
        assertExpr: 'grade_score(95) == "A" and grade_score(75) == "B"',
      },
      {
        id: 't2',
        labelPl: 'grade_score(60) zwraca "C" i grade_score(59) zwraca "F"',
        labelEn: 'grade_score(60) == "C" and grade_score(59) == "F"',
        assertExpr: 'grade_score(60) == "C" and grade_score(59) == "F"',
      },
    ],
    quiz: {
      questionPl: 'Dlaczego w Pythonie piszemy elif zamiast dwóch osobnych if przy przedziałach ocen?',
      questionEn: 'Why prefer elif over separate if statements for mutually exclusive ranges?',
      optionsPl: [
        'elif zatrzymuje sprawdzanie po pierwszym dopasowaniu',
        'Python nie pozwala na dwa if w jednej funkcji',
        'elif działa tylko dla liczb całkowitych',
        'Nie ma żadnej różnicy',
      ],
      optionsEn: [
        'elif stops evaluating once a branch matches',
        'Python forbids multiple if statements in one function',
        'elif only works with integers',
        'There is no difference at all',
      ],
      correctIndex: 0,
      explanationPl: 'Dzięki elif kolejne warunki nie wykonują się, gdy wcześniejszy okazał się prawdziwy — kod jest szybszy i unika nadpisywania wyniku.',
      explanationEn: 'elif skips remaining checks after the first match, preventing accidental overwrites.',
    },
  },
  {
    id: 'py-2-2',
    moduleId: 2,
    order: 5,
    titlePl: 'Operatory logiczne: and, or, not',
    titleEn: 'Boolean Logic: and, or, not',
    subtitlePl: 'Łączenie warunków czytelnie, jak w języku naturalnym.',
    subtitleEn: 'Combining rules cleanly using readable English keywords.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 60,
    analogyPl:
      'and to podwójny zamek (oba klucze muszą pasować), or to dwa wejścia do budynku (wystarczy jedno otwarte), a not odwraca prawdę na fałsz.',
    analogyEn:
      'and is a dual-key lock (both must turn), or is two open doors (either gets you in), and not flips True to False.',
    theoryPl: [
      'Python używa słów and, or, not zamiast symboli &&, ||, !.',
      'Możesz łączyć porównania w przedziały: 18 <= age <= 65.',
      'Wartości True i False zawsze zapisujemy wielką literą.',
    ],
    theoryEn: [
      'Python uses and, or, not instead of &&, ||, !.',
      'You can chain range comparisons directly: 18 <= age <= 65.',
      'Boolean literals True and False are always capitalized.',
    ],
    exampleCode: `has_ticket = True
is_vip = False
age = 20
can_enter = age >= 18 and (has_ticket or is_vip)
print(can_enter)`,
    taskPl:
      'Napisz funkcję can_get_discount(age, is_student, cart_total), która zwraca True, gdy koszyk wynosi co najmniej 200 LUB (użytkownik jest studentem i ma od 18 do 26 lat włącznie). W przeciwnym razie zwróć False.',
    taskEn:
      'Write can_get_discount(age, is_student, cart_total) returning True if cart_total >= 200 OR (is_student is True and 18 <= age <= 26). Otherwise return False.',
    starterCode: `def can_get_discount(age, is_student, cart_total):
    # Zwróć True jeśli cart_total >= 200 lub (is_student i 18 <= age <= 26)
    return False

print(can_get_discount(21, True, 80))
print(can_get_discount(35, False, 250))
print(can_get_discount(35, True, 80))
`,
    solutionCode: `def can_get_discount(age, is_student, cart_total):
    return cart_total >= 200 or (is_student and 18 <= age <= 26)

print(can_get_discount(21, True, 80))
print(can_get_discount(35, False, 250))
print(can_get_discount(35, True, 80))
`,
    hintsPl: [
      'Użyj nawiasów wokół warunku studenckiego: (is_student and 18 <= age <= 26).',
      'Całe wyrażenie możesz zwrócić w jednej linijce po return.',
    ],
    hintsEn: [
      'Group the student check with parentheses: (is_student and 18 <= age <= 26).',
      'Return the boolean expression directly without an extra if/else.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Student 21 lat z koszykiem 80 otrzymuje zniżkę',
        labelEn: '21-year-old student with cart 80 qualifies',
        assertExpr: 'can_get_discount(21, True, 80) == True',
      },
      {
        id: 't2',
        labelPl: 'Koszyk 250 daje zniżkę niezależnie od wieku',
        labelEn: 'Cart of 250 qualifies regardless of student status',
        assertExpr: 'can_get_discount(40, False, 250) == True',
      },
      {
        id: 't3',
        labelPl: 'Osoba 30 lat z koszykiem 90 nie otrzymuje zniżki',
        labelEn: '30-year-old with cart 90 does not qualify',
        assertExpr: 'can_get_discount(30, True, 90) == False',
      },
    ],
    quiz: {
      questionPl: 'Jaką wartość ma wyrażenie: not False and (5 > 10 or 3 == 3)?',
      questionEn: 'What does not False and (5 > 10 or 3 == 3) evaluate to?',
      optionsPl: ['True', 'False', 'None', 'Błąd'],
      optionsEn: ['True', 'False', 'None', 'Error'],
      correctIndex: 0,
      explanationPl: 'not False to True, a (5 > 10 or 3 == 3) daje True, więc True and True to True.',
      explanationEn: 'not False is True, and (False or True) is True, so True and True is True.',
    },
  },
  {
    id: 'py-2-3',
    moduleId: 2,
    order: 6,
    titlePl: 'Mini-projekt: Walidator hasła',
    titleEn: 'Mini-Project: Password Validator',
    subtitlePl: 'Łączymy długość tekstu, operator in oraz warunki logiczne.',
    subtitleEn: 'Combining string checks, membership (in), and clean validation.',
    minutes: 12,
    difficulty: 'project',
    xpReward: 75,
    analogyPl:
      'Dobry walidator działa jak lista kontrolna pilota przed startem — sprawdza po kolei konkretne reguły i od razu zwraca jasny status.',
    analogyEn:
      'A good validator acts like a pre-flight checklist: it checks each requirement clearly and returns an explicit status.',
    theoryPl: [
      'len(text) zwraca liczbę znaków w napisie.',
      'Operator in sprawdza, czy podciąg znajduje się w tekście (np. "!" in pwd).',
      'Metoda .isdigit() sprawdza czy znak jest cyfrą, a any(...) testuje czy choć jeden element spełnia warunek.',
    ],
    theoryEn: [
      'len(text) returns the character count of a string.',
      'The in operator tests membership (for example, "!" in pwd).',
      '.isdigit() checks for numeric characters, and any(...) checks if at least one item matches.',
    ],
    exampleCode: `pwd = "Python2026"
has_digit = any(ch.isdigit() for ch in pwd)
print(len(pwd) >= 8, has_digit)`,
    taskPl:
      'Napisz funkcję check_password(pwd), która zwraca "strong" jeśli hasło ma co najmniej 8 znaków, zawiera choć jedną cyfrę i nie zawiera spacji (" " not in pwd). W przeciwnym razie zwróć "weak".',
    taskEn:
      'Write check_password(pwd) returning "strong" when pwd has at least 8 characters, contains at least one digit, and has no spaces (" " not in pwd). Otherwise return "weak".',
    starterCode: `def check_password(pwd):
    has_length = len(pwd) >= 8
    has_digit = False
    no_spaces = True

    # Uzupełnij has_digit oraz no_spaces
    if has_length and has_digit and no_spaces:
        return "strong"
    return "weak"

print(check_password("Kurs2026"))
print(check_password("krotkie"))
`,
    solutionCode: `def check_password(pwd):
    has_length = len(pwd) >= 8
    has_digit = any(ch.isdigit() for ch in pwd)
    no_spaces = " " not in pwd

    if has_length and has_digit and no_spaces:
        return "strong"
    return "weak"

print(check_password("Kurs2026"))
print(check_password("krotkie"))
`,
    hintsPl: [
      'Sprawdź cyfrę przez: has_digit = any(ch.isdigit() for ch in pwd).',
      'Sprawdź brak spacji przez: no_spaces = " " not in pwd.',
    ],
    hintsEn: [
      'Check for a digit using: has_digit = any(ch.isdigit() for ch in pwd).',
      'Check for no spaces using: no_spaces = " " not in pwd.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: '"Python2026" jest oceniane jako "strong"',
        labelEn: '"Python2026" returns "strong"',
        assertExpr: 'check_password("Python2026") == "strong"',
      },
      {
        id: 't2',
        labelPl: 'Hasło bez cyfry lub ze spacją zwraca "weak"',
        labelEn: 'Missing digit or containing a space returns "weak"',
        assertExpr: 'check_password("BezCyfryHaslo") == "weak" and check_password("Haslo 2026") == "weak"',
      },
      {
        id: 't3',
        labelPl: 'Za krótkie hasło ("Py2026") zwraca "weak"',
        labelEn: 'Too short password ("Py2026") returns "weak"',
        assertExpr: 'check_password("Py2026") == "weak"',
      },
    ],
    quiz: {
      questionPl: 'Co zwraca wyrażenie "a" not in "Python"?',
      questionEn: 'What does "a" not in "Python" return?',
      optionsPl: ['True', 'False', '0', '"Python"'],
      optionsEn: ['True', 'False', '0', '"Python"'],
      correctIndex: 0,
      explanationPl: 'Litera "a" nie występuje w słowie "Python", więc operator not in zwraca True.',
      explanationEn: 'The letter "a" is absent from "Python", so not in evaluates to True.',
    },
  },

  // =========================================================================
  // MODULE 3: PĘTLE I AUTOMATYZACJA
  // =========================================================================
  {
    id: 'py-3-1',
    moduleId: 3,
    order: 7,
    titlePl: 'Pętla for i funkcja range()',
    titleEn: 'For Loops & range()',
    subtitlePl: 'Powtarzanie operacji bez kopiowania tego samego kodu.',
    subtitleEn: 'Repeating work cleanly without copy-pasting code.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 60,
    analogyPl:
      'Pętla for to taśma produkcyjna: podajesz jej listę elementów albo zakres range(1, 6), a ona wykonuje identyczną czynność na każdym kolejnym elemencie.',
    analogyEn:
      'A for loop is a conveyor belt: feed it a list or range(1, 6) and it runs the same step on every item in order.',
    theoryPl: [
      'range(5) generuje liczby 0, 1, 2, 3, 4 (bez górnej granicy).',
      'range(1, 11) generuje liczby od 1 do 10 włącznie, a range(0, 10, 2) skacze co 2.',
      'Operator += dodaje wartość do zmiennej kumulującej: total += n.',
    ],
    theoryEn: [
      'range(5) yields 0, 1, 2, 3, 4 (stop value is exclusive).',
      'range(1, 11) produces 1 through 10 inclusive, and range(0, 10, 2) steps by 2.',
      'Use += to accumulate totals cleanly: total += n.',
    ],
    exampleCode: `total = 0
for n in range(1, 6):
    total += n
print("Suma 1..5 =", total)`,
    taskPl:
      'Napisz funkcję sum_even(limit), która przy pomocy pętli for zsumuje wszystkie liczby parzyste od 1 do limit włącznie (np. sum_even(6) -> 2 + 4 + 6 = 12).',
    taskEn:
      'Write sum_even(limit) using a for loop to sum all even numbers from 1 up to limit inclusive (e.g., sum_even(6) -> 2 + 4 + 6 = 12).',
    starterCode: `def sum_even(limit):
    total = 0
    # Zsumuj parzyste liczby z zakresu 1..limit
    for n in range(1, limit + 1):
        pass
    return total

print(sum_even(6))
print(sum_even(10))
`,
    solutionCode: `def sum_even(limit):
    total = 0
    for n in range(1, limit + 1):
        if n % 2 == 0:
            total += n
    return total

print(sum_even(6))
print(sum_even(10))
`,
    hintsPl: [
      'Liczba n jest parzysta, gdy n % 2 == 0.',
      'Wewnątrz pętli zamień pass na: if n % 2 == 0: total += n.',
    ],
    hintsEn: [
      'A number n is even when n % 2 == 0.',
      'Replace pass with if n % 2 == 0: total += n.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'sum_even(6) zwraca 12',
        labelEn: 'sum_even(6) returns 12',
        assertExpr: 'sum_even(6) == 12',
      },
      {
        id: 't2',
        labelPl: 'sum_even(10) zwraca 30 oraz sum_even(1) zwraca 0',
        labelEn: 'sum_even(10) == 30 and sum_even(1) == 0',
        assertExpr: 'sum_even(10) == 30 and sum_even(1) == 0',
      },
    ],
    quiz: {
      questionPl: 'Ile liczb wygeneruje range(2, 10, 2)?',
      questionEn: 'How many numbers does range(2, 10, 2) produce?',
      optionsPl: ['4 (2, 4, 6, 8)', '5 (2, 4, 6, 8, 10)', '8', '3'],
      optionsEn: ['4 (2, 4, 6, 8)', '5 (2, 4, 6, 8, 10)', '8', '3'],
      correctIndex: 0,
      explanationPl: 'Górna granica 10 nie wchodzi do zakresu, więc dostajemy cztery liczby: 2, 4, 6 i 8.',
      explanationEn: 'The stop value 10 is excluded, yielding four values: 2, 4, 6, 8.',
    },
  },
  {
    id: 'py-3-2',
    moduleId: 3,
    order: 8,
    titlePl: 'Pętla while, break i continue',
    titleEn: 'While Loops, break, and continue',
    subtitlePl: 'Kontrolowanie pętli o nieznanej z góry liczbie kroków.',
    subtitleEn: 'Controlling loops when the iteration count depends on state.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 65,
    analogyPl:
      'while to termostat: grzeje tak długo, aż temperatura osiągnie cel. break to wyłącznik awaryjny, a continue pomija bieżący krok i przechodzi do następnego.',
    analogyEn:
      'while is a thermostat: it keeps running until a target is reached. break is the emergency stop, and continue skips straight to the next iteration.',
    theoryPl: [
      'while warunek: wykonuje się dopóki warunek jest prawdziwy — pamiętaj o zmianie licznika, by uniknąć nieskończonej pętli.',
      'break natychmiast przerywa pętlę.',
      'continue pomija resztę bieżącego obrotu i zaczyna kolejny.',
    ],
    theoryEn: [
      'while condition: repeats while True — always update state inside so it terminates.',
      'break exits the loop immediately.',
      'continue skips the rest of the current turn and moves to the next iteration.',
    ],
    exampleCode: `months = 0
savings = 100
while savings < 500:
    savings += 120
    months += 1
print("Miesięcy:", months)`,
    taskPl:
      'Napisz funkcję months_to_goal(start, monthly_save, goal), która w pętli while oblicza po ilu miesiącach oszczędności osiągną lub przekroczą goal. Jeśli start >= goal, zwróć 0.',
    taskEn:
      'Write months_to_goal(start, monthly_save, goal) using a while loop to count how many months it takes for savings to reach or exceed goal. Return 0 if start >= goal.',
    starterCode: `def months_to_goal(start, monthly_save, goal):
    balance = start
    months = 0
    # Uzupełnij pętlę while
    return months

print(months_to_goal(200, 150, 600))
print(months_to_goal(500, 100, 400))
`,
    solutionCode: `def months_to_goal(start, monthly_save, goal):
    balance = start
    months = 0
    while balance < goal:
        balance += monthly_save
        months += 1
    return months

print(months_to_goal(200, 150, 600))
print(months_to_goal(500, 100, 400))
`,
    hintsPl: [
      'Warunek pętli to while balance < goal:.',
      'W środku zwiększaj balance += monthly_save oraz months += 1.',
    ],
    hintsEn: [
      'Use while balance < goal: as the loop condition.',
      'Inside the loop, add monthly_save to balance and increment months by 1.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'months_to_goal(200, 150, 600) zwraca 3',
        labelEn: 'months_to_goal(200, 150, 600) returns 3',
        assertExpr: 'months_to_goal(200, 150, 600) == 3',
      },
      {
        id: 't2',
        labelPl: 'Gdy start >= goal, funkcja zwraca 0',
        labelEn: 'Returns 0 when start >= goal',
        assertExpr: 'months_to_goal(500, 100, 400) == 0 and months_to_goal(300, 50, 300) == 0',
      },
    ],
    quiz: {
      questionPl: 'Co robi instrukcja continue w pętli for?',
      questionEn: 'What does continue do inside a for loop?',
      optionsPl: [
        'Kończy całą pętlę na zawsze',
        'Pomija resztę bieżącej iteracji i przechodzi do następnego elementu',
        'Restartuje pętlę od zera',
        'Zatrzymuje cały program',
      ],
      optionsEn: [
        'Exits the entire loop permanently',
        'Skips the rest of the current iteration and advances to the next item',
        'Restarts the loop from the beginning',
        'Stops the entire program',
      ],
      correctIndex: 1,
      explanationPl: 'continue nie kończy pętli (od tego jest break), lecz przeskakuje do następnego elementu.',
      explanationEn: 'Unlike break, continue keeps looping and simply jumps to the next iteration.',
    },
  },
  {
    id: 'py-3-3',
    moduleId: 3,
    order: 9,
    titlePl: 'Automatyzacja: Analiza transakcji w pętli',
    titleEn: 'Automation: Scanning Transactions',
    subtitlePl: 'Filtrowanie dodatnich wpłat i zatrzymanie na błędzie danych.',
    subtitleEn: 'Summing valid deposits while skipping negatives or stopping on sentinel values.',
    minutes: 12,
    difficulty: 'intermediate',
    xpReward: 75,
    analogyPl:
      'Przetwarzanie strumienia wpłat przypomina kasjera skanującego paragon: ignorujesz błędne korekty (continue) i zamykasz kasę po sygnale końca zmiany (break).',
    analogyEn:
      'Scanning transactions is like a register clerk: skip invalid entries (continue) and close out when the end-of-shift marker appears (break).',
    theoryPl: [
      'W Pythonie pętla for item in lista: iteruje bezpośrednio po wartościach — bez ręcznego indeksu i.',
      'Możesz łączyć if + continue (pomiń element) oraz if + break (zakończ skanowanie).',
      'Zawsze sprawdzaj wartość pustą przez `if amount is None:` przed porównaniem `amount < 0`, ponieważ porównanie `None < 0` wyrzuca błąd `TypeError`.',
      'To klasyczny wzorzec ETL używany w skryptach analitycznych i backendzie.',
    ],
    theoryEn: [
      'for item in items: iterates directly over elements with no manual index counter.',
      'Combining if + continue and if + break keeps stream-processing code flat and readable.',
      'Always check `if amount is None:` before evaluating `amount < 0`, because comparing `None < 0` raises a `TypeError`.',
      'This is a core pattern in real data-cleaning and backend scripts.',
    ],
    exampleCode: `readings = [12, -5, 18, 0, 40]
valid_sum = 0
for value in readings:
    if value == 0:
        break
    if value < 0:
        continue
    valid_sum += value
print(valid_sum)`,
    taskPl:
      'Napisz funkcję sum_valid_sales(amounts), która sumuje dodatnie kwoty z listy amounts. Kwoty ujemne pomijaj (continue), a gdy napotkasz None — natychmiast przerwij pętlę (break) i zwróć zebraną sumę.',
    taskEn:
      'Write sum_valid_sales(amounts) that sums positive numbers in amounts. Skip negative numbers (continue), and stop immediately (break) if an item is None, returning the total so far.',
    starterCode: `def sum_valid_sales(amounts):
    total = 0
    for amount in amounts:
        # Przerwij na None, pomiń < 0, dodaj dodatnie
        pass
    return total

print(sum_valid_sales([100, -20, 50, None, 999]))
`,
    solutionCode: `def sum_valid_sales(amounts):
    total = 0
    for amount in amounts:
        if amount is None:
            break
        if amount < 0:
            continue
        total += amount
    return total

print(sum_valid_sales([100, -20, 50, None, 999]))
`,
    hintsPl: [
      'Najpierw sprawdź if amount is None: break (przed porównaniem amount < 0!).',
      'Potem dodaj if amount < 0: continue, a na końcu total += amount.',
    ],
    hintsEn: [
      'Check if amount is None: break first, before testing amount < 0.',
      'Then add if amount < 0: continue, followed by total += amount.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Zatrzymuje się na None i pomija ujemne: [100, -20, 50, None, 999] -> 150',
        labelEn: 'Stops at None and skips negatives: [100, -20, 50, None, 999] -> 150',
        assertExpr: 'sum_valid_sales([100, -20, 50, None, 999]) == 150',
      },
      {
        id: 't2',
        labelPl: 'Działa poprawnie bez None: [-10, 25, 75] -> 100',
        labelEn: 'Handles lists without None: [-10, 25, 75] -> 100',
        assertExpr: 'sum_valid_sales([-10, 25, 75]) == 100 and sum_valid_sales([None, 50]) == 0',
      },
    ],
    quiz: {
      questionPl: 'Dlaczego w Pythonie sprawdzamy None za pomocą `is None` zamiast `< 0` wcześniej?',
      questionEn: 'Why must we check `is None` before evaluating `amount < 0`?',
      optionsPl: [
        'Porównanie None < 0 wyrzuca TypeError',
        'None jest zawsze mniejsze od zera',
        'Python zamienia None na 0 automatycznie',
        'Nie ma znaczenia kolejność',
      ],
      optionsEn: [
        'Comparing None < 0 raises a TypeError',
        'None is always less than zero',
        'Python auto-converts None to 0',
        'Order does not matter',
      ],
      correctIndex: 0,
      explanationPl: 'Python nie porównuje typu None z liczbami — próba None < 0 kończy się wyjątkiem TypeError.',
      explanationEn: 'Python refuses to order None against numbers, raising TypeError on None < 0.',
    },
  },

  // =========================================================================
  // MODULE 4: LISTY I KOLEKCJE
  // =========================================================================
  {
    id: 'py-4-1',
    moduleId: 4,
    order: 10,
    titlePl: 'Listy, indeksowanie i metody .append()',
    titleEn: 'Lists, Indexing & .append()',
    subtitlePl: 'Przechowywanie uporządkowanych kolekcji danych.',
    subtitleEn: 'Storing, modifying, and slicing ordered collections.',
    minutes: 10,
    difficulty: 'beginner',
    xpReward: 65,
    analogyPl:
      'Lista w Pythonie to playlista: utwory mają kolejność (indeks 0, 1, 2...), możesz dopisywać nowe na koniec (.append), usuwać (.pop) albo brać ostatni element przez [-1].',
    analogyEn:
      'A Python list is a playlist: tracks sit in order (0, 1, 2...), you can append new ones, pop the last one, or grab the final track with [-1].',
    theoryPl: [
      'Listę tworzymy nawiasami kwadratowymi: tasks = ["HTML", "CSS"].',
      'tasks.append("Python") dopisuje element na koniec listy, a tasks[-1] zwraca ostatni element.',
      'Funkcje wbudowane len(), sum(), min(), max() działają na listach jednym wywołaniem.',
    ],
    theoryEn: [
      'Create lists with square brackets: tasks = ["HTML", "CSS"].',
      'tasks.append("Python") adds to the end, and tasks[-1] reads the last item.',
      'Built-ins len(), sum(), min(), and max() summarize lists in a single call.',
    ],
    exampleCode: `scores = [72, 85, 91]
scores.append(96)
avg = sum(scores) / len(scores)
print("Średnia:", avg, "Max:", max(scores))`,
    taskPl:
      'Masz listę prices = [49, 120, 80]. Dodaj do niej 151 metodą .append(), oblicz średnią cenę (average_price) oraz wyznacz najwyższą cenę (highest_price).',
    taskEn:
      'Start with prices = [49, 120, 80]. Append 151 using .append(), compute average_price, and find highest_price.',
    starterCode: `prices = [49, 120, 80]

# Dodaj 151 do prices, oblicz średnią i maksimum
average_price = 0
highest_price = 0

print(f"Średnia: {average_price}, Max: {highest_price}")
`,
    solutionCode: `prices = [49, 120, 80]
prices.append(151)

average_price = sum(prices) / len(prices)
highest_price = max(prices)

print(f"Średnia: {average_price}, Max: {highest_price}")
`,
    hintsPl: [
      'Wywołaj prices.append(151) zanim policzysz sum(prices).',
      'Średnia to sum(prices) / len(prices), a maksimum to max(prices).',
    ],
    hintsEn: [
      'Call prices.append(151) before computing sum(prices).',
      'Average is sum(prices) / len(prices) and highest is max(prices).',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Lista prices zawiera teraz 4 elementy i kończy się 151',
        labelEn: 'prices now has 4 items and ends with 151',
        assertExpr: 'len(prices) == 4 and prices[-1] == 151',
      },
      {
        id: 't2',
        labelPl: 'average_price wynosi 100.0',
        labelEn: 'average_price equals 100.0',
        assertExpr: 'average_price == 100.0',
      },
      {
        id: 't3',
        labelPl: 'highest_price wynosi 151',
        labelEn: 'highest_price equals 151',
        assertExpr: 'highest_price == 151',
      },
    ],
    quiz: {
      questionPl: 'Co zwraca nums[-2] dla listy nums = [10, 20, 30, 40]?',
      questionEn: 'What does nums[-2] return for nums = [10, 20, 30, 40]?',
      optionsPl: ['20', '30', '40', 'IndexError'],
      optionsEn: ['20', '30', '40', 'IndexError'],
      correctIndex: 1,
      explanationPl: 'Indeks -1 to ostatni element (40), więc -2 to przedostatni element (30).',
      explanationEn: 'Index -1 is the last item (40), so -2 is the second-to-last item (30).',
    },
  },
  {
    id: 'py-4-2',
    moduleId: 4,
    order: 11,
    titlePl: 'List Comprehensions — pythoniczny styl',
    titleEn: 'List Comprehensions — The Pythonic Way',
    subtitlePl: 'Tworzenie i filtrowanie nowych list w jednej czytelnej linijce.',
    subtitleEn: 'Transforming and filtering lists in one crisp expression.',
    minutes: 11,
    difficulty: 'intermediate',
    xpReward: 70,
    analogyPl:
      'List comprehension to ekspres do kawy w jednej maszynie: w jednym zapisie [wyrażenie for element in lista if warunek] jednocześnie filtrujesz i przekształcasz dane.',
    analogyEn:
      'A list comprehension is an all-in-one filter-and-transform pipeline: [expr for item in items if cond].',
    theoryPl: [
      'Składnia: [x * 2 for x in nums] tworzy nową listę z podwojonymi wartościami.',
      'Opcjonalny filtr if na końcu wybiera tylko pasujące elementy: [x for x in nums if x > 0].',
      'List comprehensions są krótsze i bardziej czytelne niż ręczne tworzenie pustej listy i .append().',
    ],
    theoryEn: [
      '[x * 2 for x in nums] builds a new list with every number doubled.',
      'Add a trailing if clause to filter: [x for x in nums if x > 0].',
      'Comprehensions are idiomatic Python and replace boilerplate append loops.',
    ],
    exampleCode: `names = ["  ala ", "JAN", "  ola"]
clean = [n.strip().title() for n in names]
print(clean)`,
    taskPl:
      'Napisz funkcję double_positives(numbers), która zwraca nową listę zawierającą podwojone (n * 2) wyłącznie dodatnie liczby z listy numbers (n > 0). Użyj list comprehension.',
    taskEn:
      'Write double_positives(numbers) returning a new list with only positive numbers (n > 0) doubled (n * 2) using a list comprehension.',
    starterCode: `def double_positives(numbers):
    # Zwróć list comprehension dla dodatnich liczb pomnożonych przez 2
    return []

print(double_positives([-4, 0, 3, 5, -1, 10]))
`,
    solutionCode: `def double_positives(numbers):
    return [n * 2 for n in numbers if n > 0]

print(double_positives([-4, 0, 3, 5, -1, 10]))
`,
    hintsPl: [
      'Schemat to [wyrażenie for n in numbers if warunek].',
      'Wpisz: return [n * 2 for n in numbers if n > 0].',
    ],
    hintsEn: [
      'Follow the template [expression for n in numbers if condition].',
      'Write: return [n * 2 for n in numbers if n > 0].',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'double_positives([-4, 0, 3, 5, -1, 10]) == [6, 10, 20]',
        labelEn: 'double_positives([-4, 0, 3, 5, -1, 10]) == [6, 10, 20]',
        assertExpr: 'double_positives([-4, 0, 3, 5, -1, 10]) == [6, 10, 20]',
      },
      {
        id: 't2',
        labelPl: 'Dla samych ujemnych zwraca pustą listę []',
        labelEn: 'Returns [] when no positive values exist',
        assertExpr: 'double_positives([-2, 0, -9]) == []',
      },
    ],
    quiz: {
      questionPl: 'Co wygeneruje [len(w) for w in ["py", "code", "ai"]]?',
      questionEn: 'What does [len(w) for w in ["py", "code", "ai"]] evaluate to?',
      optionsPl: ['[2, 4, 2]', '["py", "code", "ai"]', '[8]', '[1, 2, 3]'],
      optionsEn: ['[2, 4, 2]', '["py", "code", "ai"]', '[8]', '[1, 2, 3]'],
      correctIndex: 0,
      explanationPl: 'len("py")=2, len("code")=4, len("ai")=2, więc wynik to [2, 4, 2].',
      explanationEn: 'Each word is mapped to its character length: 2, 4, and 2.',
    },
  },
  {
    id: 'py-4-3',
    moduleId: 4,
    order: 12,
    titlePl: 'Zbiory (set) i usuwanie duplikatów',
    titleEn: 'Sets & Deduplication',
    subtitlePl: 'Błyskawiczne usuwanie powtórek i znajdowanie części wspólnych.',
    subtitleEn: 'Eliminating duplicates and finding common items cleanly.',
    minutes: 10,
    difficulty: 'intermediate',
    xpReward: 70,
    analogyPl:
      'Zbiór (set) to lista gości z pieczątką na ręku: nawet jeśli ktoś wejdzie trzy razy, w zbiorze figuruje dokładnie raz.',
    analogyEn:
      'A set is a guest list with unique badges: even if someone enters three times, they only appear once.',
    theoryPl: [
      'set(lista) usuwa wszystkie powtarzające się elementy.',
      'sorted(set(lista)) zwraca posortowaną listę unikalnych wartości.',
      'Zbiory świetnie sprawdzają część wspólną: set(a) & set(b).',
    ],
    theoryEn: [
      'set(items) removes all duplicate elements instantly.',
      'sorted(set(items)) gives you a sorted list of unique values.',
      'Sets make intersections effortless with set(a) & set(b).',
    ],
    exampleCode: `tags = ["python", "sql", "python", "api", "sql"]
unique_tags = sorted(set(tags))
print(unique_tags)`,
    taskPl:
      'Napisz dwie funkcje: unique_sorted(items) zwracającą posortowaną listę unikalnych elementów oraz common_skills(user_skills, job_skills) zwracającą posortowaną listę umiejętności wspólnych dla obu list.',
    taskEn:
      'Write unique_sorted(items) returning a sorted list of unique elements, and common_skills(user_skills, job_skills) returning a sorted list of skills present in both lists.',
    starterCode: `def unique_sorted(items):
    return []

def common_skills(user_skills, job_skills):
    return []

print(unique_sorted(["sql", "python", "sql", "git"]))
print(common_skills(["python", "git", "html"], ["python", "sql", "git"]))
`,
    solutionCode: `def unique_sorted(items):
    return sorted(set(items))

def common_skills(user_skills, job_skills):
    return sorted(set(user_skills) & set(job_skills))

print(unique_sorted(["sql", "python", "sql", "git"]))
print(common_skills(["python", "git", "html"], ["python", "sql", "git"]))
`,
    hintsPl: [
      'W unique_sorted użyj sorted(set(items)).',
      'W common_skills użyj przecięcia zbiorów: sorted(set(user_skills) & set(job_skills)).',
    ],
    hintsEn: [
      'In unique_sorted, return sorted(set(items)).',
      'In common_skills, intersect both sets and sort: sorted(set(user_skills) & set(job_skills)).',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'unique_sorted usuwa duplikaty i sortuje wynik',
        labelEn: 'unique_sorted deduplicates and sorts values',
        assertExpr: 'unique_sorted(["sql", "python", "sql", "git"]) == ["git", "python", "sql"]',
      },
      {
        id: 't2',
        labelPl: 'common_skills zwraca posortowaną część wspólną',
        labelEn: 'common_skills returns sorted intersection',
        assertExpr: 'common_skills(["python", "git", "html"], ["python", "sql", "git"]) == ["git", "python"]',
      },
    ],
    quiz: {
      questionPl: 'Jaki będzie wynik len(set([1, 2, 2, 3, 3, 3]))?',
      questionEn: 'What does len(set([1, 2, 2, 3, 3, 3])) return?',
      optionsPl: ['6', '3', '4', '1'],
      optionsEn: ['6', '3', '4', '1'],
      correctIndex: 1,
      explanationPl: 'Zbiór zachowuje tylko unikalne elementy {1, 2, 3}, więc jego długość wynosi 3.',
      explanationEn: 'The set keeps only unique values {1, 2, 3}, giving length 3.',
    },
  },

  // =========================================================================
  // MODULE 5: SŁOWNIKI I STRUKTURY DANYCH
  // =========================================================================
  {
    id: 'py-5-1',
    moduleId: 5,
    order: 13,
    titlePl: 'Słowniki (dict) i bezpieczne .get()',
    titleEn: 'Dictionaries & Safe .get()',
    subtitlePl: 'Modelowanie rekordów i profili jak obiekty JSON.',
    subtitleEn: 'Modeling structured records just like JSON objects.',
    minutes: 10,
    difficulty: 'intermediate',
    xpReward: 70,
    analogyPl:
      'Słownik to książka telefoniczna: zamiast szukać po numerze strony (indeksie), od razu wpisujesz klucz ("email") i dostajesz przypisaną wartość.',
    analogyEn:
      'A dictionary is a contact book: instead of guessing a page index, you look up a key ("email") directly to get its value.',
    theoryPl: [
      'Słownik zapisujemy w klamrach: user = {"name": "Kasia", "xp": 120}.',
      'user["xp"] wyrzuci KeyError, jeśli klucz nie istnieje — natomiast user.get("role", "student") bezpiecznie zwróci wartość domyślną.',
      'Dodanie lub nadpisanie klucza to po prostu user["xp"] = 150.',
    ],
    theoryEn: [
      'Define dictionaries with braces: user = {"name": "Kasia", "xp": 120}.',
      'user["missing"] raises KeyError, while user.get("role", "student") safely returns a fallback.',
      'Add or update any key by assignment: user["xp"] = 150.',
    ],
    exampleCode: `profile = {"name": "Tomasz", "plan": "free"}
role = profile.get("role", "student")
profile["xp"] = 100
print(role, profile["xp"])`,
    taskPl:
      'Napisz funkcję get_user_label(user), która ze słownika user pobiera name (domyślnie "Gość") oraz level (domyślnie 1) przy użyciu .get() i zwraca napis w formacie "<name> (Lv.<level>)".',
    taskEn:
      'Write get_user_label(user) using .get() to read name (default "Gość") and level (default 1), returning "<name> (Lv.<level>)".',
    starterCode: `def get_user_label(user):
    # Pobierz bezpiecznie name i level przez .get()
    name = ""
    level = 0
    return f"{name} (Lv.{level})"

print(get_user_label({"name": "Anna", "level": 4}))
print(get_user_label({}))
`,
    solutionCode: `def get_user_label(user):
    name = user.get("name", "Gość")
    level = user.get("level", 1)
    return f"{name} (Lv.{level})"

print(get_user_label({"name": "Anna", "level": 4}))
print(get_user_label({}))
`,
    hintsPl: [
      'Użyj user.get("name", "Gość") oraz user.get("level", 1).',
      'f"{name} (Lv.{level})" automatycznie złoży wynikowy tekst.',
    ],
    hintsEn: [
      'Use user.get("name", "Gość") and user.get("level", 1).',
      'Keep return f"{name} (Lv.{level})".',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Pełny słownik: {"name": "Anna", "level": 4} -> "Anna (Lv.4)"',
        labelEn: 'Full dict returns "Anna (Lv.4)"',
        assertExpr: 'get_user_label({"name": "Anna", "level": 4}) == "Anna (Lv.4)"',
      },
      {
        id: 't2',
        labelPl: 'Brakujące klucze używają wartości domyślnych ("Gość (Lv.1)")',
        labelEn: 'Missing keys fall back to "Gość (Lv.1)"',
        assertExpr: 'get_user_label({}) == "Gość (Lv.1)" and get_user_label({"name": "Jan"}) == "Jan (Lv.1)"',
      },
    ],
    quiz: {
      questionPl: 'Co się stanie, gdy wywołasz {"a": 1}.get("b", 0)?',
      questionEn: 'What does {"a": 1}.get("b", 0) return?',
      optionsPl: ['KeyError', 'None', '0', '1'],
      optionsEn: ['KeyError', 'None', '0', '1'],
      correctIndex: 2,
      explanationPl: 'Metoda .get() zwraca drugi argument (0), gdy klucz "b" nie istnieje w słowniku.',
      explanationEn: '.get() returns the provided default (0) whenever the key is absent.',
    },
  },
  {
    id: 'py-5-2',
    moduleId: 5,
    order: 14,
    titlePl: 'Zliczanie wystąpień i pętla po .items()',
    titleEn: 'Frequency Counting & .items()',
    subtitlePl: 'Jeden z najczęstszych wzorców na rozmowach rekrutacyjnych Python.',
    subtitleEn: 'One of the most common real-world and interview patterns in Python.',
    minutes: 12,
    difficulty: 'intermediate',
    xpReward: 75,
    analogyPl:
      'Zliczanie słów słownikiem przypomina robienie kresek na tablicy przy każdej kategorii: jeśli kategorii jeszcze nie ma, zaczynasz od 0 i dodajesz 1.',
    analogyEn:
      'Frequency counting is a tally sheet: if a category is new, start at 0 via .get(key, 0) and add 1.',
    theoryPl: [
      'Wzorzec licznika: counts[word] = counts.get(word, 0) + 1.',
      'Iteracja po parach klucz-wartość: for key, val in counts.items():.',
      'Rozpakowywanie (unpacking) automatycznie przypisuje klucz do pierwszej zmiennej i wartość do drugiej.',
    ],
    theoryEn: [
      'Counter pattern: counts[word] = counts.get(word, 0) + 1.',
      'Loop over key-value pairs with: for key, val in counts.items():.',
      'Tuple unpacking assigns key and value directly in the loop header.',
    ],
    exampleCode: `votes = ["py", "js", "py", "sql", "py"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
for lang, total in counts.items():
    print(f"{lang}: {total}")`,
    taskPl:
      'Napisz funkcję count_words(sentence), która rozdziela napis na słowa metodą .lower().split() i zwraca słownik z liczbą wystąpień każdego słowa.',
    taskEn:
      'Write count_words(sentence) that splits the lowercased sentence via .lower().split() and returns a dictionary mapping each word to its frequency.',
    starterCode: `def count_words(sentence):
    counts = {}
    for word in sentence.lower().split():
        # Zwiększ licznik dla word używając counts.get(...)
        pass
    return counts

print(count_words("Python jest super i Python jest prosty"))
`,
    solutionCode: `def count_words(sentence):
    counts = {}
    for word in sentence.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts

print(count_words("Python jest super i Python jest prosty"))
`,
    hintsPl: [
      'W pętli wpisz jedną linijkę: counts[word] = counts.get(word, 0) + 1.',
      'Dzięki .lower() słowa "Python" i "python" zliczą się razem.',
    ],
    hintsEn: [
      'Inside the loop write: counts[word] = counts.get(word, 0) + 1.',
      '.lower() ensures "Python" and "python" count as the same key.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Zlicza wielokrotne słowa bez względu na wielkość liter',
        labelEn: 'Counts repeated words case-insensitively',
        assertExpr: 'count_words("Python api python SQL")["python"] == 2 and count_words("Python api python SQL")["sql"] == 1',
      },
      {
        id: 't2',
        labelPl: 'Dla pustego napisu zwraca pusty słownik {}',
        labelEn: 'Returns {} for an empty string',
        assertExpr: 'count_words("") == {}',
      },
    ],
    quiz: {
      questionPl: 'Co zwraca metoda .items() wywołana na słowniku {"a": 1, "b": 2}?',
      questionEn: 'What does .items() yield on {"a": 1, "b": 2}?',
      optionsPl: [
        'Tylko klucze ["a", "b"]',
        'Tylko wartości [1, 2]',
        'Pary (klucz, wartość): ("a", 1) i ("b", 2)',
        'Liczbę elementów (2)',
      ],
      optionsEn: [
        'Only keys ["a", "b"]',
        'Only values [1, 2]',
        'Key-value pairs: ("a", 1) and ("b", 2)',
        'Item count (2)',
      ],
      correctIndex: 2,
      explanationPl: '.items() daje pary (klucz, wartość), dzięki czemu możesz pisać for k, v in d.items().',
      explanationEn: '.items() yields (key, value) tuples for clean unpacking in for loops.',
    },
  },
  {
    id: 'py-5-3',
    moduleId: 5,
    order: 15,
    titlePl: 'Mini-projekt: Koszyk sklepowy (lista słowników)',
    titleEn: 'Mini-Project: Shopping Cart (List of Dicts)',
    subtitlePl: 'Praca ze strukturą danych identyczną jak odpowiedź z REST API.',
    subtitleEn: 'Processing list-of-dict payloads just like real REST API responses.',
    minutes: 12,
    difficulty: 'project',
    xpReward: 85,
    analogyPl:
      'Lista słowników to arkusz kalkulacyjny w kodzie: każdy słownik to jeden wiersz tabeli, a klucze ("name", "price", "qty") to nazwy kolumn.',
    analogyEn:
      'A list of dicts is a spreadsheet in code: each dict is a row and its keys ("name", "price", "qty") are the columns.',
    theoryPl: [
      'Dane z API i baz danych najczęściej mają postać listy słowników: [{"name": "Kurs", "price": 99, "qty": 2}].',
      'Iterując for item in cart:, sięgasz po pola item["price"] * item["qty"].',
      'Funkcja sum(...) z wyrażeniem generatorowym skraca obliczenie do jednej linii.',
    ],
    theoryEn: [
      'API and database records typically arrive as a list of dicts: [{"name": "Book", "price": 99, "qty": 2}].',
      'Inside for item in cart:, access fields directly: item["price"] * item["qty"].',
      'sum(...) with a generator expression computes totals cleanly in one line.',
    ],
    exampleCode: `items = [{"price": 30, "qty": 2}, {"price": 15, "qty": 1}]
total = sum(i["price"] * i["qty"] for i in items)
print("Razem:", total)`,
    taskPl:
      'Napisz funkcję cart_total(cart, discount_pct=0), która liczy łączną wartość koszyka (suma price * qty dla każdego produktu), odejmuje rabat procentowy discount_pct i zwraca wynik zaokrąglony do 2 miejsc po przecinku.',
    taskEn:
      'Write cart_total(cart, discount_pct=0) that sums price * qty for every item in cart, applies discount_pct percent off, and returns the result rounded to 2 decimals.',
    starterCode: `def cart_total(cart, discount_pct=0):
    subtotal = 0
    # Zsumuj item["price"] * item["qty"] i zastosuj rabat discount_pct
    return round(subtotal, 2)

sample_cart = [
    {"name": "Klawiatura", "price": 200, "qty": 1},
    {"name": "Kabel USB-C", "price": 25, "qty": 2},
]
print(cart_total(sample_cart))
print(cart_total(sample_cart, 10))
`,
    solutionCode: `def cart_total(cart, discount_pct=0):
    subtotal = sum(item["price"] * item["qty"] for item in cart)
    final_price = subtotal * (1 - discount_pct / 100)
    return round(final_price, 2)

sample_cart = [
    {"name": "Klawiatura", "price": 200, "qty": 1},
    {"name": "Kabel USB-C", "price": 25, "qty": 2},
]
print(cart_total(sample_cart))
print(cart_total(sample_cart, 10))
`,
    hintsPl: [
      'Policz subtotal = sum(item["price"] * item["qty"] for item in cart).',
      'Rabat 10% oznacza pomnożenie przez (1 - discount_pct / 100).',
    ],
    hintsEn: [
      'Compute subtotal = sum(item["price"] * item["qty"] for item in cart).',
      'Apply the discount by multiplying by (1 - discount_pct / 100).',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Bez rabatu sample_cart daje 250.0',
        labelEn: 'Without discount sample_cart equals 250.0',
        assertExpr: 'cart_total(sample_cart) == 250',
      },
      {
        id: 't2',
        labelPl: 'Z rabatem 10% sample_cart daje 225.0',
        labelEn: 'With 10% discount sample_cart equals 225.0',
        assertExpr: 'cart_total(sample_cart, 10) == 225.0',
      },
      {
        id: 't3',
        labelPl: 'Pusty koszyk daje 0',
        labelEn: 'Empty cart returns 0',
        assertExpr: 'cart_total([], 20) == 0',
      },
    ],
    quiz: {
      questionPl: 'Jak odczytać cenę drugiego produktu w liście cart = [{"price": 10}, {"price": 45}]?',
      questionEn: 'How do you read the price of the second item in cart = [{"price": 10}, {"price": 45}]?',
      optionsPl: ['cart[1]["price"]', 'cart[2]["price"]', 'cart["price"][1]', 'cart.price(1)'],
      optionsEn: ['cart[1]["price"]', 'cart[2]["price"]', 'cart["price"][1]', 'cart.price(1)'],
      correctIndex: 0,
      explanationPl: 'Drugi element listy ma indeks 1, więc cart[1] to słownik {"price": 45}, a ["price"] pobiera 45.',
      explanationEn: 'Index 1 selects the second dict, then ["price"] reads 45.',
    },
  },

  // =========================================================================
  // MODULE 6: FUNKCJE I PROJEKT KOŃCOWY
  // =========================================================================
  {
    id: 'py-6-1',
    moduleId: 6,
    order: 16,
    titlePl: 'Funkcje, parametry domyślne i rekurencja',
    titleEn: 'Functions, Default Args & Recursion',
    subtitlePl: 'Projektowanie czystych funkcji wielokrotnego użytku.',
    subtitleEn: 'Designing reusable, predictable functions and clean base cases.',
    minutes: 11,
    difficulty: 'intermediate',
    xpReward: 75,
    analogyPl:
      'Funkcja z parametrem domyślnym działa jak przepis na kawę: jeśli nie podasz rodzaju mleka, barista automatycznie użyje standardowego.',
    analogyEn:
      'Default parameters work like a coffee order: if you omit milk type, the barista automatically uses the default.',
    theoryPl: [
      'Parametry domyślne podajemy na końcu listy: def format_pln(amount, currency="PLN"):.',
      'Funkcja bez return zwraca None — zawsze zwracaj wartość zamiast tylko wywoływać print().',
      'Funkcja może wywoływać samą siebie (rekurencja), o ile ma warunek zatrzymania (base case).',
    ],
    theoryEn: [
      'Place default arguments at the end: def format_pln(amount, currency="PLN"):.',
      'Functions without return produce None — return values so callers can reuse them.',
      'Recursive functions call themselves and must define a clear base case to stop.',
    ],
    exampleCode: `def format_money(amount, currency="PLN"):
    return f"{amount:.2f} {currency}"

print(format_money(49.5))
print(format_money(19.9, "EUR"))`,
    taskPl:
      'Napisz funkcję factorial(n) liczącą silnię (0! = 1, 5! = 120) oraz funkcję format_badge(name, points=0) zwracającą napis "[<name>: <points> XP]".',
    taskEn:
      'Write factorial(n) (0! = 1, 5! = 120) and format_badge(name, points=0) returning "[<name>: <points> XP]".',
    starterCode: `def factorial(n):
    # Dla n <= 1 zwróć 1, inaczej n * factorial(n - 1)
    return 1

def format_badge(name, points=0):
    return ""

print(factorial(5))
print(format_badge("Pythonista", 320))
print(format_badge("Nowicjusz"))
`,
    solutionCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def format_badge(name, points=0):
    return f"[{name}: {points} XP]"

print(factorial(5))
print(format_badge("Pythonista", 320))
print(format_badge("Nowicjusz"))
`,
    hintsPl: [
      'W factorial: if n <= 1: return 1, a poniżej return n * factorial(n - 1).',
      'W format_badge zwróć f"[{name}: {points} XP]".',
    ],
    hintsEn: [
      'In factorial: if n <= 1: return 1, then return n * factorial(n - 1).',
      'In format_badge return f"[{name}: {points} XP]".',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'factorial(0) == 1 oraz factorial(5) == 120',
        labelEn: 'factorial(0) == 1 and factorial(5) == 120',
        assertExpr: 'factorial(0) == 1 and factorial(5) == 120',
      },
      {
        id: 't2',
        labelPl: 'format_badge działa z parametrem points i bez niego',
        labelEn: 'format_badge works with and without points',
        assertExpr: 'format_badge("Ola", 150) == "[Ola: 150 XP]" and format_badge("Jan") == "[Jan: 0 XP]"',
      },
    ],
    quiz: {
      questionPl: 'Co zwraca funkcja w Pythonie, jeśli nie zawiera instrukcji return?',
      questionEn: 'What does a Python function return if it has no return statement?',
      optionsPl: ['0', '""', 'None', 'False'],
      optionsEn: ['0', '""', 'None', 'False'],
      correctIndex: 2,
      explanationPl: 'Każda funkcja w Pythonie bez jawnego return automatycznie zwraca None.',
      explanationEn: 'Every Python function implicitly returns None when it finishes without a return.',
    },
  },
  {
    id: 'py-6-2',
    moduleId: 6,
    order: 17,
    titlePl: 'Funkcje lambda i sortowanie z key=',
    titleEn: 'Lambda Functions & Custom Sorting',
    subtitlePl: 'Sortowanie list słowników po dowolnym polu (ranking, ceny).',
    subtitleEn: 'Sorting lists of dicts by score, price, or any custom key.',
    minutes: 11,
    difficulty: 'intermediate',
    xpReward: 80,
    analogyPl:
      'lambda to jednorazowa funkcja kieszonkowa: zamiast pisać pełne def tylko po to, by powiedzieć sorted(), po którym polu ma sortować, przekazujesz klucz w locie.',
    analogyEn:
      'A lambda is a pocket-sized inline function: pass a sort key directly to sorted() without declaring a separate def.',
    theoryPl: [
      'lambda x: x["xp"] to krótka funkcja anonimowa przyjmująca x i zwracająca x["xp"].',
      'sorted(users, key=lambda u: u["xp"], reverse=True) zwraca nową posortowaną listę od najwyższego XP i nie modyfikuje oryginału.',
      'W przeciwieństwie do sorted(), metoda lista.sort() modyfikuje oryginalną listę w miejscu (in-place) i zwraca None.',
      'Możesz połączyć sorted(...) ze slicingiem [:3], aby uzyskać TOP 3.',
    ],
    theoryEn: [
      'lambda x: x["xp"] is a compact anonymous function returning x["xp"].',
      'sorted(users, key=lambda u: u["xp"], reverse=True) returns a new sorted list without mutating the original.',
      'By contrast, items.sort() mutates the original list in place and returns None.',
      'Slice the result with [:3] to build instant leaderboards.',
    ],
    exampleCode: `players = [
    {"name": "Kuba", "xp": 210},
    {"name": "Maja", "xp": 450},
    {"name": "Ewa", "xp": 310},
]
ranked = sorted(players, key=lambda p: p["xp"], reverse=True)
print([p["name"] for p in ranked])`,
    taskPl:
      'Napisz funkcję top_students(students, n=2), która sortuje listę słowników {"name": ..., "score": ...} malejąco po polu "score" i zwraca listę samych imion najlepszych n uczniów.',
    taskEn:
      'Write top_students(students, n=2) that sorts a list of {"name": ..., "score": ...} dicts descending by "score" and returns the names of the top n students.',
    starterCode: `def top_students(students, n=2):
    # Posortuj malejąco po s["score"] i zwróć imiona pierwszych n osób
    return []

group = [
    {"name": "Piotr", "score": 78},
    {"name": "Zofia", "score": 96},
    {"name": "Adam", "score": 88},
]
print(top_students(group, 2))
`,
    solutionCode: `def top_students(students, n=2):
    ranked = sorted(students, key=lambda s: s["score"], reverse=True)
    return [s["name"] for s in ranked[:n]]

group = [
    {"name": "Piotr", "score": 78},
    {"name": "Zofia", "score": 96},
    {"name": "Adam", "score": 88},
]
print(top_students(group, 2))
`,
    hintsPl: [
      'Posortuj listę: ranked = sorted(students, key=lambda s: s["score"], reverse=True).',
      'Zwróć imiona pierwszych n osób przez [s["name"] for s in ranked[:n]].',
    ],
    hintsEn: [
      'Sort descending: ranked = sorted(students, key=lambda s: s["score"], reverse=True).',
      'Extract top n names with [s["name"] for s in ranked[:n]].',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'top_students(group, 2) zwraca ["Zofia", "Adam"]',
        labelEn: 'top_students(group, 2) returns ["Zofia", "Adam"]',
        assertExpr: 'top_students(group, 2) == ["Zofia", "Adam"]',
      },
      {
        id: 't2',
        labelPl: 'top_students(group, 1) zwraca ["Zofia"] bez mutowania group',
        labelEn: 'top_students(group, 1) returns ["Zofia"] without mutating group',
        assertExpr: 'top_students(group, 1) == ["Zofia"] and group[0]["name"] == "Piotr"',
      },
    ],
    quiz: {
      questionPl: 'Czym różni się sorted(lista) od lista.sort()?',
      questionEn: 'How does sorted(items) differ from items.sort()?',
      optionsPl: [
        'sorted() zwraca nową posortowaną listę, a .sort() modyfikuje oryginalną w miejscu',
        'sorted() działa tylko na liczbach',
        '.sort() zwraca nową listę i nie zmienia oryginału',
        'Nie ma żadnej różnicy',
      ],
      optionsEn: [
        'sorted() returns a new sorted list while .sort() mutates the list in place',
        'sorted() only works on numbers',
        '.sort() returns a new list and leaves the original untouched',
        'There is no difference',
      ],
      correctIndex: 0,
      explanationPl: 'sorted() jest bezpieczniejsze w kodzie funkcyjnym, bo nie nadpisuje przekazanej listy.',
      explanationEn: 'sorted() preserves the original list and returns a new sorted copy.',
    },
  },
  {
    id: 'py-6-3',
    moduleId: 6,
    order: 18,
    titlePl: 'Projekt końcowy: Analizator budżetu domowego',
    titleEn: 'Capstone Project: Expense & Budget Analyzer',
    subtitlePl: 'Łączymy pętle, słowniki, agregację kategorii i raport końcowy.',
    subtitleEn: 'Bringing together loops, dicts, category aggregation, and reporting.',
    minutes: 15,
    difficulty: 'project',
    xpReward: 120,
    analogyPl:
      'Twój pierwszy kompletny moduł analityczny: przyjmuje surowe wydatki i budżet miesięczny, grupuje kwoty po kategoriach, wskazuje najdroższą kategorię i sprawdza, czy mieścisz się w limicie.',
    analogyEn:
      'Your first real analytics engine: ingest raw expenses and a monthly budget, group spending by category, identify the top category, and report whether you stayed within budget.',
    theoryPl: [
      'Najpierw zgrupuj wydatki w słowniku by_category (dodając amount dla każdej kategorii).',
      'Sumę całkowitą policz raz: total = round(sum(by_category.values()), 2).',
      'Najdroższą kategorię znajdziesz przez max(by_category.items(), key=lambda pair: pair[1])[0] — pamiętaj o warunku `if by_category else None`, bo wywołanie max() na pustym słowniku wyrzuca ValueError.',
    ],
    theoryEn: [
      'Group spending into a by_category dict by accumulating each expense amount.',
      'Compute total once: total = round(sum(by_category.values()), 2).',
      'Find the top category with max(by_category.items(), key=lambda pair: pair[1])[0] — guard it with `if by_category else None`, because calling max() on an empty dict raises ValueError.',
    ],
    exampleCode: `by_cat = {"jedzenie": 420, "transport": 180}
top_cat = max(by_cat.items(), key=lambda pair: pair[1])[0]
print("Najwyższy wydatek:", top_cat)`,
    taskPl:
      'Napisz funkcję analyze_budget(expenses, monthly_limit), gdzie expenses to lista słowników {"category": ..., "amount": ...}. Zwróć słownik z kluczami: "total" (suma wydatków zaokrąglona do 2 miejsc), "by_category" (słownik sum dla każdej kategorii), "top_category" (nazwa najdroższej kategorii lub None dla pustej listy) oraz "within_budget" (True jeśli total <= monthly_limit).',
    taskEn:
      'Write analyze_budget(expenses, monthly_limit) where expenses is a list of {"category": ..., "amount": ...} dicts. Return a dict with keys: "total" (rounded to 2 decimals), "by_category" (dict of totals per category), "top_category" (highest-spend category name or None if empty), and "within_budget" (True when total <= monthly_limit).',
    starterCode: `def analyze_budget(expenses, monthly_limit):
    by_category = {}
    for item in expenses:
        cat = item["category"]
        by_category[cat] = round(by_category.get(cat, 0) + item["amount"], 2)

    # Oblicz total, top_category oraz within_budget
    total = 0
    top_category = None
    within_budget = False

    return {
        "total": total,
        "by_category": by_category,
        "top_category": top_category,
        "within_budget": within_budget,
    }

sample = [
    {"category": "food", "amount": 120.5},
    {"category": "books", "amount": 89.0},
    {"category": "food", "amount": 60.5},
]
print(analyze_budget(sample, 300))
`,
    solutionCode: `def analyze_budget(expenses, monthly_limit):
    by_category = {}
    for item in expenses:
        cat = item["category"]
        by_category[cat] = round(by_category.get(cat, 0) + item["amount"], 2)

    total = round(sum(by_category.values()), 2)
    top_category = max(by_category.items(), key=lambda pair: pair[1])[0] if by_category else None
    within_budget = total <= monthly_limit

    return {
        "total": total,
        "by_category": by_category,
        "top_category": top_category,
        "within_budget": within_budget,
    }

sample = [
    {"category": "food", "amount": 120.5},
    {"category": "books", "amount": 89.0},
    {"category": "food", "amount": 60.5},
]
print(analyze_budget(sample, 300))
`,
    hintsPl: [
      'total to round(sum(by_category.values()), 2).',
      'top_category = max(by_category.items(), key=lambda pair: pair[1])[0] if by_category else None.',
      'within_budget to proste porównanie total <= monthly_limit.',
    ],
    hintsEn: [
      'Compute total = round(sum(by_category.values()), 2).',
      'Find top_category with max(by_category.items(), key=lambda pair: pair[1])[0] if by_category else None.',
      'Set within_budget = total <= monthly_limit.',
    ],
    tests: [
      {
        id: 't1',
        labelPl: 'Poprawna suma całkowita (270.0) i rozbicie po kategoriach',
        labelEn: 'Correct total (270.0) and category breakdown',
        assertExpr: 'analyze_budget(sample, 300)["total"] == 270.0 and analyze_budget(sample, 300)["by_category"]["food"] == 181.0',
      },
      {
        id: 't2',
        labelPl: 'Wskazuje top_category ("food") oraz poprawny flag within_budget',
        labelEn: 'Detects top_category ("food") and within_budget accurately',
        assertExpr: 'analyze_budget(sample, 300)["top_category"] == "food" and analyze_budget(sample, 300)["within_budget"] == True and analyze_budget(sample, 200)["within_budget"] == False',
      },
      {
        id: 't3',
        labelPl: 'Bezpiecznie obsługuje pustą listę wydatków',
        labelEn: 'Safely handles an empty expense list',
        assertExpr: 'analyze_budget([], 100)["top_category"] is None and analyze_budget([], 100)["total"] == 0',
      },
    ],
    quiz: {
      questionPl: 'Dlaczego w funkcji analyze_budget sprawdzamy `if by_category else None` przed użyciem max()?',
      questionEn: 'Why check `if by_category else None` before calling max()?',
      optionsPl: [
        'Wywołanie max() na pustym słowniku wyrzuca ValueError',
        'max() na pustym słowniku zwraca 0',
        'Słownik w Pythonie nie może być pusty',
        'else None przyspiesza pętlę for',
      ],
      optionsEn: [
        'Calling max() on an empty sequence raises ValueError',
        'max() returns 0 on an empty dict',
        'Python dicts cannot be empty',
        'else None speeds up the for loop',
      ],
      correctIndex: 0,
      explanationPl: 'max() nie potrafi wybrać największego elementu z pustej kolekcji i rzuca ValueError, więc warto zabezpieczyć przypadek brzegowy.',
      explanationEn: 'max() raises ValueError on an empty sequence, so guarding empty input prevents runtime crashes.',
    },
  },
];

export const PYTHON_PLAYGROUND_PRESETS: PythonPlaygroundPreset[] = [
  {
    id: 'fibonacci',
    titlePl: 'Ciąg Fibonacciego',
    titleEn: 'Fibonacci Sequence',
    code: `def fibonacci(n):
    seq = [0, 1]
    while len(seq) < n:
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

print("Pierwsze 10 liczb:", fibonacci(10))
`,
  },
  {
    id: 'sales-report',
    titlePl: 'Raport sprzedaży',
    titleEn: 'Sales Report',
    code: `orders = [
    {"city": "Warszawa", "amount": 420},
    {"city": "Kraków", "amount": 290},
    {"city": "Warszawa", "amount": 180},
    {"city": "Gdańsk", "amount": 350},
]

by_city = {}
for order in orders:
    city = order["city"]
    by_city[city] = by_city.get(city, 0) + order["amount"]

for city, total in sorted(by_city.items(), key=lambda x: x[1], reverse=True):
    print(f"{city}: {total} PLN")
`,
  },
  {
    id: 'word-stats',
    titlePl: 'Statystyki tekstu',
    titleEn: 'Text Statistics',
    code: `text = "Python automatyzuje zadania i python przyspiesza analizę danych"
words = text.lower().split()

counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1

print("Liczba słów:", len(words))
print("Unikalne słowa:", len(counts))
print("Najczęstsze:", max(counts.items(), key=lambda item: item[1]))
`,
  },
  {
    id: 'password-audit',
    titlePl: 'Audyt haseł',
    titleEn: 'Password Audit',
    code: `candidates = ["admin", "Python2026!", "haslo 123", "SafeCode99"]

for pwd in candidates:
    strong = len(pwd) >= 8 and any(c.isdigit() for c in pwd) and " " not in pwd
    status = "OK" if strong else "SLABE"
    print(f"{pwd:14} -> {status}")
`,
  },
];
