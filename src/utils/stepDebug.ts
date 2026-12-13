import { parse, type AnyNode as Node } from 'acorn';

export type Frame = { line: number; vars: [string, number][]; output?: number; test?: boolean };
export const exampleLoop =
  'let total = 0;\nfor (let i = 1; i <= 4; i++) {\n  total += i;\n}\nconsole.log(total);';

// Interpret a bounded numeric subset. Never evaluate source as JavaScript.
export function traceCode(source: string, en: boolean): Frame[] {
  const vars = new Map<string, number>(),
    constants = new Set<string>(),
    frames: Frame[] = [];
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
    frames.push({ line: line(n), vars: [...vars], ...extra });
  }
  function value(n: Node): number {
    tick(n);
    if (n.type === 'Literal' && typeof n.value === 'number') return n.value;
    if (n.type === 'Identifier')
      return vars.get(n.name) ?? fail(n, 'Nieznana zmienna ' + n.name, 'Unknown variable ' + n.name);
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
          vars.set(d.id.name, value(d.init));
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
  for (const stmt of program.body) execute(stmt);
  if (!frames.length) throw Error(en ? 'Enter a program' : 'Wpisz program');
  return frames;
}
