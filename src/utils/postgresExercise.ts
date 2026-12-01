import { PGlite } from '@electric-sql/pglite';
import { SQL_LESSONS } from '../data/modules/sqlPractice';

export interface PostgresExerciseResult {
  passed: boolean;
  error?: string;
  rows?: Array<Record<string, unknown>>;
}

function sameRows(rows: Array<Record<string, unknown>>, expected: Array<Record<string, unknown>>) {
  return rows.length === expected.length && rows.every((row, index) => {
    const target = expected[index];
    return Object.keys(row).length === Object.keys(target).length &&
      Object.entries(target).every(([key, value]) => Object.is(row[key], value));
  });
}

/** Run course SQL in a fresh in-memory PostgreSQL database with synthetic data. */
export async function runPostgresExercise(id: string, sql: string): Promise<PostgresExerciseResult> {
  const item = Object.hasOwn(SQL_LESSONS, id) ? SQL_LESSONS[id] : undefined;
  if (!item || !sql.trim() || sql.length > 12_000) return { passed: false };
  const db = new PGlite();
  try {
    await db.exec("SET statement_timeout = '800ms';" + item.seed);
    if (item.mode === 'select') {
      const result = await db.query<Record<string, unknown>>(sql);
      return { passed: sameRows(result.rows, item.expected), rows: result.rows.slice(0, 20) };
    }
    const executed = await db.exec(sql);
    const result = await db.exec(item.verify!);
    const rows = result.at(-1)?.rows ?? [];
    const validOutput = id !== 'db-3' || sameRows(executed.at(-1)?.rows ?? [], [item.expected[1]]);
    // Verify that the transaction lesson actually controlled a transaction.
    const validTransaction = id !== 'db-5' ||
      /\bCOMMIT\s*;[\s\S]*\bROLLBACK\s*;?\s*$/i.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ''));
    return { passed: validOutput && validTransaction && sameRows(rows, item.expected), rows: rows.slice(0, 20) };
  } catch (error) {
    return { passed: false, error: error instanceof Error ? error.message : String(error) };
  } finally {
    await db.close();
  }
}
