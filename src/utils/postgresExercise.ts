import { PGlite } from '@electric-sql/pglite';
import { SQL_LESSONS } from '../data/modules/sqlPractice';

export interface PostgresExerciseResult {
  passed: boolean;
  error?: string;
  issue?: 'required_relation' | 'missing_rollback';
  rows?: Array<Record<string, unknown>>;
}

// Record both committed changes and attempted changes. PostgreSQL rolls back
// the audit table with the balance, but cannot take back a NOTICE already sent.
const transactionAudit = `
  CREATE TEMP TABLE fsda_balance_changes (transaction_id text, account_id integer, balance integer);
  CREATE FUNCTION pg_temp.track_balance_change() RETURNS trigger LANGUAGE plpgsql AS $$
  DECLARE xid text := pg_current_xact_id()::text;
  BEGIN
    IF OLD.balance IS DISTINCT FROM NEW.balance THEN
      INSERT INTO fsda_balance_changes VALUES (xid, NEW.id, NEW.balance);
      IF OLD.id = 1 AND OLD.balance = 125 AND NEW.balance = 120 THEN
        RAISE NOTICE 'fsda trial debit' USING DETAIL = xid;
      END IF;
    END IF;
    RETURN NEW;
  END; $$;
  CREATE TRIGGER fsda_balance_change BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION pg_temp.track_balance_change();
`;

async function rejectsProfileId(db: PGlite, profileId: number | null, expectedCode: string) {
  try {
    await db.transaction(tx =>
      tx.query('INSERT INTO notes (id, profile_id) VALUES (3, $1)', [profileId]),
    );
    return false;
  } catch (error) {
    return error instanceof Error && 'code' in error && error.code === expectedCode;
  }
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
    const trialTransactions = new Set<string>();
    if (id === 'db-5') await db.exec(transactionAudit);
    const executed = await db.exec(sql, {
      onNotice: notice => {
        if (notice.message === 'fsda trial debit' && notice.detail) trialTransactions.add(notice.detail);
      },
    });
    const result = await db.exec(item.verify!);
    const rows = result.at(-1)?.rows ?? [];
    const validOutput = id !== 'db-3' || sameRows(executed.at(-1)?.rows ?? [], [item.expected[1]]);
    if (id === 'db-2' && !(await rejectsProfileId(db, null, '23502') && await rejectsProfileId(db, 999, '23503'))) {
      return { passed: false, issue: 'required_relation' };
    }
    if (id === 'db-5') {
      const { rows: changes } = await db.query<{ transaction_id: string; account_id: number; balance: number }>(
        'SELECT transaction_id, account_id, balance FROM fsda_balance_changes',
      );
      const payer = changes.find(change => change.account_id === 1 && change.balance === 125);
      const receiver = changes.find(change => change.account_id === 2 && change.balance === 45);
      const rolledBack = [...trialTransactions].some(xid => changes.every(change => change.transaction_id !== xid))
        && changes.every(change => change.account_id !== 1 || change.balance !== 120);
      if (!payer || payer.transaction_id !== receiver?.transaction_id || !rolledBack) {
        return { passed: false, issue: 'missing_rollback' };
      }
    }
    return { passed: validOutput && sameRows(rows, item.expected), rows: rows.slice(0, 20) };
  } catch (error) {
    return { passed: false, error: error instanceof Error ? error.message : String(error) };
  } finally {
    await db.close();
  }
}
