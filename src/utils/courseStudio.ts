import { milestones } from '../data/courseStudio';
import { STRICT_SANDBOX_CSP } from './sandboxExecutor';
import type { ZipEntryInput } from './zipBuilder';

export function starter(en: boolean) {
  return {
    html: `<main>
  <h1>Taskboard</h1>
  <form id="tasks">
    <label for="title">${en ? 'Task' : 'Zadanie'}</label>
    <input id="title" required maxlength="100">
    <button>${en ? 'Add' : 'Dodaj'}</button>
  </form>
  <ul id="list" aria-live="polite"></ul>
</main>`,
    css: `body { font: 16px system-ui; margin: 20px; color: #14283f }
form { display: flex; flex-wrap: wrap; align-items: center; gap: 8px }
input, button { font: inherit; padding: 8px; max-width: 100%; box-sizing: border-box }
button { background: #135693; color: white; border: 0; border-radius: 6px }
li { padding: 6px }`,
    js: `const form = document.querySelector('#tasks');
const field = document.querySelector('#title');
const list = document.querySelector('#list');
form.addEventListener('submit', event => {
  event.preventDefault();
  const title = field.value.trim();
  if (!title) return;
  const row = document.createElement('li');
  row.textContent = title;
  list.append(row);
  form.reset();
  field.focus();
});`,
    done: [] as number[],
    basics: [] as number[],
    notes: Array<string>(15).fill(''),
    problem: '',
    decision: '',
    result: '',
    repo: '',
    demo: '',
  };
}
export type Draft = ReturnType<typeof starter>;
export function parseDraft(raw: string | null, en: boolean): Draft {
  const seed = starter(en);
  if (!raw) return seed;
  const obj = JSON.parse(raw);
  for (const [key, value] of Object.entries(seed)) {
    const field = obj?.[key];
    if (
      typeof value === 'string'
        ? typeof field !== 'string'
        : !Array.isArray(field) ||
          (key === 'notes'
            ? field.length !== 15 || field.some((v: unknown) => typeof v !== 'string')
            : field.some((n: number) => !Number.isInteger(n) || n < 0 || n >= (key === 'done' ? 15 : 4)) ||
              new Set(field).size !== field.length)
    )
      throw Error('Invalid project');
  }
  return Object.fromEntries(Object.keys(seed).map(key => [key, obj[key]])) as Draft;
}
export function preview(d: Draft) {
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${STRICT_SANDBOX_CSP}"><style>body{background:white}${d.css}</style><body>${d.html}<script>${d.js}</script></body>`;
}
export function safeLink(input: string) {
  try {
    const u = new URL(input);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
  } catch {
    return '';
  }
}
export function portfolio(d: Draft, en: boolean) {
  const plain = (s: string) =>
    s.replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;')).replace(/([\\[\]`*_])/g, '\\$1');
  return [
    '# Taskboard',
    ...[
      ['Problem', 'Problem', d.problem],
      ['Decyzja techniczna', 'Technical decision', d.decision],
      ['Wynik testu', 'Test result', d.result],
    ].map(([pl, eng, v]) => '## ' + (en ? eng : pl) + '\n\n' + plain(v)),
    ...[d.repo, d.demo].map(safeLink).filter(Boolean),
    '## ' + (en ? 'Progress' : 'Postęp'),
    ...milestones.map(
      (m, i) => '- [' + (d.done.includes(i) ? 'x' : ' ') + '] ' + m.title[+en] + ' — ' + plain(d.notes[i]),
    ),
  ].join('\n\n');
}
const server = `import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files = new Map([['/', ['index.html','text/html']], ['/style.css',['style.css','text/css']], ['/app.js',['app.js','text/javascript']]]);
export const server = createServer(async (req,res)=>{
  const path = req.url.split('?')[0];
  const send = (status,type,body) => res.writeHead(status,{'Content-Type': type+'; charset=utf-8'}).end(body);
  if(req.method!=='GET') return send(405,'text/plain','Method not allowed');
  if(path==='/health') return send(200,'application/json','{"ok":true}');
  if(path==='/api/tasks') return send(200,'application/json','[]');
  const file=files.get(path);
  if(!file) return send(404,'text/plain','Not found');
  try { send(200,file[1],await readFile(new URL('./public/'+file[0],import.meta.url))); }
  catch {send(500,'text/plain','Missing asset');}
});
`;
export function projectFiles(d: Draft, en: boolean): ZipEntryInput[] {
  return [
    {
      path: 'public/index.html',
      data:
        '<!doctype html>\n<html lang="' +
        (en ? 'en' : 'pl') +
        '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Taskboard</title><link rel="stylesheet" href="/style.css"></head><body>\n' +
        d.html +
        '\n<script src="/app.js"></script></body></html>',
    },
    { path: 'public/style.css', data: d.css },
    { path: 'public/app.js', data: d.js },
    {
      path: 'package.json',
      data: JSON.stringify(
        {
          name: 'taskboard',
          private: true,
          scripts: { start: 'node start.mjs', test: 'node --test smoke.test.mjs' },
        },
        null,
        2,
      ),
    },
    { path: 'server.mjs', data: server },
    {
      path: 'start.mjs',
      data: `import {server} from './server.mjs';
server.listen(Number(process.env.PORT || 3000),process.env.HOST || '127.0.0.1',()=>console.log('Taskboard',server.address()));`,
    },
    {
      path: 'smoke.test.mjs',
      data: `import test from 'node:test';
import assert from 'node:assert/strict';
import {server} from './server.mjs';
test('Taskboard HTTP',async t=>{
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  t.after(()=>server.close());
  const get=path=>fetch('http://127.0.0.1:'+server.address().port+path);
  for(const path of ['/','/app.js','/style.css']) assert.equal((await get(path)).status,200);
  assert.deepEqual(await (await get('/health')).json(),{ok:true});
  assert.equal((await get('/missing')).status,404);
});`,
    },
    { path: '.gitignore', data: 'node_modules/\n.env*\ndist/\n' },
    {
      path: 'README.md',
      data:
        (en
          ? 'Node 22 or later. Run npm test then npm start. Open http://localhost:3000. The starter stores tasks in the page only. GET /api/tasks is a stub.'
          : 'Node 22 lub nowszy. Uruchom npm test i npm start. Otwórz http://localhost:3000. Wersja startowa przechowuje zadania tylko na stronie. GET /api/tasks to przykładowa odpowiedź.') +
        '\n\n' +
        portfolio(d, en),
    },
    {
      path: 'WORKSHOP.md',
      data: milestones
        .map((m, i) =>
          [
            '## ' + (i + 1) + ' · ' + m.title[+en],
            m.task[+en],
            m.check[+en],
            '    ' + m.sample.replaceAll('\n', '\n    '),
          ].join('\n\n'),
        )
        .join('\n\n'),
    },
  ];
}
