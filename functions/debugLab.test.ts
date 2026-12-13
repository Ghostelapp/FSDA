import test from 'node:test';
import assert from 'node:assert/strict';
import { bugs, rewardKey } from '../src/data/debugLab';
import { getVerifiedActivityRewardAmount as verify } from './rewardValidation';
const answers: Record<string, string> = {
  label: 'mail',
  submit: 'submit',
  axis: 'column',
  box: 'border-box',
  rank: 'DESC',
  hint: 'aria-describedby',
  grid: '1fr',
  groups: 'HAVING',
  join: 'LEFT',
  price: 'function fix(price, qty) {\n  return price * qty;\n}',
  pass: 'function fix(score) {\n  return score >= 80;\n}',
  last: 'function fix(items) {\n  return items.at(-1) ?? null;\n}',
  name: 'function fix(name) {\n  return name.trim().toLowerCase();\n}',
  ok: 'function fix(status) {\n  return status>=200 && status<300;\n}',
  sum: 'function fix(points) {\n  return points.reduce((a,b)=>a+b,0);\n}',
  zero: 'function fix(limit) {\n  return limit ?? 5;\n}',
  sort: 'function fix(prices) {\n  return [...prices].sort((a,b)=>a-b);\n}',
  toggle: 'function fix(prev,id) {\n  return prev.includes(id)?prev.filter(x=>x!==id):[...prev,id];\n}',
  url: 'function fix(q) {\n  return "/find?q=" + encodeURIComponent(q);\n}',
  page: 'function fix(page,size) {\n  return (page-1)*size;\n}',
  filter: 'function fix(users) {\n  return users.filter(u=>u.active).map(u=>u.id);\n}',
  dedupe: 'function fix(ids) {\n  return [...new Set(ids)];\n}',
  discount: 'function fix(cents,percent) {\n  return Math.round(cents*(100-percent)/100);\n}',
  streak:
    'function fix(days) {\n  return Math.max(0,...days.map(Number).join("").split("0").map(x=>x.length));\n}',
  retry: 'function fix(method,code) {\n  return method==="GET" && (code===429 || code>=500 && code<600);\n}',
  response: 'function fix(body) {\n  return Array.isArray(body?.data?.items)?body.data.items:[];\n}',
  stale: 'function fix(currentId,id,oldText,text) {\n  return currentId===id?text:oldText;\n}',
  update: 'function fix(prev,index) {\n  return prev.map((x,i)=>i===index?x+1:x);\n}',
  batch:
    'function fix(items,size) {\n  return Array.from({length:Math.ceil(items.length/size)},(_,i)=>items.slice(i*size,i*size+size));\n}',
  range: 'function fix(rows,start,end) {\n  return rows.slice(Math.max(0,start),end+1);\n}',
};
test('30 distinct rewards', () => {
  assert.equal(new Set(bugs.map(rewardKey)).size, 30);
  for (const n of [1, 2, 3]) assert.equal(bugs.filter((b) => b.level === n).length, 10);
});
for (const b of bugs)
  test('debug ' + b.id, async () => {
    const run = (code: string) => verify(rewardKey(b), { code }, '2026-12-13');
    assert.equal(await run(b.starter), null);
    assert.equal(await run(answers[b.id]), b.level * 10);
  });
test('invalid submissions', async () => {
  for (const code of ['', 'function fix(', 'while(true){}'])
    assert.equal(await verify('debug-lab-price', { code }, '2026-12-13'), null);
});
