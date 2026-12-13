import { parseDraft, type Draft } from './courseStudio';
import { milestones } from '../data/courseStudio';

export const backupLimit = 12 * 1024 * 1024;
export type Snapshot = { draft: Draft; stage: number };
export function backup(draft: Draft, stage: number) {
  return JSON.stringify({ format: 'fsda-taskboard', version: 1, draft, stage });
}
export function readBackup(raw: string): Snapshot {
  const obj = JSON.parse(raw);
  if (
    obj?.format !== 'fsda-taskboard' ||
    obj.version !== 1 ||
    !Number.isInteger(obj.stage) ||
    obj.stage < 0 ||
    obj.stage >= milestones.length ||
    !obj.draft
  )
    throw Error('Invalid backup');
  return { stage: obj.stage, draft: parseDraft(JSON.stringify(obj.draft), false) };
}

export function saveDraft(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  previous: string | null,
  draft: Draft,
) {
  if (storage.getItem(key) !== previous) return null;
  const raw = JSON.stringify(draft);
  storage.setItem(key, raw);
  return raw;
}
