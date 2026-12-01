import { parentPort, workerData } from 'node:worker_threads';
import { runPostgresExercise } from '../src/utils/postgresExercise';

const { id, sql } = workerData as { id: string; sql: string };
void runPostgresExercise(id, sql).then(result => parentPort?.postMessage(result));
