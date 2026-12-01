import { DatabaseSync } from 'node:sqlite';

function withDatabase(work) {
  const file = process.env.FSDA_NEXT_LAB_DB;
  if (!file) throw new Error('Set FSDA_NEXT_LAB_DB to a dedicated local SQLite file.');
  const db = new DatabaseSync(file);
  try {
    db.exec('CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL)');
    return work(db);
  } finally {
    db.close();
  }
}

export function readCourses() {
  return withDatabase(db => db.prepare('SELECT id, title FROM courses ORDER BY id').all());
}

export function insertCourse(title) {
  withDatabase(db => db.prepare('INSERT INTO courses (title) VALUES (?)').run(title));
}
