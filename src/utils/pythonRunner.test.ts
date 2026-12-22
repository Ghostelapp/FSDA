import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPython, verifyPythonChallenge } from './pythonRunner';
import { PYTHON_COURSE_LESSONS, PYTHON_PLAYGROUND_PRESETS } from '../data/pythonCourseData';

test('Python runner executes variables, f-strings, arithmetic, and slicing', () => {
  const res = runPython(`
name = "Python"
val = 19.5
print(f"{name} {val:.2f}")
print(name[::-1])
print(17 // 5, 17 % 5, 2 ** 4)
`);
  assert.equal(res.ok, true, res.error);
  assert.deepEqual(res.output, ['Python 19.50', 'nohtyP', '3 2 16']);
});

test('Python runner supports comprehensions, sets, dicts, lambdas, and recursion', () => {
  const res = runPython(`
nums = [1, 2, 3, 4, 5, 6]
evens = [n * 10 for n in nums if n % 2 == 0]
shared = sorted(set(["a", "b", "c"]) & set(["b", "c", "d"]))
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
print(evens)
print(shared)
print(fib(7))
`);
  assert.equal(res.ok, true, res.error);
  assert.deepEqual(res.output, ['[20, 40, 60]', "['b', 'c']", '13']);
});

test('Python runner guards against infinite loops cleanly', () => {
  const res = runPython(`
while True:
    x = 1
`, 500);
  assert.equal(res.ok, false);
  assert.ok(res.error && res.error.length > 0);
});

test('All 18 Python course lessons have valid examples, failing starter code, and passing solutions', () => {
  assert.equal(PYTHON_COURSE_LESSONS.length, 18);

  for (const lesson of PYTHON_COURSE_LESSONS) {
    const exampleRun = runPython(lesson.exampleCode);
    assert.equal(exampleRun.ok, true, `Example failed in ${lesson.id}: ${exampleRun.error}`);

    const solCheck = verifyPythonChallenge(lesson.solutionCode, lesson.tests, false);
    assert.equal(
      solCheck.run.ok,
      true,
      `Solution runtime error in ${lesson.id}: ${solCheck.run.error}`,
    );
    assert.equal(
      solCheck.allPassed,
      true,
      `Solution failed tests in ${lesson.id}: ${JSON.stringify(solCheck.results)}`,
    );

    const starterCheck = verifyPythonChallenge(lesson.starterCode, lesson.tests, false);
    assert.equal(
      starterCheck.allPassed,
      false,
      `Starter code unexpectedly passed all tests in ${lesson.id}`,
    );
  }
});

test('All Python playground presets run cleanly and produce output', () => {
  for (const preset of PYTHON_PLAYGROUND_PRESETS) {
    const res = runPython(preset.code);
    assert.equal(res.ok, true, `Preset ${preset.id} failed: ${res.error}`);
    assert.ok(res.output.length > 0, `Preset ${preset.id} produced no output`);
  }
});
