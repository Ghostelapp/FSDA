import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const activeSpan = new AsyncLocalStorage();
const randomId = (bytes) => randomBytes(bytes).toString('hex');
const validTraceparent = /^00-([a-f0-9]{32})-([a-f0-9]{16})-([a-f0-9]{2})$/;

function parseTraceparent(header) {
  const match = validTraceparent.exec(typeof header === 'string' ? header : '');
  if (!match || /^0+$/.test(match[1]) || /^0+$/.test(match[2])) return null;
  return { traceId: match[1], spanId: match[2], flags: match[3] };
}

async function span(name, parent, task, record) {
  const context = {
    traceId: parent?.traceId ?? randomId(16),
    spanId: randomId(8),
    parentId: parent?.spanId ?? null,
    flags: parent?.flags ?? '01',
  };
  const started = performance.now();
  try {
    return await activeSpan.run(context, task);
  } finally {
    record({ name, ...context, durationMs: performance.now() - started });
  }
}

function traceparent() {
  const ctx = activeSpan.getStore();
  return ['00', ctx.traceId, ctx.spanId, ctx.flags].join('-');
}

// The transport can be replaced with fetch in a second service. The test passes
// only the same headers and verifies the parent identifiers across that boundary.
export async function searchCourses({ send, queryDb, record }) {
  const backend = (headers) => span(
    'courses HTTP',
    parseTraceparent(headers.traceparent),
    () => span('SELECT courses', activeSpan.getStore(), queryDb, record),
    record,
  );
  return span('gateway HTTP', null, () => send({ traceparent: traceparent() }, backend), record);
}
