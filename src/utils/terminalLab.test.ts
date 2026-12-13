import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLab, runLab, root } from './terminalLab';
import { tasks, scenario } from '../components/TerminalPractice';

function session(en = false) {
  let state = createLab(en);
  return {
    get s() {
      return state;
    },
    run(...cmds: string[]) {
      let output = '';
      for (const cmd of cmds) {
        const result = runLab(state, cmd, en);
        assert.ok(result.ok, cmd + ' → ' + result.text);
        state = result.state;
        output = result.text;
      }
      return output;
    },
    reject(cmd: string) {
      const result = runLab(state, cmd, en);
      assert.equal(result.ok, false, cmd);
      assert.equal(result.state, state);
    },
  };
}

test('relative, absolute, parent and home paths use the same virtual tree', () => {
  const t = session();
  assert.equal(t.run('cd src', 'pwd'), root + '/src');
  assert.equal(t.run('ls'), 'App.tsx');
  assert.equal(t.run('cd ..', 'pwd'), root);
  assert.equal(t.run('cd public', 'ls'), 'index.html');
  assert.match(t.run('cat ../package.json'), /vite/);
  assert.equal(t.run('cd', 'pwd'), '/home/student');
  assert.equal(t.run('cd app', 'pwd'), root);
  t.reject('cd /etc');
  t.reject('cd missing');
  t.reject('rm -r ~/app');
  assert.equal(t.run('pwd'), root);
});
test('quoted paths, append, move and recursive removal are virtual and atomic', () => {
  const t = session();
  t.run(
    'mkdir -p "a folder/test"',
    'cd "a folder/test"',
    'touch a',
    'echo "hello world" > a',
    'echo two >> a',
    'cp a b',
    'mv b c',
  );
  assert.equal(t.run('cat c'), 'hello world\ntwo');
  t.reject('rm a missing');
  assert.equal(t.run('ls'), 'a  c');
  t.reject('rm -r ..');
  t.run('cd ~/app');
  t.reject('rmdir "a folder"');
  t.run('rm -r "a folder"');
  assert.doesNotMatch(t.run('tree'), /folder/);
  t.reject('touch .git/config');
  t.reject('touch "oops');
});
test('staging freezes contents until another add; switching branches preserves snapshots', () => {
  const t = session();
  t.reject('git add .');
  t.run('git init');
  t.reject('git commit -m "bad"');
  t.run('echo base > file', 'git add .', 'echo later > file', 'git commit -m "first"');
  assert.match(t.run('git diff'), /- base\n\+ later/);
  t.run('git switch -c feature/auth');
  t.reject('git switch -c feature/auth');
  t.run('git add file', 'git commit -m "second"', 'git switch main');
  assert.equal(t.run('cat file'), 'base');
  assert.doesNotMatch(t.run('git log'), /second/);
  t.run('git merge feature/auth');
  assert.equal(t.run('cat file'), 'later');
  t.run('rm file', 'git add .', 'git commit -m "delete"', 'git switch feature/auth');
  assert.equal(t.run('cat file'), 'later');
});
test('guided commands earn all eight badges and preserve both parents in both locales', () => {
  for (const en of [true, false]) {
    const t = session(en);
    t.run(...tasks.map((row) => row[3]).filter(Boolean), ...scenario);
    assert.equal(t.s.badges.size, 8);
    assert.equal(t.s.commits.at(-1)?.parents.length, 2);
    assert.equal(t.run('cat plan.txt'), 'main + feature');
    assert.equal(t.s.merge, undefined);
    assert.ok(t.run('git log').includes('feature'));
  }
});
test('conflicts prevent staging markers and abort restores original branch', () => {
  const t = session();
  t.run(...scenario.slice(0, 14));
  assert.match(t.run('cat plan.txt'), /<<<<<<< HEAD/);
  t.reject('git add .');
  t.reject('git commit -m "bad"');
  t.reject('git switch feature/plan');
  t.run('touch personal.txt', 'git merge --abort');
  assert.match(t.run('ls'), /personal.txt/);
  assert.equal(t.run('cat plan.txt'), 'main');
  assert.ok(!t.s.badges.has('resolve'));
});
test('non-overlapping branch changes merge automatically; dirty working tree blocks checkout', () => {
  const t = session();
  t.run(
    'git init',
    'git add .',
    'git commit -m "base"',
    'git switch -c dev',
    'touch one',
    'git add .',
    'git commit -m "one"',
    'git switch main',
    'touch two',
  );
  t.reject('git switch dev');
  t.run('git add .', 'git commit -m "two"', 'git merge dev');
  assert.match(t.run('ls'), /one.*two/);
  assert.equal(t.s.commits.at(-1)?.parents.length, 2);
});
