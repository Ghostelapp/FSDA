import type { Ticket } from '../data/teamTickets';
import { traceCode } from './stepDebug';

export function checkTicket(t: Ticket, line: number, patch: string, en: boolean) {
  const lines = t.source.split('\n');
  if (line !== t.line || !patch.trim() || patch.length > 200 || /[\r\n\u2028\u2029]/.test(patch))
    throw Error(en ? 'Edit one line' : 'Zmień jeden wiersz');
  lines[line - 1] = patch;
  return t.cases.map(([args, expected]) => {
    const source = lines.join('\n') + '\nconsole.log(check(' + args + '));';
    const frames = traceCode(source, en);
    const actual = frames.at(-1)?.output;
    return { args, source, actual, expected, pass: actual === expected };
  });
}
