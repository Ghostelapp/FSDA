import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import type { PostgresExerciseResult } from '../src/utils/postgresExercise';

export function validatePostgresInWorker(id: string, sql: string): Promise<PostgresExerciseResult> {
  if (sql.length > 12_000) return Promise.resolve({ passed: false });
  return new Promise(resolve => {
    const worker = new Worker(join(__dirname, 'postgresWorker.cjs'), {
      workerData: { id, sql },
      resourceLimits: { maxOldGenerationSizeMb: 128 },
    });
    let settled = false;
    const finish = (result: PostgresExerciseResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      void worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(() => finish({ passed: false }), 6000);
    worker.once('message', finish);
    worker.once('error', () => finish({ passed: false }));
    worker.once('exit', () => finish({ passed: false }));
  });
}
