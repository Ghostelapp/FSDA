import { runPostgresExercise } from './postgresExercise';

self.addEventListener('message', async (event: MessageEvent<{ id: string; sql: string }>) => {
  const { id, sql } = event.data;
  try {
    self.postMessage(await runPostgresExercise(id, sql));
  } catch {
    self.postMessage({ passed: false });
  }
});
