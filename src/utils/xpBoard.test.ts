import test from 'node:test';
import assert from 'node:assert/strict';
import { indexed, stateFor, rankRows, xpPatch, calendar } from './xpBoard';
const now = Date.parse('2026-12-13T22:59:59Z');
const profile = { xp: 800, status: 'active' };
test('Existing balance is private and does not inflate current periods', () => {
  const state = stateFor(profile, now);
  assert.deepEqual([state.today,state.weekly,state.total,state.alias],[0,0,800,null]);
  assert.ok(!('scores' in indexed(state)));
  assert.deepEqual(xpPatch(profile,0,'exercise',now),{});
});
test('Warsaw midnight settles the week once, including idle weeks and DST', () => {
  const p = xpPatch(profile, 500, 'lesson', now);
  const state = stateFor(p, now + 1000);
  assert.deepEqual([state.week,state.weekly,state.today,state.previous,state.league],['2026-12-14',0,0,500,3]);
  assert.deepEqual(stateFor({xpBoard:state},now+2000),state);
  assert.equal(stateFor(p,now+8*86400000).league,0);
  assert.equal(calendar(Date.parse('2026-03-29T22:00Z')).week,'2026-03-30');
  assert.equal(calendar(Date.parse('2026-10-25T22:59Z')).week,'2026-10-19');
});
test('Shopping preserves earned XP, history is bounded and day reset preserves week', () => {
  let p = xpPatch(profile, 25, 'ad', now-86400000);
  for(let i=0;i<32;i++) p = xpPatch(p,-1,'shop',now+i);
  const s = stateFor(p,now+50);
  assert.deepEqual([s.total,s.today,s.weekly,s.history.length,s.history[0].delta],[825,0,25,30,-1]);
});
test('Only active opt-ins with positive scores appear, ties share rank and no private fields leak', () => {
  const s = stateFor(profile,now);
  const entry = (alias:string|null, weekly:number, status='active') => ({
    profile:{status,email:'secret',xpBoard:indexed({...s,alias,weekly})},isMe:false});
  const rows = rankRows([entry(null,400),entry('a',5),entry('b',10),entry('c',10),entry('d',40,'banned'),entry('e',0)],'week',now);
  assert.deepEqual(rows.map(r=>r.rank),[1,1,3]);
  assert.deepEqual(rows[2],{alias:'a',score:5,rank:3,league:0,isMe:false});
  assert.deepEqual(rankRows([entry('a',5)],'week',now+1000),[]);
  const active = indexed({...s,alias:'a',weekly:10});
  assert.ok('scores' in active && active.scores.week==='2026-12-07:000000000010');
  assert.ok(!('scores' in indexed({...stateFor({xpBoard:active},now),alias:null})));
});
