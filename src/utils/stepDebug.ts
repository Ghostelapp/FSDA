import { parse, type AnyNode as Node, type FunctionDeclaration } from 'acorn';

type Input = number | readonly number[];
class Returned {
  constructor(readonly result: number) {}
}
export type Frame = {
  stack?: string[];
  returned?: number;
  line: number;
  vars: [string, Input][];
  output?: number;
  test?: boolean;
};
export const exampleLoop =
  'let total = 0;\nfor (let i = 1; i <= 4; i++) {\n  total += i;\n}\nconsole.log(total);';

// Interpret a bounded numeric subset. Never evaluate source as JavaScript.
export function traceCode(source: string, en: boolean): Frame[] {
  let vars = new Map<string, Input>(),
    constants = new Set<string>();
  const frames: Frame[] = [],
    stack: string[] = [];
  const functions = new Map<string, FunctionDeclaration>();
  let steps = 0;
  const line = (n: Node) => n.loc!.start.line;
  function fail(n: Node, pl = 'Poza zakresem debuggera', eng = 'Outside debugger subset'): never {
    throw Error((en ? 'Line ' : 'Wiersz ') + line(n) + ' · ' + (en ? eng : pl));
  }
  function tick(n: Node) {
    if (++steps > 5000 || frames.length >= 300)
      fail(n, 'Limit kroków. Sprawdź warunek pętli.', 'Step limit. Check the loop condition.');
  }
  function frame(n: Node, extra: Partial<Frame> = {}) {
    tick(n);
    frames.push({ line: line(n), vars: [...vars], ...(stack.length ? { stack: [...stack] } : {}), ...extra });
  }
  // Read-only, flat numeric arrays. Calls use local parameters only.
  function input(n: Node): Input {
    if (n.type === 'ArrayExpression') {
      if (n.elements.length > 64) fail(n, 'Limit 64 elementów', 'Limit of 64 elements');
      return n.elements.map((el) => (el ? value(el) : fail(n)));
    }
    if (n.type === 'Identifier' && vars.has(n.name)) return vars.get(n.name)!;
    return value(n);
  }
  function call(n: Extract<Node, { type: 'CallExpression' }>): number {
    if (n.callee.type !== 'Identifier') return fail(n);
    const name = n.callee.name;
    const fn = functions.get(name);
    if (!fn || vars.has(name) || fn.params.length !== n.arguments.length)
      return fail(n, 'Sprawdź nazwę funkcji i liczbę argumentów', 'Check function name and argument count');
    if (stack.length >= 16)
      fail(
        n,
        'Limit 16 wywołań. Sprawdź warunek zakończenia.',
        'Call depth limit of 16. Check the base case.',
      );
    const args = n.arguments.map(input);
    const outer = vars,
      outerConst = constants;
    vars = new Map();
    constants = new Set();
    stack.push(name);
    try {
      fn.params.forEach((p, i) => {
        if (p.type !== 'Identifier' || vars.has(p.name) || p.name === 'arguments') return fail(p);
        vars.set(p.name, args[i]);
      });
      frame(fn);
      execute(fn.body);
      return fail(fn, 'Brakuje return z liczbą', 'Expected a numeric return');
    } catch (e) {
      if (e instanceof Returned) return e.result;
      throw e;
    } finally {
      stack.pop();
      vars = outer;
      constants = outerConst;
    }
  }
  function value(n: Node): number {
    tick(n);
    if (n.type === 'Literal' && typeof n.value === 'number') return n.value;
    if (n.type === 'Identifier') {
      const v = vars.get(n.name);
      if (v === undefined)
        return fail(n, 'Nieznana zmienna lokalna ' + n.name, 'Unknown local variable ' + n.name);
      return typeof v === 'number' ? v : fail(n, 'Użyj indeksu lub .length', 'Use an index or .length');
    }
    if (n.type === 'CallExpression') return call(n);
    if (n.type === 'MemberExpression') {
      const arr = input(n.object);
      if (typeof arr === 'number') return fail(n);
      if (!n.computed && n.property.type === 'Identifier' && n.property.name === 'length') return arr.length;
      if (!n.computed) return fail(n);
      const idx = value(n.property);
      if (!Number.isInteger(idx) || idx < 0 || idx >= arr.length)
        return fail(
          n,
          'Indeks poza tablicą. Wynik to undefined.',
          'Index out of bounds. Result is undefined.',
        );
      return arr[idx];
    }
    if (n.type === 'UnaryExpression' && n.operator === '-') return -value(n.argument);
    if (n.type === 'BinaryExpression') {
      const a = value(n.left),
        b = value(n.right);
      switch (n.operator) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return a / b;
        case '%':
          return a % b;
      }
    }
    return fail(n);
  }
  function test(n: Node) {
    if (n.type !== 'BinaryExpression') return fail(n);
    const a = value(n.left),
      b = value(n.right);
    let ok: boolean;
    switch (n.operator) {
      case '<':
        ok = a < b;
        break;
      case '>':
        ok = a > b;
        break;
      case '<=':
        ok = a <= b;
        break;
      case '>=':
        ok = a >= b;
        break;
      case '===':
        ok = a === b;
        break;
      case '!==':
        ok = a !== b;
        break;
      default:
        return fail(n);
    }
    frame(n, { test: ok });
    return ok;
  }
  function execute(n: Node): void {
    tick(n);
    switch (n.type) {
      case 'ReturnStatement': {
        if (!n.argument || !stack.length) fail(n);
        const returned = value(n.argument);
        frame(n, { returned });
        throw new Returned(returned);
      }
      case 'EmptyStatement':
        return;
      case 'BlockStatement': {
        const before = new Set(vars.keys());
        for (const s of n.body) execute(s);
        for (const name of vars.keys())
          if (!before.has(name)) {
            vars.delete(name);
            constants.delete(name);
          }
        return;
      }
      case 'VariableDeclaration': {
        if (n.kind === 'var') fail(n);
        for (const d of n.declarations) {
          if (d.id.type !== 'Identifier' || !d.init || vars.has(d.id.name) || vars.size >= 32) fail(d);
          vars.set(d.id.name, input(d.init));
          if (n.kind === 'const') constants.add(d.id.name);
          frame(d);
        }
        return;
      }
      case 'ExpressionStatement':
        return execute(n.expression);
      case 'AssignmentExpression':
      case 'UpdateExpression': {
        const target = n.type === 'AssignmentExpression' ? n.left : n.argument;
        if (target.type !== 'Identifier') fail(n);
        const prev = value(target);
        if (constants.has(target.name)) fail(n, 'Nie można zmienić const', 'Cannot reassign const');
        const rhs = n.type === 'AssignmentExpression' ? value(n.right) : 1;
        let result: number;
        switch (n.operator) {
          case '=':
            result = rhs;
            break;
          case '++':
          case '+=':
            result = prev + rhs;
            break;
          case '--':
          case '-=':
            result = prev - rhs;
            break;
          case '*=':
            result = prev * rhs;
            break;
          default:
            return fail(n);
        }
        vars.set(target.name, result);
        frame(n);
        return;
      }
      case 'IfStatement':
        if (test(n.test)) execute(n.consequent);
        else if (n.alternate) execute(n.alternate);
        return;
      case 'WhileStatement':
        while (test(n.test)) execute(n.body);
        return;
      case 'ForStatement': {
        if (!n.test || !n.update || n.init?.type !== 'VariableDeclaration') fail(n);
        execute(n.init);
        while (test(n.test)) {
          execute(n.body);
          execute(n.update);
        }
        for (const d of n.init.declarations)
          if (d.id.type === 'Identifier') {
            vars.delete(d.id.name);
            constants.delete(d.id.name);
          }
        return;
      }
      case 'CallExpression': {
        const c = n.callee;
        if (
          c.type === 'MemberExpression' &&
          !c.computed &&
          c.object.type === 'Identifier' &&
          c.object.name === 'console' &&
          !vars.has('console') &&
          c.property.type === 'Identifier' &&
          c.property.name === 'log' &&
          n.arguments.length === 1
        ) {
          frame(n, { output: value(n.arguments[0]) });
          return;
        }
      }
      default:
        fail(n);
    }
  }
  if (source.length > 4000) throw Error(en ? 'Limit 4000 characters' : 'Limit 4000 znaków');
  const program = parse(source, { ecmaVersion: 2022, locations: true });
  for (const stmt of program.body) {
    if (stmt.type !== 'FunctionDeclaration') continue;
    if (
      !stmt.id ||
      stmt.async ||
      stmt.generator ||
      stmt.params.length > 16 ||
      functions.has(stmt.id.name) ||
      stmt.id.name === 'console'
    )
      fail(stmt);
    functions.set(stmt.id.name, stmt);
  }
  for (const stmt of program.body) if (stmt.type !== 'FunctionDeclaration') execute(stmt);
  if (!frames.length) throw Error(en ? 'Enter a program' : 'Wpisz program');
  return frames;
}
