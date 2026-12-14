import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmedRewards } from './confirmedRewards';

test('local success, missing claims and a different account cannot confirm rewards', () => {
  const reward = 'daily-example';
  const user = { id: 'alice', claimedRewards: [] as string[] };
  assert.equal(confirmedRewards(user, 'alice').has(reward), false);
  user.claimedRewards.push(reward, reward);
  assert.equal(confirmedRewards(user, 'alice').size, 1);
  assert.equal(confirmedRewards(user, 'bob').has(reward), false);
  assert.equal(confirmedRewards({id:'bob'}, 'bob').size, 0);
});

test('local profile claims remain available to guests', () => {
  assert.ok(confirmedRewards({id:'guest', claimedRewards:['api-1']}, null).has('api-1'));
});
