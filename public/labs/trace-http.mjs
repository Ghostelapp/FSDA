import { createServer } from 'node:http';
import { context, propagation, trace, SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { AlwaysOnSampler, ParentBasedSampler, TracerProvider, SimpleSpanProcessor } from '@opentelemetry/sdk-trace';

const service = process.argv[2];
if (service !== 'gateway' && service !== 'api') throw new Error('Use gateway or api.');

const exporter = {
  export(spans, complete) {
    for (const span of spans) {
      const { traceId, spanId } = span.spanContext();
      const [seconds, nanos] = span.duration;
      const result = {
        event: 'span', name: span.name, traceId, spanId,
        parentId: span.parentSpanContext?.spanId ?? null,
        durationMs: seconds * 1000 + nanos / 1e6,
      };
      if (process.send) process.send(result);
      else console.log(JSON.stringify(result));
    }
    complete({ code: 0 });
  },
  async shutdown() {},
};
const provider = new TracerProvider({
  sampler: new ParentBasedSampler({ root: new AlwaysOnSampler() }),
  spanProcessors: [new SimpleSpanProcessor({ exporter })],
});
context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
propagation.setGlobalPropagator(new W3CTraceContextPropagator());
trace.setGlobalTracerProvider(provider);
const tracer = trace.getTracer('fsda-trace-lab');
const upstream = process.env.FSDA_TRACE_API_URL;
if (service === 'gateway' && (!upstream || !/^http:\/\/127\.0\.0\.1:\d+$/.test(upstream))) {
  throw new Error('Set FSDA_TRACE_API_URL to the local API address.');
}

const server = createServer((request, response) => {
  if (request.url !== '/courses') {
    response.writeHead(404).end();
    return;
  }
  const incoming = propagation.extract(context.active(), request.headers);
  tracer.startActiveSpan(service, { kind: SpanKind.SERVER }, incoming, async span => {
    try {
      if (service === 'gateway') {
        const headers = {};
        propagation.inject(context.active(), headers);
        const result = await fetch(upstream + '/courses', { headers, signal: AbortSignal.timeout(3000) });
        const body = await result.text();
        response.writeHead(result.status, { 'content-type': 'application/json' }).end(body);
      } else {
        response.writeHead(200, { 'content-type': 'application/json' }).end('["SQL"]');
      }
    } catch (error) {
      span.recordException(error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      response.writeHead(502).end();
    } finally {
      span.end();
    }
  });
});
server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port;
  if (process.send) process.send({ event: 'ready', url });
  else console.log(url);
});
