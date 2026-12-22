/**
 * Sandboxed in-browser Python 3 subset interpreter for the FSDA Python Course.
 * Zero external dependencies — runs synchronously and safely on web, iOS, and Android
 * with a strict execution step budget to prevent infinite loops.
 */

export interface PythonRunResult {
  ok: boolean;
  output: string[];
  error?: string;
  errorLine?: number;
  globals: Record<string, unknown>;
}

export interface PythonTestCase {
  id: string;
  labelPl: string;
  labelEn: string;
  /** Optional Python expression evaluated after student code runs; must evaluate to truthy */
  assertExpr?: string;
  /** Optional expected stdout line(s) check */
  expectedOutputIncludes?: string;
  /** Optional exact trimmed stdout check */
  expectedOutputExact?: string;
  /** Optional check that a function/variable exists in globals */
  requiredGlobal?: string;
}

export interface PythonTestResult {
  id: string;
  label: string;
  passed: boolean;
  detail?: string;
}

class PyRuntimeError extends Error {
  line: number;
  kind: string;
  constructor(kind: string, message: string, line = 1) {
    super(`${kind}: ${message}`);
    this.kind = kind;
    this.line = line;
  }
}

class ReturnSignal {
  value: PyValue;
  constructor(value: PyValue) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

type PyFunction = {
  __pyType: 'function';
  name: string;
  params: Array<{ name: string; defaultExpr?: Expr }>;
  body: Stmt[];
  closure: Env;
  lambdaExpr?: Expr;
};

type PyBuiltin = {
  __pyType: 'builtin';
  name: string;
  fn: (args: PyValue[], kwargs: Record<string, PyValue>, ctx: ExecContext, line: number) => PyValue;
};

type PySet = {
  __pyType: 'set';
  items: PyValue[];
};

type PyTuple = {
  __pyType: 'tuple';
  items: PyValue[];
};

type PyDict = {
  __pyType: 'dict';
  entries: Array<[PyValue, PyValue]>;
};

type PyValue =
  | null
  | boolean
  | number
  | string
  | PyValue[]
  | PySet
  | PyTuple
  | PyDict
  | PyFunction
  | PyBuiltin;

// ---- Tokenizer ----
type TokType =
  | 'NEWLINE'
  | 'INDENT'
  | 'DEDENT'
  | 'NUMBER'
  | 'STRING'
  | 'FSTRING'
  | 'IDENT'
  | 'OP'
  | 'EOF';

interface Token {
  type: TokType;
  value: string;
  line: number;
}

const KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'break',
  'continue',
  'def',
  'elif',
  'else',
  'for',
  'if',
  'in',
  'is',
  'lambda',
  'not',
  'or',
  'pass',
  'return',
  'while',
]);

const TWO_CHAR_OPS = new Set(['==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/=', '%=', '->']);
const THREE_CHAR_OPS = new Set(['//=', '**=']);

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const rawLines = source.replace(/\r\n?/g, '\n').split('\n');
  const indentStack = [0];
  let parenDepth = 0;

  for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx += 1) {
    const lineNum = lineIdx + 1;
    const line = rawLines[lineIdx];

    // Skip blank or comment-only lines when not inside parens
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (parenDepth === 0) {
      let indent = 0;
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === ' ') indent += 1;
        else if (line[i] === '\t') indent += 4;
        else break;
      }

      const currentIndent = indentStack[indentStack.length - 1];
      if (indent > currentIndent) {
        indentStack.push(indent);
        tokens.push({ type: 'INDENT', value: '', line: lineNum });
      } else if (indent < currentIndent) {
        while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
          indentStack.pop();
          tokens.push({ type: 'DEDENT', value: '', line: lineNum });
        }
        if (indent !== indentStack[indentStack.length - 1]) {
          throw new PyRuntimeError('IndentationError', 'unindent does not match any outer indentation level', lineNum);
        }
      }
    }

    let i = 0;
    while (i < line.length) {
      const ch = line[i];
      if (ch === ' ' || ch === '\t') {
        i += 1;
        continue;
      }
      if (ch === '#') {
        break;
      }

      // f-string
      if ((ch === 'f' || ch === 'F') && (line[i + 1] === '"' || line[i + 1] === "'")) {
        const quote = line[i + 1];
        i += 2;
        let val = '';
        let closed = false;
        while (i < line.length) {
          if (line[i] === '\\' && i + 1 < line.length) {
            const nxt = line[i + 1];
            if (nxt === 'n') val += '\n';
            else if (nxt === 't') val += '\t';
            else val += nxt;
            i += 2;
            continue;
          }
          if (line[i] === quote) {
            i += 1;
            closed = true;
            break;
          }
          val += line[i];
          i += 1;
        }
        if (!closed) {
          throw new PyRuntimeError('SyntaxError', 'unterminated f-string literal', lineNum);
        }
        tokens.push({ type: 'FSTRING', value: val, line: lineNum });
        continue;
      }

      // Regular string
      if (ch === '"' || ch === "'") {
        const quote = ch;
        const isTriple = line.slice(i, i + 3) === quote.repeat(3);
        i += isTriple ? 3 : 1;
        let val = '';
        let closed = false;
        while (i < line.length) {
          if (isTriple && line.slice(i, i + 3) === quote.repeat(3)) {
            i += 3;
            closed = true;
            break;
          }
          if (!isTriple && line[i] === '\\' && i + 1 < line.length) {
            const nxt = line[i + 1];
            if (nxt === 'n') val += '\n';
            else if (nxt === 't') val += '\t';
            else val += nxt;
            i += 2;
            continue;
          }
          if (!isTriple && line[i] === quote) {
            i += 1;
            closed = true;
            break;
          }
          val += line[i];
          i += 1;
        }
        if (!closed) {
          throw new PyRuntimeError('SyntaxError', 'unterminated string literal', lineNum);
        }
        tokens.push({ type: 'STRING', value: val, line: lineNum });
        continue;
      }

      // Numbers
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(line[i + 1] || ''))) {
        let start = i;
        let seenDot = ch === '.';
        i += 1;
        while (i < line.length) {
          if (/\d/.test(line[i]) || line[i] === '_') {
            i += 1;
          } else if (line[i] === '.' && !seenDot) {
            seenDot = true;
            i += 1;
          } else {
            break;
          }
        }
        tokens.push({ type: 'NUMBER', value: line.slice(start, i).replace(/_/g, ''), line: lineNum });
        continue;
      }

      // Identifiers & keywords
      if (/[A-Za-z_\p{L}]/u.test(ch)) {
        const start = i;
        i += 1;
        while (i < line.length && /[A-Za-z0-9_\p{L}]/u.test(line[i])) {
          i += 1;
        }
        tokens.push({ type: 'IDENT', value: line.slice(start, i), line: lineNum });
        continue;
      }

      // Operators & punctuation
      const three = line.slice(i, i + 3);
      if (THREE_CHAR_OPS.has(three)) {
        tokens.push({ type: 'OP', value: three, line: lineNum });
        i += 3;
        continue;
      }
      const two = line.slice(i, i + 2);
      if (TWO_CHAR_OPS.has(two)) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        i += 2;
        continue;
      }

      if ('()[]{}'.includes(ch)) {
        if ('([{'.includes(ch)) parenDepth += 1;
        else parenDepth = Math.max(0, parenDepth - 1);
      }

      if ('()[]{}:,.=+-*/%<>&|^'.includes(ch)) {
        tokens.push({ type: 'OP', value: ch, line: lineNum });
        i += 1;
        continue;
      }

      throw new PyRuntimeError('SyntaxError', `unexpected character '${ch}'`, lineNum);
    }

    if (parenDepth === 0) {
      tokens.push({ type: 'NEWLINE', value: '\n', line: lineNum });
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', value: '', line: rawLines.length });
  }
  tokens.push({ type: 'EOF', value: '', line: rawLines.length });
  return tokens;
}

// ---- AST Nodes ----
type Stmt =
  | { kind: 'expr'; expr: Expr; line: number }
  | { kind: 'assign'; targets: Expr[]; op: string; value: Expr; line: number }
  | { kind: 'if'; branches: Array<{ test: Expr; body: Stmt[] }>; elseBody: Stmt[]; line: number }
  | { kind: 'while'; test: Expr; body: Stmt[]; line: number }
  | { kind: 'for'; targets: string[]; iter: Expr; body: Stmt[]; line: number }
  | { kind: 'def'; name: string; params: Array<{ name: string; defaultExpr?: Expr }>; body: Stmt[]; line: number }
  | { kind: 'return'; value?: Expr; line: number }
  | { kind: 'break'; line: number }
  | { kind: 'continue'; line: number }
  | { kind: 'pass'; line: number }
  | { kind: 'assert'; test: Expr; msg?: Expr; line: number };

type Expr =
  | { kind: 'literal'; value: PyValue; line: number }
  | { kind: 'fstring'; raw: string; line: number }
  | { kind: 'var'; name: string; line: number }
  | { kind: 'list'; items: Expr[]; line: number }
  | { kind: 'listcomp'; expr: Expr; targets: string[]; iter: Expr; cond?: Expr; line: number }
  | { kind: 'tuple'; items: Expr[]; line: number }
  | { kind: 'set'; items: Expr[]; line: number }
  | { kind: 'dict'; entries: Array<[Expr, Expr]>; line: number }
  | { kind: 'unary'; op: string; operand: Expr; line: number }
  | { kind: 'binary'; op: string; left: Expr; right: Expr; line: number }
  | { kind: 'compare'; left: Expr; ops: Array<{ op: string; right: Expr }>; line: number }
  | { kind: 'ternary'; body: Expr; test: Expr; orelse: Expr; line: number }
  | { kind: 'call'; callee: Expr; args: Array<{ name?: string; expr: Expr }>; line: number }
  | { kind: 'attr'; obj: Expr; name: string; line: number }
  | { kind: 'subscript'; obj: Expr; index: Expr; line: number }
  | { kind: 'slice'; obj: Expr; start?: Expr; stop?: Expr; step?: Expr; line: number }
  | { kind: 'lambda'; params: Array<{ name: string; defaultExpr?: Expr }>; body: Expr; line: number };

// ---- Parser ----
class Parser {
  tokens: Token[];
  pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  peek(offset = 0): Token {
    return this.tokens[this.pos + offset] || this.tokens[this.tokens.length - 1];
  }

  next(): Token {
    return this.tokens[this.pos++];
  }

  match(type: TokType, value?: string): boolean {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  expect(type: TokType, value?: string): Token {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos += 1;
      return t;
    }
    throw new PyRuntimeError(
      'SyntaxError',
      `expected ${value ?? type}, got '${t.value || t.type}'`,
      t.line
    );
  }

  parseProgram(): Stmt[] {
    const stmts: Stmt[] = [];
    while (this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      stmts.push(this.parseStmt());
    }
    return stmts;
  }

  parseBlock(): Stmt[] {
    this.expect('OP', ':');
    // Support single-line block: if x: return 1
    if (this.peek().type !== 'NEWLINE') {
      return [this.parseSimpleStmt()];
    }
    this.expect('NEWLINE');
    this.expect('INDENT');
    const body: Stmt[] = [];
    while (this.peek().type !== 'DEDENT' && this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      body.push(this.parseStmt());
    }
    this.expect('DEDENT');
    return body;
  }

  parseStmt(): Stmt {
    const t = this.peek();
    if (t.type === 'IDENT') {
      if (t.value === 'if') return this.parseIf();
      if (t.value === 'while') return this.parseWhile();
      if (t.value === 'for') return this.parseFor();
      if (t.value === 'def') return this.parseDef();
    }
    const stmt = this.parseSimpleStmt();
    if (this.peek().type === 'NEWLINE') this.next();
    return stmt;
  }

  parseSimpleStmt(): Stmt {
    const t = this.peek();
    if (t.type === 'IDENT' && t.value === 'pass') {
      this.next();
      return { kind: 'pass', line: t.line };
    }
    if (t.type === 'IDENT' && t.value === 'break') {
      this.next();
      return { kind: 'break', line: t.line };
    }
    if (t.type === 'IDENT' && t.value === 'continue') {
      this.next();
      return { kind: 'continue', line: t.line };
    }
    if (t.type === 'IDENT' && t.value === 'return') {
      this.next();
      if (this.peek().type === 'NEWLINE' || this.peek().type === 'EOF' || this.peek().type === 'DEDENT') {
        return { kind: 'return', line: t.line };
      }
      const val = this.parseExprOrTuple();
      return { kind: 'return', value: val, line: t.line };
    }
    if (t.type === 'IDENT' && t.value === 'assert') {
      this.next();
      const test = this.parseExpr();
      let msg: Expr | undefined;
      if (this.match('OP', ',')) {
        msg = this.parseExpr();
      }
      return { kind: 'assert', test, msg, line: t.line };
    }

    const first = this.parseExpr();
    const targets: Expr[] = [first];
    while (this.match('OP', ',')) {
      if (this.peek().type === 'NEWLINE' || this.peek().type === 'EOF' || this.peek().value === '=') break;
      targets.push(this.parseExpr());
    }

    const opTok = this.peek();
    if (
      opTok.type === 'OP' &&
      ['=', '+=', '-=', '*=', '/=', '//=', '%=', '**='].includes(opTok.value)
    ) {
      this.next();
      const value = this.parseExprOrTuple();
      return { kind: 'assign', targets, op: opTok.value, value, line: t.line };
    }

    const expr: Expr = targets.length > 1 ? { kind: 'tuple', items: targets, line: t.line } : first;
    return { kind: 'expr', expr, line: t.line };
  }

  parseIf(): Stmt {
    const start = this.expect('IDENT', 'if');
    const test = this.parseExpr();
    const body = this.parseBlock();
    const branches = [{ test, body }];
    while (this.peek().type === 'IDENT' && this.peek().value === 'elif') {
      this.next();
      const eTest = this.parseExpr();
      const eBody = this.parseBlock();
      branches.push({ test: eTest, body: eBody });
    }
    let elseBody: Stmt[] = [];
    if (this.peek().type === 'IDENT' && this.peek().value === 'else') {
      this.next();
      elseBody = this.parseBlock();
    }
    return { kind: 'if', branches, elseBody, line: start.line };
  }

  parseWhile(): Stmt {
    const start = this.expect('IDENT', 'while');
    const test = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'while', test, body, line: start.line };
  }

  parseFor(): Stmt {
    const start = this.expect('IDENT', 'for');
    const targets: string[] = [this.expect('IDENT').value];
    while (this.match('OP', ',')) {
      targets.push(this.expect('IDENT').value);
    }
    this.expect('IDENT', 'in');
    const iter = this.parseExprOrTuple();
    const body = this.parseBlock();
    return { kind: 'for', targets, iter, body, line: start.line };
  }

  parseDef(): Stmt {
    const start = this.expect('IDENT', 'def');
    const name = this.expect('IDENT').value;
    this.expect('OP', '(');
    const params: Array<{ name: string; defaultExpr?: Expr }> = [];
    while (!this.match('OP', ')')) {
      const pName = this.expect('IDENT').value;
      let defaultExpr: Expr | undefined;
      if (this.match('OP', '=')) {
        defaultExpr = this.parseExpr();
      }
      params.push({ name: pName, defaultExpr });
      if (!this.match('OP', ',')) {
        this.expect('OP', ')');
        break;
      }
    }
    const body = this.parseBlock();
    return { kind: 'def', name, params, body, line: start.line };
  }

  parseExprOrTuple(): Expr {
    const first = this.parseExpr();
    if (!this.match('OP', ',')) return first;
    const items = [first];
    while (
      this.peek().type !== 'NEWLINE' &&
      this.peek().type !== 'EOF' &&
      this.peek().type !== 'DEDENT' &&
      this.peek().value !== ':' &&
      this.peek().value !== ')' &&
      this.peek().value !== ']'
    ) {
      items.push(this.parseExpr());
      if (!this.match('OP', ',')) break;
    }
    return { kind: 'tuple', items, line: first.line };
  }

  parseExpr(): Expr {
    if (this.peek().type === 'IDENT' && this.peek().value === 'lambda') {
      const start = this.next();
      const params: Array<{ name: string; defaultExpr?: Expr }> = [];
      while (this.peek().value !== ':') {
        const pName = this.expect('IDENT').value;
        let defaultExpr: Expr | undefined;
        if (this.match('OP', '=')) {
          defaultExpr = this.parseExpr();
        }
        params.push({ name: pName, defaultExpr });
        if (!this.match('OP', ',')) break;
      }
      this.expect('OP', ':');
      const body = this.parseExpr();
      return { kind: 'lambda', params, body, line: start.line };
    }

    const expr = this.parseOr();
    if (this.peek().type === 'IDENT' && this.peek().value === 'if') {
      this.next();
      const test = this.parseOr();
      this.expect('IDENT', 'else');
      const orelse = this.parseExpr();
      return { kind: 'ternary', body: expr, test, orelse, line: expr.line };
    }
    return expr;
  }

  parseOr(): Expr {
    let left = this.parseAnd();
    while (this.peek().type === 'IDENT' && this.peek().value === 'or') {
      const op = this.next();
      const right = this.parseAnd();
      left = { kind: 'binary', op: 'or', left, right, line: op.line };
    }
    return left;
  }

  parseAnd(): Expr {
    let left = this.parseNot();
    while (this.peek().type === 'IDENT' && this.peek().value === 'and') {
      const op = this.next();
      const right = this.parseNot();
      left = { kind: 'binary', op: 'and', left, right, line: op.line };
    }
    return left;
  }

  parseNot(): Expr {
    if (this.peek().type === 'IDENT' && this.peek().value === 'not') {
      const op = this.next();
      return { kind: 'unary', op: 'not', operand: this.parseNot(), line: op.line };
    }
    return this.parseCompare();
  }

  parseCompare(): Expr {
    const left = this.parseBitOr();
    const ops: Array<{ op: string; right: Expr }> = [];
    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && ['==', '!=', '<', '<=', '>', '>='].includes(t.value)) {
        this.next();
        ops.push({ op: t.value, right: this.parseBitOr() });
      } else if (t.type === 'IDENT' && t.value === 'in') {
        this.next();
        ops.push({ op: 'in', right: this.parseBitOr() });
      } else if (t.type === 'IDENT' && t.value === 'not' && this.peek(1).value === 'in') {
        this.next();
        this.next();
        ops.push({ op: 'not in', right: this.parseBitOr() });
      } else if (t.type === 'IDENT' && t.value === 'is') {
        this.next();
        if (this.peek().type === 'IDENT' && this.peek().value === 'not') {
          this.next();
          ops.push({ op: 'is not', right: this.parseBitOr() });
        } else {
          ops.push({ op: 'is', right: this.parseBitOr() });
        }
      } else {
        break;
      }
    }
    if (ops.length === 0) return left;
    return { kind: 'compare', left, ops, line: left.line };
  }

  parseBitOr(): Expr {
    let left = this.parseBitXor();
    while (this.peek().type === 'OP' && this.peek().value === '|') {
      const op = this.next();
      left = { kind: 'binary', op: '|', left, right: this.parseBitXor(), line: op.line };
    }
    return left;
  }

  parseBitXor(): Expr {
    let left = this.parseBitAnd();
    while (this.peek().type === 'OP' && this.peek().value === '^') {
      const op = this.next();
      left = { kind: 'binary', op: '^', left, right: this.parseBitAnd(), line: op.line };
    }
    return left;
  }

  parseBitAnd(): Expr {
    let left = this.parseAdd();
    while (this.peek().type === 'OP' && this.peek().value === '&') {
      const op = this.next();
      left = { kind: 'binary', op: '&', left, right: this.parseAdd(), line: op.line };
    }
    return left;
  }

  parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.next();
      left = { kind: 'binary', op: op.value, left, right: this.parseMul(), line: op.line };
    }
    return left;
  }

  parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === 'OP' && ['*', '/', '//', '%'].includes(this.peek().value)) {
      const op = this.next();
      left = { kind: 'binary', op: op.value, left, right: this.parseUnary(), line: op.line };
    }
    return left;
  }

  parseUnary(): Expr {
    const t = this.peek();
    if (t.type === 'OP' && (t.value === '-' || t.value === '+')) {
      this.next();
      return { kind: 'unary', op: t.value, operand: this.parseUnary(), line: t.line };
    }
    return this.parsePower();
  }

  parsePower(): Expr {
    const base = this.parsePostfix();
    if (this.peek().type === 'OP' && this.peek().value === '**') {
      const op = this.next();
      return { kind: 'binary', op: '**', left: base, right: this.parseUnary(), line: op.line };
    }
    return base;
  }

  parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('OP', '(')) {
        const args: Array<{ name?: string; expr: Expr }> = [];
        while (!this.match('OP', ')')) {
          if (this.peek().type === 'IDENT' && this.peek(1).type === 'OP' && this.peek(1).value === '=') {
            const name = this.next().value;
            this.next();
            args.push({ name, expr: this.parseExpr() });
          } else {
            let argExpr = this.parseExpr();
            // Generator expression as call argument: fn(expr for x in iter [if cond])
            if (this.peek().type === 'IDENT' && this.peek().value === 'for') {
              const forTok = this.next();
              const targets: string[] = [this.expect('IDENT').value];
              while (this.match('OP', ',')) {
                targets.push(this.expect('IDENT').value);
              }
              this.expect('IDENT', 'in');
              const iter = this.parseOr();
              let cond: Expr | undefined;
              if (this.peek().type === 'IDENT' && this.peek().value === 'if') {
                this.next();
                cond = this.parseExpr();
              }
              argExpr = { kind: 'listcomp', expr: argExpr, targets, iter, cond, line: forTok.line };
            }
            args.push({ expr: argExpr });
          }
          if (!this.match('OP', ',')) {
            this.expect('OP', ')');
            break;
          }
        }
        expr = { kind: 'call', callee: expr, args, line: expr.line };
      } else if (this.match('OP', '.')) {
        const name = this.expect('IDENT').value;
        expr = { kind: 'attr', obj: expr, name, line: expr.line };
      } else if (this.match('OP', '[')) {
        // Subscript or slice
        let start: Expr | undefined;
        let stop: Expr | undefined;
        let step: Expr | undefined;
        let isSlice = false;
        if (this.peek().value !== ':') {
          start = this.parseExpr();
        }
        if (this.match('OP', ':')) {
          isSlice = true;
          if (this.peek().value !== ':' && this.peek().value !== ']') {
            stop = this.parseExpr();
          }
          if (this.match('OP', ':')) {
            if (this.peek().value !== ']') {
              step = this.parseExpr();
            }
          }
        }
        this.expect('OP', ']');
        if (isSlice) {
          expr = { kind: 'slice', obj: expr, start, stop, step, line: expr.line };
        } else {
          expr = { kind: 'subscript', obj: expr, index: start!, line: expr.line };
        }
      } else {
        break;
      }
    }
    return expr;
  }

  parsePrimary(): Expr {
    const t = this.peek();

    if (t.type === 'NUMBER') {
      this.next();
      return { kind: 'literal', value: Number(t.value), line: t.line };
    }
    if (t.type === 'STRING') {
      this.next();
      return { kind: 'literal', value: t.value, line: t.line };
    }
    if (t.type === 'FSTRING') {
      this.next();
      return { kind: 'fstring', raw: t.value, line: t.line };
    }
    if (t.type === 'IDENT') {
      this.next();
      if (t.value === 'True') return { kind: 'literal', value: true, line: t.line };
      if (t.value === 'False') return { kind: 'literal', value: false, line: t.line };
      if (t.value === 'None') return { kind: 'literal', value: null, line: t.line };
      if (KEYWORDS.has(t.value)) {
        throw new PyRuntimeError('SyntaxError', `unexpected keyword '${t.value}'`, t.line);
      }
      return { kind: 'var', name: t.value, line: t.line };
    }

    if (this.match('OP', '(')) {
      if (this.match('OP', ')')) {
        return { kind: 'tuple', items: [], line: t.line };
      }
      const first = this.parseExpr();
      // Parenthesized generator expression: (expr for x in iter [if cond])
      if (this.peek().type === 'IDENT' && this.peek().value === 'for') {
        this.next();
        const targets: string[] = [this.expect('IDENT').value];
        while (this.match('OP', ',')) {
          targets.push(this.expect('IDENT').value);
        }
        this.expect('IDENT', 'in');
        const iter = this.parseOr();
        let cond: Expr | undefined;
        if (this.peek().type === 'IDENT' && this.peek().value === 'if') {
          this.next();
          cond = this.parseExpr();
        }
        this.expect('OP', ')');
        return { kind: 'listcomp', expr: first, targets, iter, cond, line: t.line };
      }
      if (this.match('OP', ',')) {
        const items = [first];
        while (!this.match('OP', ')')) {
          items.push(this.parseExpr());
          if (!this.match('OP', ',')) {
            this.expect('OP', ')');
            break;
          }
        }
        return { kind: 'tuple', items, line: t.line };
      }
      this.expect('OP', ')');
      return first;
    }

    if (this.match('OP', '[')) {
      if (this.match('OP', ']')) {
        return { kind: 'list', items: [], line: t.line };
      }
      const first = this.parseExpr();
      // List comprehension: [expr for x in iter (if cond)?]
      if (this.peek().type === 'IDENT' && this.peek().value === 'for') {
        this.next();
        const targets: string[] = [this.expect('IDENT').value];
        while (this.match('OP', ',')) {
          targets.push(this.expect('IDENT').value);
        }
        this.expect('IDENT', 'in');
        const iter = this.parseOr();
        let cond: Expr | undefined;
        if (this.peek().type === 'IDENT' && this.peek().value === 'if') {
          this.next();
          cond = this.parseExpr();
        }
        this.expect('OP', ']');
        return { kind: 'listcomp', expr: first, targets, iter, cond, line: t.line };
      }
      const items = [first];
      while (this.match('OP', ',')) {
        if (this.peek().value === ']') break;
        items.push(this.parseExpr());
      }
      this.expect('OP', ']');
      return { kind: 'list', items, line: t.line };
    }

    if (this.match('OP', '{')) {
      if (this.match('OP', '}')) {
        return { kind: 'dict', entries: [], line: t.line };
      }
      const first = this.parseExpr();
      if (this.match('OP', ':')) {
        const firstVal = this.parseExpr();
        const entries: Array<[Expr, Expr]> = [[first, firstVal]];
        while (this.match('OP', ',')) {
          if (this.peek().value === '}') break;
          const k = this.parseExpr();
          this.expect('OP', ':');
          const v = this.parseExpr();
          entries.push([k, v]);
        }
        this.expect('OP', '}');
        return { kind: 'dict', entries, line: t.line };
      }
      // Set literal
      const items = [first];
      while (this.match('OP', ',')) {
        if (this.peek().value === '}') break;
        items.push(this.parseExpr());
      }
      this.expect('OP', '}');
      return { kind: 'set', items, line: t.line };
    }

    throw new PyRuntimeError('SyntaxError', `unexpected token '${t.value || t.type}'`, t.line);
  }
}

// ---- Runtime Environment & Helpers ----
class Env {
  vars = new Map<string, PyValue>();
  parent?: Env;
  constructor(parent?: Env) {
    this.parent = parent;
  }
  get(name: string): { found: boolean; value: PyValue } {
    if (this.vars.has(name)) return { found: true, value: this.vars.get(name)! };
    if (this.parent) return this.parent.get(name);
    return { found: false, value: null };
  }
  set(name: string, value: PyValue) {
    this.vars.set(name, value);
  }
}

interface ExecContext {
  output: string[];
  steps: number;
  maxSteps: number;
  callDepth: number;
}

function isPyDict(v: PyValue): v is PyDict {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && v.__pyType === 'dict';
}
function isPySet(v: PyValue): v is PySet {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && v.__pyType === 'set';
}
function isPyTuple(v: PyValue): v is PyTuple {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && v.__pyType === 'tuple';
}
function isPyFunction(v: PyValue): v is PyFunction {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && v.__pyType === 'function';
}
function isPyBuiltin(v: PyValue): v is PyBuiltin {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && v.__pyType === 'builtin';
}

function pyEqual(a: PyValue, b: PyValue): boolean {
  if (a === b) return true;
  if (typeof a === 'boolean' && typeof b === 'number') return Number(a) === b;
  if (typeof a === 'number' && typeof b === 'boolean') return a === Number(b);
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, idx) => pyEqual(item, b[idx]));
  }
  if (isPyTuple(a) && isPyTuple(b)) {
    return a.items.length === b.items.length && a.items.every((item, idx) => pyEqual(item, b.items[idx]));
  }
  if (isPySet(a) && isPySet(b)) {
    return a.items.length === b.items.length && a.items.every((item) => b.items.some((x) => pyEqual(item, x)));
  }
  if (isPyDict(a) && isPyDict(b)) {
    if (a.entries.length !== b.entries.length) return false;
    return a.entries.every(([k, v]) => {
      const found = b.entries.find(([bk]) => pyEqual(k, bk));
      return found ? pyEqual(v, found[1]) : false;
    });
  }
  return false;
}

function pyTruthy(v: PyValue): boolean {
  if (v === null || v === false) return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (isPyTuple(v) || isPySet(v)) return v.items.length > 0;
  if (isPyDict(v)) return v.entries.length > 0;
  return true;
}

function pyRepr(v: PyValue): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return Object.is(v, -0) ? '0' : String(v);
  if (typeof v === 'string') return `'${v.replace(/'/g, "\\'")}'`;
  if (Array.isArray(v)) return `[${v.map(pyRepr).join(', ')}]`;
  if (isPyTuple(v)) {
    if (v.items.length === 1) return `(${pyRepr(v.items[0])},)`;
    return `(${v.items.map(pyRepr).join(', ')})`;
  }
  if (isPySet(v)) {
    if (v.items.length === 0) return 'set()';
    return `{${v.items.map(pyRepr).join(', ')}}`;
  }
  if (isPyDict(v)) {
    return `{${v.entries.map(([k, val]) => `${pyRepr(k)}: ${pyRepr(val)}`).join(', ')}}`;
  }
  if (isPyFunction(v)) return `<function ${v.name}>`;
  if (isPyBuiltin(v)) return `<built-in function ${v.name}>`;
  return String(v);
}

function pyStr(v: PyValue): string {
  if (typeof v === 'string') return v;
  return pyRepr(v);
}

function toIterable(v: PyValue, line: number): PyValue[] {
  if (Array.isArray(v)) return v;
  if (isPyTuple(v) || isPySet(v)) return v.items;
  if (isPyDict(v)) return v.entries.map(([k]) => k);
  if (typeof v === 'string') return Array.from(v);
  throw new PyRuntimeError('TypeError', `'${pyTypeName(v)}' object is not iterable`, line);
}

function pyTypeName(v: PyValue): string {
  if (v === null) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'string') return 'str';
  if (Array.isArray(v)) return 'list';
  if (isPyTuple(v)) return 'tuple';
  if (isPySet(v)) return 'set';
  if (isPyDict(v)) return 'dict';
  if (isPyFunction(v) || isPyBuiltin(v)) return 'function';
  return 'object';
}

function dictGetEntry(dict: PyDict, key: PyValue): [PyValue, PyValue] | undefined {
  return dict.entries.find(([k]) => pyEqual(k, key));
}

function dictSet(dict: PyDict, key: PyValue, value: PyValue) {
  const existing = dictGetEntry(dict, key);
  if (existing) existing[1] = value;
  else dict.entries.push([key, value]);
}

function makeSet(items: PyValue[]): PySet {
  const unique: PyValue[] = [];
  for (const item of items) {
    if (!unique.some((u) => pyEqual(u, item))) unique.push(item);
  }
  return { __pyType: 'set', items: unique };
}

function toPlainJs(v: PyValue): unknown {
  if (v === null || typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(toPlainJs);
  if (isPyTuple(v) || isPySet(v)) return v.items.map(toPlainJs);
  if (isPyDict(v)) {
    const obj: Record<string, unknown> = {};
    for (const [k, val] of v.entries) {
      obj[pyStr(k)] = toPlainJs(val);
    }
    return obj;
  }
  if (isPyFunction(v)) return `[function ${v.name}]`;
  return String(v);
}

// ---- Evaluator ----
function step(ctx: ExecContext, line: number) {
  ctx.steps += 1;
  if (ctx.steps > ctx.maxSteps) {
    throw new PyRuntimeError('TimeoutError', 'execution exceeded safety step limit (check for infinite loops)', line);
  }
}

function callCallable(
  callee: PyValue,
  args: PyValue[],
  kwargs: Record<string, PyValue>,
  ctx: ExecContext,
  line: number
): PyValue {
  if (isPyBuiltin(callee)) {
    return callee.fn(args, kwargs, ctx, line);
  }
  if (isPyFunction(callee)) {
    if (ctx.callDepth > 120) {
      throw new PyRuntimeError('RecursionError', 'maximum recursion depth exceeded', line);
    }
    const fnEnv = new Env(callee.closure);
    for (let i = 0; i < callee.params.length; i += 1) {
      const p = callee.params[i];
      if (i < args.length) {
        fnEnv.set(p.name, args[i]);
      } else if (Object.prototype.hasOwnProperty.call(kwargs, p.name)) {
        fnEnv.set(p.name, kwargs[p.name]);
      } else if (p.defaultExpr) {
        fnEnv.set(p.name, evalExpr(p.defaultExpr, callee.closure, ctx));
      } else {
        throw new PyRuntimeError(
          'TypeError',
          `${callee.name}() missing required positional argument: '${p.name}'`,
          line
        );
      }
    }
    ctx.callDepth += 1;
    try {
      if (callee.lambdaExpr) {
        return evalExpr(callee.lambdaExpr, fnEnv, ctx);
      }
      execBlock(callee.body, fnEnv, ctx);
      return null;
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        return sig.value;
      }
      throw sig;
    } finally {
      ctx.callDepth -= 1;
    }
  }
  throw new PyRuntimeError('TypeError', `'${pyTypeName(callee)}' object is not callable`, line);
}

function resolveMethod(obj: PyValue, name: string, line: number): PyBuiltin {
  const mk = (fn: PyBuiltin['fn']): PyBuiltin => ({ __pyType: 'builtin', name, fn });

  if (typeof obj === 'string') {
    switch (name) {
      case 'lower':
        return mk(() => obj.toLowerCase());
      case 'upper':
        return mk(() => obj.toUpperCase());
      case 'title':
        return mk(() => obj.replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()));
      case 'capitalize':
        return mk(() => (obj ? obj[0].toUpperCase() + obj.slice(1).toLowerCase() : ''));
      case 'strip':
        return mk((args) => {
          if (!args.length) return obj.trim();
          const chars = String(args[0]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return obj.replace(new RegExp(`^[${chars}]+|[${chars}]+$`, 'g'), '');
        });
      case 'lstrip':
        return mk(() => obj.trimStart());
      case 'rstrip':
        return mk(() => obj.trimEnd());
      case 'split':
        return mk((args) => {
          if (!args.length || args[0] === null) {
            return obj.trim() ? obj.trim().split(/\s+/) : [];
          }
          return obj.split(String(args[0]));
        });
      case 'join':
        return mk((args, _kw, _ctx, ln) => {
          const items = toIterable(args[0], ln);
          return items.map((item) => {
            if (typeof item !== 'string') {
              throw new PyRuntimeError('TypeError', 'sequence item expected str instance', ln);
            }
            return item;
          }).join(obj);
        });
      case 'replace':
        return mk((args) => {
          const from = String(args[0] ?? '');
          const to = String(args[1] ?? '');
          return obj.split(from).join(to);
        });
      case 'startswith':
        return mk((args) => obj.startsWith(String(args[0] ?? '')));
      case 'endswith':
        return mk((args) => obj.endsWith(String(args[0] ?? '')));
      case 'find':
        return mk((args) => obj.indexOf(String(args[0] ?? '')));
      case 'count':
        return mk((args) => {
          const sub = String(args[0] ?? '');
          if (!sub) return obj.length + 1;
          return obj.split(sub).length - 1;
        });
      case 'isdigit':
        return mk(() => /^\d+$/.test(obj));
      case 'isalpha':
        return mk(() => /^[A-Za-z\p{L}]+$/u.test(obj));
      default:
        break;
    }
  }

  if (Array.isArray(obj)) {
    switch (name) {
      case 'append':
        return mk((args) => {
          obj.push(args[0] ?? null);
          return null;
        });
      case 'extend':
        return mk((args, _kw, _ctx, ln) => {
          obj.push(...toIterable(args[0], ln));
          return null;
        });
      case 'pop':
        return mk((args, _kw, _ctx, ln) => {
          if (!obj.length) throw new PyRuntimeError('IndexError', 'pop from empty list', ln);
          if (!args.length) return obj.pop()!;
          let idx = Number(args[0]);
          if (idx < 0) idx += obj.length;
          if (idx < 0 || idx >= obj.length) throw new PyRuntimeError('IndexError', 'pop index out of range', ln);
          return obj.splice(idx, 1)[0];
        });
      case 'insert':
        return mk((args) => {
          const idx = Math.max(0, Math.min(obj.length, Number(args[0])));
          obj.splice(idx, 0, args[1] ?? null);
          return null;
        });
      case 'remove':
        return mk((args, _kw, _ctx, ln) => {
          const idx = obj.findIndex((x) => pyEqual(x, args[0]));
          if (idx === -1) throw new PyRuntimeError('ValueError', 'list.remove(x): x not in list', ln);
          obj.splice(idx, 1);
          return null;
        });
      case 'sort':
        return mk((_args, kwargs, ctx, ln) => {
          const reverse = Boolean(kwargs.reverse);
          const keyFn = kwargs.key;
          const mapped = obj.map((item) => ({
            item,
            key: keyFn ? callCallable(keyFn, [item], {}, ctx, ln) : item,
          }));
          mapped.sort((a, b) => compareForSort(a.key, b.key, ln) * (reverse ? -1 : 1));
          obj.splice(0, obj.length, ...mapped.map((m) => m.item));
          return null;
        });
      case 'reverse':
        return mk(() => {
          obj.reverse();
          return null;
        });
      case 'copy':
        return mk(() => [...obj]);
      case 'count':
        return mk((args) => obj.filter((x) => pyEqual(x, args[0])).length);
      case 'index':
        return mk((args, _kw, _ctx, ln) => {
          const idx = obj.findIndex((x) => pyEqual(x, args[0]));
          if (idx === -1) throw new PyRuntimeError('ValueError', `${pyRepr(args[0])} is not in list`, ln);
          return idx;
        });
      default:
        break;
    }
  }

  if (isPyDict(obj)) {
    switch (name) {
      case 'get':
        return mk((args) => {
          const entry = dictGetEntry(obj, args[0]);
          return entry ? entry[1] : args.length > 1 ? args[1] : null;
        });
      case 'keys':
        return mk(() => obj.entries.map(([k]) => k));
      case 'values':
        return mk(() => obj.entries.map(([, v]) => v));
      case 'items':
        return mk(() => obj.entries.map(([k, v]) => ({ __pyType: 'tuple', items: [k, v] }) as PyTuple));
      case 'pop':
        return mk((args, _kw, _ctx, ln) => {
          const idx = obj.entries.findIndex(([k]) => pyEqual(k, args[0]));
          if (idx === -1) {
            if (args.length > 1) return args[1];
            throw new PyRuntimeError('KeyError', pyRepr(args[0]), ln);
          }
          return obj.entries.splice(idx, 1)[0][1];
        });
      case 'update':
        return mk((args) => {
          if (isPyDict(args[0])) {
            for (const [k, v] of args[0].entries) dictSet(obj, k, v);
          }
          return null;
        });
      case 'copy':
        return mk(() => ({ __pyType: 'dict', entries: obj.entries.map(([k, v]) => [k, v] as [PyValue, PyValue]) }));
      default:
        break;
    }
  }

  if (isPySet(obj)) {
    switch (name) {
      case 'add':
        return mk((args) => {
          if (!obj.items.some((x) => pyEqual(x, args[0]))) obj.items.push(args[0]);
          return null;
        });
      case 'remove':
      case 'discard':
        return mk((args, _kw, _ctx, ln) => {
          const idx = obj.items.findIndex((x) => pyEqual(x, args[0]));
          if (idx === -1) {
            if (name === 'remove') throw new PyRuntimeError('KeyError', pyRepr(args[0]), ln);
            return null;
          }
          obj.items.splice(idx, 1);
          return null;
        });
      default:
        break;
    }
  }

  throw new PyRuntimeError('AttributeError', `'${pyTypeName(obj)}' object has no attribute '${name}'`, line);
}

function compareForSort(a: PyValue, b: PyValue, line: number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (isPyTuple(a) && isPyTuple(b)) {
    const len = Math.min(a.items.length, b.items.length);
    for (let i = 0; i < len; i += 1) {
      const cmp = compareForSort(a.items[i], b.items[i], line);
      if (cmp !== 0) return cmp;
    }
    return a.items.length - b.items.length;
  }
  throw new PyRuntimeError('TypeError', `'<' not supported between instances of '${pyTypeName(a)}' and '${pyTypeName(b)}'`, line);
}

function applyBinaryOp(op: string, a: PyValue, b: PyValue, line: number): PyValue {
  if (op === '+') {
    if (typeof a === 'number' && typeof b === 'number') return a + b;
    if (typeof a === 'boolean' && typeof b === 'number') return Number(a) + b;
    if (typeof a === 'number' && typeof b === 'boolean') return a + Number(b);
    if (typeof a === 'string' && typeof b === 'string') return a + b;
    if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
    if (isPyTuple(a) && isPyTuple(b)) return { __pyType: 'tuple', items: [...a.items, ...b.items] };
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for +: '${pyTypeName(a)}' and '${pyTypeName(b)}'`, line);
  }
  if (op === '-') {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (isPySet(a) && isPySet(b)) {
      return makeSet(a.items.filter((x) => !b.items.some((y) => pyEqual(x, y))));
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for -`, line);
  }
  if (op === '*') {
    if (typeof a === 'number' && typeof b === 'number') return a * b;
    if (typeof a === 'string' && typeof b === 'number') return b <= 0 ? '' : a.repeat(Math.floor(b));
    if (typeof a === 'number' && typeof b === 'string') return a <= 0 ? '' : b.repeat(Math.floor(a));
    if (Array.isArray(a) && typeof b === 'number') {
      const out: PyValue[] = [];
      for (let i = 0; i < Math.floor(b); i += 1) out.push(...a);
      return out;
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for *`, line);
  }
  if (op === '/') {
    if (typeof a === 'number' && typeof b === 'number') {
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'division by zero', line);
      return a / b;
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for /`, line);
  }
  if (op === '//') {
    if (typeof a === 'number' && typeof b === 'number') {
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'integer division or modulo by zero', line);
      return Math.floor(a / b);
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for //`, line);
  }
  if (op === '%') {
    if (typeof a === 'number' && typeof b === 'number') {
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'integer division or modulo by zero', line);
      return ((a % b) + b) % b;
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for %`, line);
  }
  if (op === '**') {
    if (typeof a === 'number' && typeof b === 'number') return Math.pow(a, b);
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for **`, line);
  }
  if (op === '&') {
    if (isPySet(a) && isPySet(b)) {
      return makeSet(a.items.filter((x) => b.items.some((y) => pyEqual(x, y))));
    }
    if (typeof a === 'number' && typeof b === 'number') return (a | 0) & (b | 0);
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for &`, line);
  }
  if (op === '|') {
    if (isPySet(a) && isPySet(b)) {
      return makeSet([...a.items, ...b.items]);
    }
    if (typeof a === 'number' && typeof b === 'number') return (a | 0) | (b | 0);
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for |`, line);
  }
  if (op === '^') {
    if (isPySet(a) && isPySet(b)) {
      return makeSet([
        ...a.items.filter((x) => !b.items.some((y) => pyEqual(x, y))),
        ...b.items.filter((y) => !a.items.some((x) => pyEqual(x, y))),
      ]);
    }
    if (typeof a === 'number' && typeof b === 'number') return (a | 0) ^ (b | 0);
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for ^`, line);
  }
  throw new PyRuntimeError('SyntaxError', `unknown operator '${op}'`, line);
}

function evalFString(raw: string, env: Env, ctx: ExecContext, line: number): string {
  let out = '';
  let i = 0;
  while (i < raw.length) {
    if (raw[i] === '{' && raw[i + 1] === '{') {
      out += '{';
      i += 2;
      continue;
    }
    if (raw[i] === '}' && raw[i + 1] === '}') {
      out += '}';
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < raw.length && depth > 0) {
        if (raw[j] === '{') depth += 1;
        else if (raw[j] === '}') depth -= 1;
        j += 1;
      }
      if (depth !== 0) {
        throw new PyRuntimeError('SyntaxError', 'f-string: expecting "}"', line);
      }
      const inside = raw.slice(i + 1, j - 1);
      // Split format spec at top-level ':' (not inside quotes/brackets)
      let colonIdx = -1;
      let nested = 0;
      let inStr: string | null = null;
      for (let k = 0; k < inside.length; k += 1) {
        const c = inside[k];
        if (inStr) {
          if (c === inStr) inStr = null;
        } else if (c === '"' || c === "'") {
          inStr = c;
        } else if ('([{'.includes(c)) {
          nested += 1;
        } else if (')]}'.includes(c)) {
          nested -= 1;
        } else if (c === ':' && nested === 0) {
          colonIdx = k;
          break;
        }
      }
      const exprSrc = (colonIdx >= 0 ? inside.slice(0, colonIdx) : inside).trim();
      const fmtSpec = colonIdx >= 0 ? inside.slice(colonIdx + 1).trim() : '';
      const exprAst = new Parser(tokenize(exprSrc)).parseExpr();
      const val = evalExpr(exprAst, env, ctx);
      if (fmtSpec) {
        const fixedMatch = fmtSpec.match(/^\.(\d+)f$/);
        const widthMatch = fmtSpec.match(/^(\d+)$/);
        if (fixedMatch && typeof val === 'number') {
          out += val.toFixed(Number(fixedMatch[1]));
        } else if (widthMatch) {
          const rendered = pyStr(val);
          const width = Number(widthMatch[1]);
          out += typeof val === 'number' ? rendered.padStart(width, ' ') : rendered.padEnd(width, ' ');
        } else {
          out += pyStr(val);
        }
      } else {
        out += pyStr(val);
      }
      i = j;
      continue;
    }
    out += raw[i];
    i += 1;
  }
  return out;
}

function evalExpr(expr: Expr, env: Env, ctx: ExecContext): PyValue {
  step(ctx, expr.line);
  switch (expr.kind) {
    case 'literal':
      return expr.value;
    case 'fstring':
      return evalFString(expr.raw, env, ctx, expr.line);
    case 'var': {
      const res = env.get(expr.name);
      if (!res.found) {
        throw new PyRuntimeError('NameError', `name '${expr.name}' is not defined`, expr.line);
      }
      return res.value;
    }
    case 'list':
      return expr.items.map((item) => evalExpr(item, env, ctx));
    case 'listcomp': {
      const iterVal = toIterable(evalExpr(expr.iter, env, ctx), expr.line);
      const out: PyValue[] = [];
      const compEnv = new Env(env);
      for (const item of iterVal) {
        step(ctx, expr.line);
        assignLoopTargets(expr.targets, item, compEnv, expr.line);
        if (!expr.cond || pyTruthy(evalExpr(expr.cond, compEnv, ctx))) {
          out.push(evalExpr(expr.expr, compEnv, ctx));
        }
      }
      return out;
    }
    case 'tuple':
      return { __pyType: 'tuple', items: expr.items.map((item) => evalExpr(item, env, ctx)) };
    case 'set':
      return makeSet(expr.items.map((item) => evalExpr(item, env, ctx)));
    case 'dict': {
      const dict: PyDict = { __pyType: 'dict', entries: [] };
      for (const [k, v] of expr.entries) {
        dictSet(dict, evalExpr(k, env, ctx), evalExpr(v, env, ctx));
      }
      return dict;
    }
    case 'unary': {
      const val = evalExpr(expr.operand, env, ctx);
      if (expr.op === 'not') return !pyTruthy(val);
      if (expr.op === '-') {
        if (typeof val === 'number') return -val;
        throw new PyRuntimeError('TypeError', `bad operand type for unary -: '${pyTypeName(val)}'`, expr.line);
      }
      if (expr.op === '+') {
        if (typeof val === 'number') return +val;
        throw new PyRuntimeError('TypeError', `bad operand type for unary +: '${pyTypeName(val)}'`, expr.line);
      }
      return val;
    }
    case 'binary': {
      if (expr.op === 'and') {
        const left = evalExpr(expr.left, env, ctx);
        return pyTruthy(left) ? evalExpr(expr.right, env, ctx) : left;
      }
      if (expr.op === 'or') {
        const left = evalExpr(expr.left, env, ctx);
        return pyTruthy(left) ? left : evalExpr(expr.right, env, ctx);
      }
      const left = evalExpr(expr.left, env, ctx);
      const right = evalExpr(expr.right, env, ctx);
      return applyBinaryOp(expr.op, left, right, expr.line);
    }
    case 'compare': {
      let leftVal = evalExpr(expr.left, env, ctx);
      for (const { op, right } of expr.ops) {
        const rightVal = evalExpr(right, env, ctx);
        let ok = false;
        if (op === '==') ok = pyEqual(leftVal, rightVal);
        else if (op === '!=') ok = !pyEqual(leftVal, rightVal);
        else if (op === 'is') ok = leftVal === rightVal;
        else if (op === 'is not') ok = leftVal !== rightVal;
        else if (op === 'in' || op === 'not in') {
          let found = false;
          if (typeof rightVal === 'string' && typeof leftVal === 'string') {
            found = rightVal.includes(leftVal);
          } else if (isPyDict(rightVal)) {
            found = Boolean(dictGetEntry(rightVal, leftVal));
          } else {
            const items = toIterable(rightVal, expr.line);
            found = items.some((item) => pyEqual(item, leftVal));
          }
          ok = op === 'in' ? found : !found;
        } else {
          const cmp = compareForSort(leftVal, rightVal, expr.line);
          if (op === '<') ok = cmp < 0;
          else if (op === '<=') ok = cmp <= 0;
          else if (op === '>') ok = cmp > 0;
          else if (op === '>=') ok = cmp >= 0;
        }
        if (!ok) return false;
        leftVal = rightVal;
      }
      return true;
    }
    case 'ternary':
      return pyTruthy(evalExpr(expr.test, env, ctx))
        ? evalExpr(expr.body, env, ctx)
        : evalExpr(expr.orelse, env, ctx);
    case 'attr': {
      const obj = evalExpr(expr.obj, env, ctx);
      return resolveMethod(obj, expr.name, expr.line);
    }
    case 'call': {
      const callee = evalExpr(expr.callee, env, ctx);
      const args: PyValue[] = [];
      const kwargs: Record<string, PyValue> = {};
      for (const arg of expr.args) {
        const v = evalExpr(arg.expr, env, ctx);
        if (arg.name) kwargs[arg.name] = v;
        else args.push(v);
      }
      return callCallable(callee, args, kwargs, ctx, expr.line);
    }
    case 'subscript': {
      const obj = evalExpr(expr.obj, env, ctx);
      const idx = evalExpr(expr.index, env, ctx);
      if (isPyDict(obj)) {
        const entry = dictGetEntry(obj, idx);
        if (!entry) throw new PyRuntimeError('KeyError', pyRepr(idx), expr.line);
        return entry[1];
      }
      if (typeof obj === 'string' || Array.isArray(obj) || isPyTuple(obj)) {
        const seq = isPyTuple(obj) ? obj.items : obj;
        if (typeof idx !== 'number' || !Number.isInteger(idx)) {
          throw new PyRuntimeError('TypeError', 'indices must be integers', expr.line);
        }
        const resolved = idx < 0 ? seq.length + idx : idx;
        if (resolved < 0 || resolved >= seq.length) {
          throw new PyRuntimeError('IndexError', 'index out of range', expr.line);
        }
        return seq[resolved];
      }
      throw new PyRuntimeError('TypeError', `'${pyTypeName(obj)}' object is not subscriptable`, expr.line);
    }
    case 'slice': {
      const obj = evalExpr(expr.obj, env, ctx);
      const seq = typeof obj === 'string' ? Array.from(obj) : Array.isArray(obj) ? obj : isPyTuple(obj) ? obj.items : null;
      if (!seq) {
        throw new PyRuntimeError('TypeError', `'${pyTypeName(obj)}' object is not subscriptable`, expr.line);
      }
      const stepVal = expr.step ? Number(evalExpr(expr.step, env, ctx)) : 1;
      if (!Number.isInteger(stepVal) || stepVal === 0) {
        throw new PyRuntimeError('ValueError', 'slice step cannot be zero', expr.line);
      }
      const len = seq.length;
      const norm = (val: number, def: number) => {
        if (val < 0) return Math.max(stepVal > 0 ? 0 : -1, len + val);
        return Math.min(len, val);
      };
      const startVal = expr.start !== undefined
        ? norm(Number(evalExpr(expr.start, env, ctx)), 0)
        : stepVal > 0 ? 0 : len - 1;
      const stopVal = expr.stop !== undefined
        ? norm(Number(evalExpr(expr.stop, env, ctx)), len)
        : stepVal > 0 ? len : -1;

      const out: PyValue[] = [];
      if (stepVal > 0) {
        for (let i = startVal; i < stopVal; i += stepVal) out.push(seq[i]);
      } else {
        for (let i = Math.min(len - 1, startVal); i > stopVal; i += stepVal) out.push(seq[i]);
      }
      if (typeof obj === 'string') return out.join('');
      if (isPyTuple(obj)) return { __pyType: 'tuple', items: out };
      return out;
    }
    case 'lambda':
      return {
        __pyType: 'function',
        name: '<lambda>',
        params: expr.params,
        body: [],
        closure: env,
        lambdaExpr: expr.body,
      };
  }
}

function assignTarget(target: Expr, value: PyValue, env: Env, ctx: ExecContext) {
  if (target.kind === 'var') {
    env.set(target.name, value);
    return;
  }
  if (target.kind === 'subscript') {
    const obj = evalExpr(target.obj, env, ctx);
    const idx = evalExpr(target.index, env, ctx);
    if (isPyDict(obj)) {
      dictSet(obj, idx, value);
      return;
    }
    if (Array.isArray(obj)) {
      if (typeof idx !== 'number' || !Number.isInteger(idx)) {
        throw new PyRuntimeError('TypeError', 'list indices must be integers', target.line);
      }
      const resolved = idx < 0 ? obj.length + idx : idx;
      if (resolved < 0 || resolved >= obj.length) {
        throw new PyRuntimeError('IndexError', 'list assignment index out of range', target.line);
      }
      obj[resolved] = value;
      return;
    }
  }
  throw new PyRuntimeError('SyntaxError', 'cannot assign to expression', target.line);
}

function assignLoopTargets(targets: string[], item: PyValue, env: Env, line: number) {
  if (targets.length === 1) {
    env.set(targets[0], item);
    return;
  }
  const vals = toIterable(item, line);
  if (vals.length !== targets.length) {
    throw new PyRuntimeError('ValueError', `expected ${targets.length} values to unpack, got ${vals.length}`, line);
  }
  targets.forEach((name, idx) => env.set(name, vals[idx]));
}

function execBlock(stmts: Stmt[], env: Env, ctx: ExecContext) {
  for (const stmt of stmts) {
    step(ctx, stmt.line);
    switch (stmt.kind) {
      case 'pass':
        break;
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return':
        throw new ReturnSignal(stmt.value ? evalExpr(stmt.value, env, ctx) : null);
      case 'expr':
        evalExpr(stmt.expr, env, ctx);
        break;
      case 'assert': {
        const ok = pyTruthy(evalExpr(stmt.test, env, ctx));
        if (!ok) {
          const msg = stmt.msg ? pyStr(evalExpr(stmt.msg, env, ctx)) : 'assertion failed';
          throw new PyRuntimeError('AssertionError', msg, stmt.line);
        }
        break;
      }
      case 'assign': {
        const rhs = evalExpr(stmt.value, env, ctx);
        if (stmt.op === '=') {
          if (stmt.targets.length === 1) {
            assignTarget(stmt.targets[0], rhs, env, ctx);
          } else {
            const items = toIterable(rhs, stmt.line);
            if (items.length !== stmt.targets.length) {
              throw new PyRuntimeError(
                'ValueError',
                `not enough values to unpack (expected ${stmt.targets.length}, got ${items.length})`,
                stmt.line
              );
            }
            stmt.targets.forEach((t, i) => assignTarget(t, items[i], env, ctx));
          }
        } else {
          const baseOp = stmt.op.slice(0, -1);
          const current = evalExpr(stmt.targets[0], env, ctx);
          const updated = applyBinaryOp(baseOp, current, rhs, stmt.line);
          assignTarget(stmt.targets[0], updated, env, ctx);
        }
        break;
      }
      case 'if': {
        let matched = false;
        for (const br of stmt.branches) {
          if (pyTruthy(evalExpr(br.test, env, ctx))) {
            execBlock(br.body, env, ctx);
            matched = true;
            break;
          }
        }
        if (!matched && stmt.elseBody.length) {
          execBlock(stmt.elseBody, env, ctx);
        }
        break;
      }
      case 'while': {
        while (pyTruthy(evalExpr(stmt.test, env, ctx))) {
          step(ctx, stmt.line);
          try {
            execBlock(stmt.body, env, ctx);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        break;
      }
      case 'for': {
        const items = toIterable(evalExpr(stmt.iter, env, ctx), stmt.line);
        for (const item of items) {
          step(ctx, stmt.line);
          assignLoopTargets(stmt.targets, item, env, stmt.line);
          try {
            execBlock(stmt.body, env, ctx);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        break;
      }
      case 'def': {
        const fn: PyFunction = {
          __pyType: 'function',
          name: stmt.name,
          params: stmt.params,
          body: stmt.body,
          closure: env,
        };
        env.set(stmt.name, fn);
        break;
      }
    }
  }
}

function createGlobalEnv(): Env {
  const env = new Env();
  const add = (name: string, fn: PyBuiltin['fn']) => {
    env.set(name, { __pyType: 'builtin', name, fn });
  };

  add('print', (args, kwargs, ctx) => {
    const sep = kwargs.sep !== undefined ? pyStr(kwargs.sep) : ' ';
    const line = args.map(pyStr).join(sep);
    ctx.output.push(line);
    return null;
  });

  add('len', (args, _kw, _ctx, line) => {
    const v = args[0];
    if (typeof v === 'string' || Array.isArray(v)) return v.length;
    if (isPyTuple(v) || isPySet(v)) return v.items.length;
    if (isPyDict(v)) return v.entries.length;
    throw new PyRuntimeError('TypeError', `object of type '${pyTypeName(v)}' has no len()`, line);
  });

  add('range', (args, _kw, _ctx, line) => {
    let start = 0;
    let stop = 0;
    let stepVal = 1;
    if (args.length === 1) {
      stop = Number(args[0]);
    } else if (args.length === 2) {
      start = Number(args[0]);
      stop = Number(args[1]);
    } else if (args.length >= 3) {
      start = Number(args[0]);
      stop = Number(args[1]);
      stepVal = Number(args[2]);
    }
    if (stepVal === 0) throw new PyRuntimeError('ValueError', 'range() arg 3 must not be zero', line);
    const out: number[] = [];
    if (stepVal > 0) {
      for (let i = start; i < stop && out.length < 5000; i += stepVal) out.push(i);
    } else {
      for (let i = start; i > stop && out.length < 5000; i += stepVal) out.push(i);
    }
    return out;
  });

  add('sum', (args, _kw, _ctx, line) => {
    const items = toIterable(args[0], line);
    let total = args.length > 1 ? Number(args[1]) : 0;
    for (const item of items) {
      if (typeof item !== 'number' && typeof item !== 'boolean') {
        throw new PyRuntimeError('TypeError', 'unsupported operand type(s) for + in sum()', line);
      }
      total += Number(item);
    }
    return total;
  });

  add('min', (args, _kw, _ctx, line) => {
    const items = args.length === 1 ? toIterable(args[0], line) : args;
    if (!items.length) throw new PyRuntimeError('ValueError', 'min() arg is an empty sequence', line);
    return items.reduce((best, cur) => (compareForSort(cur, best, line) < 0 ? cur : best));
  });

  add('max', (args, _kw, _ctx, line) => {
    const items = args.length === 1 ? toIterable(args[0], line) : args;
    if (!items.length) throw new PyRuntimeError('ValueError', 'max() arg is an empty sequence', line);
    return items.reduce((best, cur) => (compareForSort(cur, best, line) > 0 ? cur : best));
  });

  add('abs', (args) => Math.abs(Number(args[0])));
  add('round', (args) => {
    const n = Number(args[0]);
    const digits = args.length > 1 ? Number(args[1]) : 0;
    const factor = Math.pow(10, digits);
    return Math.round(n * factor) / factor;
  });

  add('int', (args, _kw, _ctx, line) => {
    const n = parseInt(String(args[0]), 10);
    if (Number.isNaN(n)) throw new PyRuntimeError('ValueError', `invalid literal for int(): '${args[0]}'`, line);
    return n;
  });
  add('float', (args, _kw, _ctx, line) => {
    const n = Number(args[0]);
    if (Number.isNaN(n)) throw new PyRuntimeError('ValueError', `could not convert string to float: '${args[0]}'`, line);
    return n;
  });
  add('str', (args) => (args.length ? pyStr(args[0]) : ''));
  add('bool', (args) => (args.length ? pyTruthy(args[0]) : false));
  add('list', (args, _kw, _ctx, line) => (args.length ? [...toIterable(args[0], line)] : []));
  add('tuple', (args, _kw, _ctx, line) => ({
    __pyType: 'tuple',
    items: args.length ? [...toIterable(args[0], line)] : [],
  }));
  add('set', (args, _kw, _ctx, line) => makeSet(args.length ? toIterable(args[0], line) : []));
  add('dict', (args) => {
    if (!args.length) return { __pyType: 'dict', entries: [] };
    if (isPyDict(args[0])) return { __pyType: 'dict', entries: [...args[0].entries] };
    return { __pyType: 'dict', entries: [] };
  });

  add('sorted', (args, kwargs, ctx, line) => {
    const items = [...toIterable(args[0], line)];
    const reverse = Boolean(kwargs.reverse);
    const keyFn = kwargs.key;
    const mapped = items.map((item) => ({
      item,
      key: keyFn ? callCallable(keyFn, [item], {}, ctx, line) : item,
    }));
    mapped.sort((a, b) => compareForSort(a.key, b.key, line) * (reverse ? -1 : 1));
    return mapped.map((m) => m.item);
  });

  add('reversed', (args, _kw, _ctx, line) => [...toIterable(args[0], line)].reverse());

  add('enumerate', (args, _kw, _ctx, line) => {
    const start = args.length > 1 ? Number(args[1]) : 0;
    return toIterable(args[0], line).map(
      (item, idx) => ({ __pyType: 'tuple', items: [start + idx, item] }) as PyTuple
    );
  });

  add('zip', (args, _kw, _ctx, line) => {
    const seqs = args.map((a) => toIterable(a, line));
    const minLen = seqs.length ? Math.min(...seqs.map((s) => s.length)) : 0;
    const out: PyTuple[] = [];
    for (let i = 0; i < minLen; i += 1) {
      out.push({ __pyType: 'tuple', items: seqs.map((s) => s[i]) });
    }
    return out;
  });

  add('map', (args, _kw, ctx, line) => {
    const fn = args[0];
    const items = toIterable(args[1], line);
    return items.map((item) => callCallable(fn, [item], {}, ctx, line));
  });

  add('filter', (args, _kw, ctx, line) => {
    const fn = args[0];
    const items = toIterable(args[1], line);
    return items.filter((item) =>
      fn === null ? pyTruthy(item) : pyTruthy(callCallable(fn, [item], {}, ctx, line))
    );
  });

  add('any', (args, _kw, _ctx, line) => toIterable(args[0], line).some(pyTruthy));
  add('all', (args, _kw, _ctx, line) => toIterable(args[0], line).every(pyTruthy));
  add('type', (args) => `<class '${pyTypeName(args[0])}'>`);

  return env;
}

export function runPython(code: string, maxSteps = 15000): PythonRunResult {
  const ctx: ExecContext = { output: [], steps: 0, maxSteps, callDepth: 0 };
  const globalEnv = createGlobalEnv();

  try {
    const tokens = tokenize(code);
    const ast = new Parser(tokens).parseProgram();
    execBlock(ast, globalEnv, ctx);

    const globals: Record<string, unknown> = {};
    for (const [k, v] of globalEnv.vars.entries()) {
      if (!isPyBuiltin(v)) {
        globals[k] = toPlainJs(v);
      }
    }

    return { ok: true, output: ctx.output, globals };
  } catch (err) {
    if (err instanceof PyRuntimeError) {
      return {
        ok: false,
        output: ctx.output,
        error: err.message,
        errorLine: err.line,
        globals: {},
      };
    }
    return {
      ok: false,
      output: ctx.output,
      error: err instanceof Error ? err.message : String(err),
      globals: {},
    };
  }
}

export function verifyPythonChallenge(
  code: string,
  testCases: PythonTestCase[],
  isEn: boolean
): {
  run: PythonRunResult;
  results: PythonTestResult[];
  allPassed: boolean;
} {
  const ctx: ExecContext = { output: [], steps: 0, maxSteps: 15000, callDepth: 0 };
  const globalEnv = createGlobalEnv();

  try {
    const tokens = tokenize(code);
    const ast = new Parser(tokens).parseProgram();
    execBlock(ast, globalEnv, ctx);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    const errorLine = err instanceof PyRuntimeError ? err.line : undefined;
    return {
      run: { ok: false, output: ctx.output, error: errorMsg, errorLine, globals: {} },
      results: testCases.map((tc) => ({
        id: tc.id,
        label: isEn ? tc.labelEn : tc.labelPl,
        passed: false,
        detail: errorMsg,
      })),
      allPassed: false,
    };
  }

  const globals: Record<string, unknown> = {};
  for (const [k, v] of globalEnv.vars.entries()) {
    if (!isPyBuiltin(v)) globals[k] = toPlainJs(v);
  }

  const fullOutput = ctx.output.join('\n').trim();
  const results: PythonTestResult[] = testCases.map((tc) => {
    const label = isEn ? tc.labelEn : tc.labelPl;

    if (tc.requiredGlobal && !globalEnv.vars.has(tc.requiredGlobal)) {
      return {
        id: tc.id,
        label,
        passed: false,
        detail: isEn
          ? `Missing '${tc.requiredGlobal}'`
          : `Brak zmiennej lub funkcji '${tc.requiredGlobal}'`,
      };
    }

    if (tc.expectedOutputExact !== undefined) {
      const ok = fullOutput === tc.expectedOutputExact.trim();
      return {
        id: tc.id,
        label,
        passed: ok,
        detail: ok
          ? undefined
          : isEn
          ? `Expected output: "${tc.expectedOutputExact}", got: "${fullOutput}"`
          : `Oczekiwano wyniku: "${tc.expectedOutputExact}", otrzymano: "${fullOutput}"`,
      };
    }

    if (tc.expectedOutputIncludes !== undefined) {
      const ok = fullOutput.includes(tc.expectedOutputIncludes);
      return {
        id: tc.id,
        label,
        passed: ok,
        detail: ok
          ? undefined
          : isEn
          ? `Output should include "${tc.expectedOutputIncludes}"`
          : `Wynik w konsoli powinien zawierać "${tc.expectedOutputIncludes}"`,
      };
    }

    if (tc.assertExpr) {
      try {
        const exprAst = new Parser(tokenize(tc.assertExpr)).parseExpr();
        const val = evalExpr(exprAst, globalEnv, { ...ctx, steps: 0, maxSteps: 5000 });
        const ok = pyTruthy(val);
        return {
          id: tc.id,
          label,
          passed: ok,
          detail: ok
            ? undefined
            : isEn
            ? `Assertion failed: ${tc.assertExpr}`
            : `Warunek testu niespełniony: ${tc.assertExpr}`,
        };
      } catch (err) {
        return {
          id: tc.id,
          label,
          passed: false,
          detail: err instanceof Error ? err.message : String(err),
        };
      }
    }

    return { id: tc.id, label, passed: true };
  });

  return {
    run: { ok: true, output: ctx.output, globals },
    results,
    allPassed: results.length > 0 && results.every((r) => r.passed),
  };
}
