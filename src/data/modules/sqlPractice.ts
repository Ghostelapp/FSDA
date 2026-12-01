import type { InteractiveExercise } from '../../types';

interface SqlLesson {
  title: readonly [string, string];
  instructions: readonly [string, string];
  starter: string;
  solution: string;
  seed: string;
  mode: 'select' | 'exec';
  expected: Array<Record<string, unknown>>;
  verify?: string;
}

const academySeed = [
  'CREATE TABLE students (id integer PRIMARY KEY, name text NOT NULL);',
  'CREATE TABLE enrollments (student_id integer REFERENCES students, course text NOT NULL);',
  "INSERT INTO students VALUES (1, 'Ada'), (2, 'Lin'), (3, 'Kim');",
  "INSERT INTO enrollments VALUES (1, 'SQL'), (1, 'React'), (2, 'SQL');",
].join('\n');

const balanceSeed = [
  'CREATE TABLE accounts (id integer PRIMARY KEY, balance integer CHECK (balance >= 0));',
  'INSERT INTO accounts VALUES (1, 150), (2, 20);',
].join('\n');

export const SQL_LESSONS: Record<string, SqlLesson> = {
  'db-1': {
    title: ['Zapytanie o zapisy na SQL', 'Query SQL enrollments'],
    instructions: ['Na tabelach students(id, name) i enrollments(student_id, course) zwróć posortowane rosnąco imiona (name) zapisanych na kurs SQL.', 'Using students(id, name) and enrollments(student_id, course), return the names (name) of students enrolled in SQL, in ascending order.'],
    starter: 'SELECT name FROM students;',
    solution: "SELECT s.name FROM students s JOIN enrollments e ON e.student_id = s.id WHERE e.course = 'SQL' ORDER BY s.name;",
    seed: academySeed,
    mode: 'select',
    expected: [{ name: 'Ada' }, { name: 'Lin' }],
  },
  'db-2': {
    title: ['Sprawdź relację wygenerowaną przez migrację', 'Check the relational migration'],
    instructions: ['Zanim uruchomisz Prisma lokalnie, przećwicz jej efekt w PostgreSQL. Do istniejącej tabeli profiles(id) dodaj tabelę notes(id i profile_id jako wymagany klucz obcy do profiles.id, z ON DELETE CASCADE).', 'Before running Prisma locally, try its migration effect in PostgreSQL. Add notes(id and required profile_id referencing profiles.id with ON DELETE CASCADE) to the existing profiles(id) table.'],
    starter: 'CREATE TABLE notes (id integer PRIMARY KEY);',
    solution: 'CREATE TABLE notes (id integer PRIMARY KEY, profile_id integer NOT NULL REFERENCES profiles(id) ON DELETE CASCADE);',
    seed: 'CREATE TABLE profiles (id integer PRIMARY KEY); INSERT INTO profiles VALUES (1), (2);',
    mode: 'exec',
    verify: "INSERT INTO notes VALUES (1, 1), (2, 2); DELETE FROM profiles WHERE id = 1; SELECT id, profile_id FROM notes ORDER BY id;",
    expected: [{ id: 2, profile_id: 2 }],
  },
  'db-3': {
    title: ['Zmień jeden rekord i zwróć wynik', 'Update one row and return its value'],
    instructions: ['Tabela accounts zawiera id i balance. Zwiększ balance konta 2 o 10. Użyj RETURNING id, balance i nie zmieniaj pozostałych kont.', 'The accounts table has id and balance. Add 10 to account 2. Use RETURNING id, balance and leave other accounts untouched.'],
    starter: 'UPDATE accounts SET balance = balance RETURNING id, balance;',
    solution: 'UPDATE accounts SET balance = balance + 10 WHERE id = 2 RETURNING id, balance;',
    seed: balanceSeed,
    mode: 'exec',
    verify: 'SELECT id, balance FROM accounts ORDER BY id;',
    expected: [{ id: 1, balance: 150 }, { id: 2, balance: 30 }],
  },
  'db-4': {
    title: ['Raport z LEFT JOIN i GROUP BY', 'Build a LEFT JOIN and GROUP BY report'],
    instructions: ['Zwróć name i total dla każdej osoby z tabeli students, także bez zapisów. Zlicz enrollments, rzutuj wynik na integer i posortuj po name.', 'Return name and total for every student, including students without enrollments. Count matching enrollments, cast the total to integer and sort by name.'],
    starter: 'SELECT name FROM students;',
    solution: 'SELECT s.name, COUNT(e.student_id)::integer AS total FROM students s LEFT JOIN enrollments e ON e.student_id = s.id GROUP BY s.id, s.name ORDER BY s.name;',
    seed: academySeed,
    mode: 'select',
    expected: [{ name: 'Ada', total: 2 }, { name: 'Kim', total: 0 }, { name: 'Lin', total: 1 }],
  },
  'db-5': {
    title: ['Przećwicz COMMIT i ROLLBACK', 'Practise COMMIT and ROLLBACK'],
    instructions: ['W accounts zatwierdź przelew 25 z konta 1 na 2. W osobnej transakcji odejmij próbnie 5 z konta 1 i wycofaj zmianę. Zatwierdzony przelew musi pozostać.', 'In accounts, commit a transfer of 25 from account 1 to 2. In a separate transaction, try subtracting another 5 from account 1 and roll it back. The committed transfer must remain.'],
    starter: 'BEGIN;\nUPDATE accounts SET balance = balance - 25 WHERE id = 1;\n-- Uzupełnij / Complete the transfer and test the rollback.\nROLLBACK;',
    solution: 'BEGIN;\nUPDATE accounts SET balance = balance - 25 WHERE id = 1;\nUPDATE accounts SET balance = balance + 25 WHERE id = 2;\nCOMMIT;\nBEGIN;\nUPDATE accounts SET balance = balance - 5 WHERE id = 1;\nROLLBACK;',
    seed: balanceSeed,
    mode: 'exec',
    verify: 'SELECT id, balance FROM accounts ORDER BY id;',
    expected: [{ id: 1, balance: 125 }, { id: 2, balance: 45 }],
  },
  'db-6': {
    title: ['Dodaj indeks i sprawdź katalog PostgreSQL', 'Add an index and inspect PostgreSQL'],
    instructions: ['Na tabeli events(id, category) utwórz indeks B-tree o nazwie events_category_idx na kolumnie category. Po uruchomieniu EXPLAIN ANALYZE porównaj pomiary przed i po dodaniu indeksu.', 'Create a B-tree index named events_category_idx on events(category). Use EXPLAIN ANALYZE to compare the plan before and after creating the index.'],
    starter: "EXPLAIN ANALYZE SELECT * FROM events WHERE category = 'rare';",
    solution: 'CREATE INDEX events_category_idx ON events USING btree (category);',
    seed: "CREATE TABLE events (id integer PRIMARY KEY, category text); INSERT INTO events SELECT id, CASE WHEN id = 7 THEN 'rare' ELSE 'common' END FROM generate_series(1, 5000) AS id; ANALYZE events;",
    mode: 'exec',
    verify: "SELECT indexname, (indexdef LIKE '%USING btree (category)%') AS correct_column FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'events' AND indexname = 'events_category_idx';",
    expected: [{ indexname: 'events_category_idx', correct_column: true }],
  },
};

export function getSqlPractice(id: string, exercise: InteractiveExercise, language: 'pl' | 'en'): InteractiveExercise | undefined {
  const item = Object.hasOwn(SQL_LESSONS, id) ? SQL_LESSONS[id] : undefined;
  if (!item) return;
  const index = language === 'en' ? 1 : 0;
  const instructions = item.instructions[index];
  return {
    ...exercise,
    sqlLesson: id,
    title: item.title[index],
    instructions,
    task: instructions,
    hints: [index === 0 ? 'Dane dla każdego uruchomienia są wczytywane od nowa.' : 'The sample data is reset for every run.'],
    starterCode: { html: '', css: '', js: item.starter },
    solutionCode: { html: '', css: '', js: item.solution },
    rules: [{
      id: 'postgres-result',
      ruleType: 'postgres_result',
      target: id,
      description: index === 0 ? 'Wynik lub stan bazy odpowiada poleceniu' : 'The result or database state matches the task',
    }],
  };
}
