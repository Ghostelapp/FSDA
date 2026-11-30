import { transform } from 'sucrase';
import type { AppLanguage } from './i18n';
import type { ExerciseRuntimeMode } from '../types';

export interface TsDiagnostic {
  code: string;
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface TsTranspileResult {
  ok: boolean;
  code: string;
  error?: string;
  line?: number;
}

export interface TsTypeCheckResult {
  ok: boolean;
  diagnostics: TsDiagnostic[];
  transpiledCode?: string;
}

interface ParsedPropSpec {
  name: string;
  type: string;
  optional: boolean;
  readonly: boolean;
}

interface ParsedFnSpec {
  name: string;
  params: Array<{ name: string; type: string; optional: boolean }>;
  returnType?: string;
  propsTypeName?: string;
}

/**
 * Normalizes student ESM import/export syntax so TypeScript/TSX modules execute cleanly
 * inside an isolated sandbox where React & hooks are provided globally.
 */
export function normalizeModuleSyntaxForSandbox(source: string): string {
  if (!source) return '';
  let out = source;

  // Strip type-only imports completely
  out = out.replace(/^\s*import\s+type\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');

  // Convert React imports into local hook bindings from the sandbox React global
  out = out.replace(
    /^\s*import\s+React\s*,\s*\{([^}]+)\}\s+from\s+['"]react['"];?\s*$/gm,
    (_m, named: string) => {
      const cleaned = named
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && !s.startsWith('type '))
        .join(', ');
      return cleaned ? `const { ${cleaned} } = React;` : '';
    }
  );
  out = out.replace(/^\s*import\s+React\s+from\s+['"]react['"];?\s*$/gm, '');
  out = out.replace(
    /^\s*import\s+\{([^}]+)\}\s+from\s+['"]react['"];?\s*$/gm,
    (_m, named: string) => {
      const cleaned = named
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && !s.startsWith('type '))
        .join(', ');
      return cleaned ? `const { ${cleaned} } = React;` : '';
    }
  );
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+['"]react-dom(?:\/client)?['"];?\s*$/gm, '');

  // Capture default export component/symbol name if present so React sandbox can auto-mount it
  out = out.replace(
    /\bexport\s+default\s+function\s+([A-Za-z_$][\w$]*)/g,
    'function $1'
  );
  out = out.replace(/\bexport\s+default\s+([A-Za-z_$][\w$]*)\s*;?/g, 'const __defaultExport = $1;');
  out = out.replace(/\bexport\s+(?=(?:const|let|var|function|class|interface|type|enum|async\s+function)\b)/g, '');

  return out;
}

export function transpileTypeScriptAndJsx(
  source: string,
  mode: 'typescript' | 'react-tsx' = 'react-tsx',
  language: AppLanguage = 'pl'
): TsTranspileResult {
  const isEn = language === 'en';
  try {
    const normalized = normalizeModuleSyntaxForSandbox(source || '');
    const transforms: Array<'typescript' | 'jsx'> =
      mode === 'react-tsx' ? ['typescript', 'jsx'] : ['typescript'];
    const result = transform(normalized, {
      transforms,
      jsxRuntime: 'classic',
      jsxPragma: 'React.createElement',
      jsxFragmentPragma: 'React.Fragment',
      production: true,
    });
    return {
      ok: true,
      code: result.code,
    };
  } catch (err: unknown) {
    const raw = err instanceof Error ? err.message : String(err);
    const lineMatch = raw.match(/\((\d+):\d+\)/);
    const line = lineMatch ? Number(lineMatch[1]) : 1;
    return {
      ok: false,
      code: '',
      line,
      error: isEn
        ? `TypeScript/JSX compilation error: ${raw}`
        : `Błąd kompilacji TypeScript/JSX: ${raw}`,
    };
  }
}

function getLineNumberAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++;
  }
  return line;
}

function splitTopLevelCommas(raw: string): string[] {
  const parts: string[] = [];
  let depthParen = 0;
  let depthBrace = 0;
  let depthBracket = 0;
  let depthAngle = 0;
  let quote: string | null = null;
  let current = '';

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && i + 1 < raw.length) {
        current += raw[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '<') depthAngle++;
    else if (ch === '>' && raw[i - 1] !== '=') depthAngle = Math.max(0, depthAngle - 1);

    if (
      ch === ',' &&
      depthParen === 0 &&
      depthBrace === 0 &&
      depthBracket === 0 &&
      depthAngle === 0
    ) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function inferLiteralType(exprRaw: string): string | null {
  const expr = exprRaw.trim().replace(/;$/, '').trim();
  if (!expr) return null;
  if (/^(['"`])[\s\S]*\1$/.test(expr)) return 'string';
  if (/^-?\d+(?:\.\d+)?$/.test(expr)) return 'number';
  if (expr === 'true' || expr === 'false') return 'boolean';
  if (expr === 'null') return 'null';
  if (expr === 'undefined') return 'undefined';
  if (expr.startsWith('[') && expr.endsWith(']')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) return 'never[]';
    const items = splitTopLevelCommas(inner);
    const elemTypes = new Set(items.map((it) => inferLiteralType(it) || 'unknown'));
    if (elemTypes.size === 1) {
      const only = Array.from(elemTypes)[0];
      return `${only}[]`;
    }
    return `(${Array.from(elemTypes).join(' | ')})[]`;
  }
  if (expr.startsWith('{') && expr.endsWith('}')) return 'object';
  return null;
}

function resolveTypeAlias(
  rawType: string,
  aliases: Map<string, string>,
  seen = new Set<string>()
): string {
  const cleaned = rawType.trim();
  if (seen.has(cleaned)) return cleaned;
  seen.add(cleaned);
  if (aliases.has(cleaned)) {
    return resolveTypeAlias(aliases.get(cleaned)!, aliases, seen);
  }
  return cleaned;
}

function isValueAssignableToType(
  exprRaw: string,
  expectedRaw: string,
  aliases: Map<string, string>,
  interfaces: Map<string, ParsedPropSpec[]>,
  varTypes: Map<string, string>
): { ok: boolean; reason?: string; code?: string } {
  const expr = exprRaw.trim().replace(/;$/, '').trim();
  const expected = resolveTypeAlias(expectedRaw, aliases);
  if (!expected || expected === 'any' || expected === 'unknown') return { ok: true };

  // Handle union types e.g. 'idle' | 'loading' | 'error' or string | number
  if (expected.includes('|')) {
    const members = expected.split('|').map((m) => m.trim()).filter(Boolean);
    for (const m of members) {
      if (/^(['"])(.*)\1$/.test(m)) {
        const expectedLiteral = m.slice(1, -1);
        const exprMatch = expr.match(/^(['"`])(.*)\1$/);
        if (exprMatch && exprMatch[2] === expectedLiteral) {
          return { ok: true };
        }
      } else if (isValueAssignableToType(expr, m, aliases, interfaces, varTypes).ok) {
        return { ok: true };
      }
    }
    const inferred = inferLiteralType(expr) || varTypes.get(expr);
    if (!inferred && !/^(['"`])/.test(expr)) {
      return { ok: true };
    }
    return {
      ok: false,
      code: 'TS2322',
      reason: `Type '${expr}' is not assignable to type '${expectedRaw.trim()}'.`,
    };
  }

  // Exact string/number literal type
  if (/^(['"])(.*)\1$/.test(expected)) {
    const lit = expected.slice(1, -1);
    const exprMatch = expr.match(/^(['"`])(.*)\1$/);
    if (exprMatch) {
      if (exprMatch[2] === lit) return { ok: true };
      return {
        ok: false,
        code: 'TS2322',
        reason: `Type '${expr}' is not assignable to type '${expected}'.`,
      };
    }
    return { ok: true };
  }

  // Array types: T[] or Array<T>
  const arrMatch = expected.match(/^(.+)\[\]$/) || expected.match(/^Array<(.+)>$/);
  if (arrMatch) {
    const elemType = arrMatch[1].trim();
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return { ok: true };
      const items = splitTopLevelCommas(inner);
      for (const item of items) {
        const check = isValueAssignableToType(item, elemType, aliases, interfaces, varTypes);
        if (!check.ok) return check;
      }
      return { ok: true };
    }
    const lit = inferLiteralType(expr) || varTypes.get(expr);
    if (lit && lit !== 'never[]' && !lit.endsWith('[]') && !lit.startsWith('Array<')) {
      return {
        ok: false,
        code: 'TS2322',
        reason: `Type '${lit}' is not assignable to type '${expectedRaw.trim()}'.`,
      };
    }
    return { ok: true };
  }

  // Interface / object shape validation
  const ifaceProps = interfaces.get(expected);
  if (ifaceProps && expr.startsWith('{') && expr.endsWith('}')) {
    const inner = expr.slice(1, -1).trim();
    const propsFound = new Map<string, string>();
    if (inner) {
      for (const entry of splitTopLevelCommas(inner)) {
        const colonIdx = entry.indexOf(':');
        if (colonIdx > 0) {
          const k = entry.slice(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
          const v = entry.slice(colonIdx + 1).trim();
          propsFound.set(k, v);
        } else if (/^[A-Za-z_$][\w$]*$/.test(entry.trim())) {
          const shorthand = entry.trim();
          propsFound.set(shorthand, shorthand);
        }
      }
    }

    for (const spec of ifaceProps) {
      if (!propsFound.has(spec.name)) {
        if (!spec.optional) {
          return {
            ok: false,
            code: 'TS2741',
            reason: `Property '${spec.name}' is missing in object literal but required in type '${expected}'.`,
          };
        }
        continue;
      }
      const propVal = propsFound.get(spec.name)!;
      const propCheck = isValueAssignableToType(propVal, spec.type, aliases, interfaces, varTypes);
      if (!propCheck.ok) {
        return {
          ok: false,
          code: propCheck.code || 'TS2322',
          reason: `Property '${spec.name}': ${propCheck.reason}`,
        };
      }
    }
    return { ok: true };
  }

  // Primitive types
  if (['string', 'number', 'boolean', 'null', 'undefined'].includes(expected)) {
    const inferred = inferLiteralType(expr) || varTypes.get(expr);
    if (!inferred) return { ok: true };
    if (inferred !== expected) {
      return {
        ok: false,
        code: 'TS2322',
        reason: `Type '${inferred}' is not assignable to type '${expected}'.`,
      };
    }
    return { ok: true };
  }

  return { ok: true };
}

/**
 * Performs real TypeScript compilation (via Sucrase) plus static type-checking
 * for interfaces, type aliases, typed variables, readonly properties, function
 * arguments/return types, and React JSX component props.
 */
export function checkTypeScriptTypes(
  source: string,
  mode: 'typescript' | 'react-tsx' = 'react-tsx',
  language: AppLanguage = 'pl'
): TsTypeCheckResult {
  const diagnostics: TsDiagnostic[] = [];
  const transpiled = transpileTypeScriptAndJsx(source, mode, language);
  if (!transpiled.ok) {
    diagnostics.push({
      code: 'TS1005',
      line: transpiled.line || 1,
      message: transpiled.error || 'TypeScript syntax error',
      severity: 'error',
    });
    return { ok: false, diagnostics };
  }

  const cleanSource = source || '';
  const interfaces = new Map<string, ParsedPropSpec[]>();
  const aliases = new Map<string, string>();
  const varTypes = new Map<string, string>();
  const functions = new Map<string, ParsedFnSpec>();

  // 1. Parse interfaces & object type aliases
  const parseObjectBody = (body: string): ParsedPropSpec[] => {
    const specs: ParsedPropSpec[] = [];
    const lines = body.split(/[;\n]/);
    for (const rawLine of lines) {
      const line = rawLine.replace(/\/\/.*$/, '').trim();
      if (!line) continue;
      const m = line.match(/^(readonly\s+)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.+?)\s*,?$/);
      if (m) {
        specs.push({
          readonly: Boolean(m[1]),
          name: m[2],
          optional: Boolean(m[3]),
          type: m[4].trim(),
        });
      }
    }
    return specs;
  };

  const ifaceRegex = /\binterface\s+([A-Za-z_$][\w$]*)(?:\s*<[^>]+>)?\s*\{([\s\S]*?)\}/g;
  let match: RegExpExecArray | null;
  while ((match = ifaceRegex.exec(cleanSource)) !== null) {
    interfaces.set(match[1], parseObjectBody(match[2]));
  }

  const typeObjRegex = /\btype\s+([A-Za-z_$][\w$]*)(?:\s*<[^>]+>)?\s*=\s*\{([\s\S]*?)\}/g;
  while ((match = typeObjRegex.exec(cleanSource)) !== null) {
    interfaces.set(match[1], parseObjectBody(match[2]));
  }

  const typeAliasRegex = /\btype\s+([A-Za-z_$][\w$]*)\s*=\s*([^;{\n]+);?/g;
  while ((match = typeAliasRegex.exec(cleanSource)) !== null) {
    const name = match[1];
    const rhs = match[2].trim();
    if (rhs && !rhs.startsWith('{')) {
      aliases.set(name, rhs);
    }
  }

  // 2. Parse & check typed variable declarations: const/let foo: Type = expr
  const varDeclRegex =
    /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*:\s*([^=\n]+?)\s*=\s*(\{[\s\S]*?\}|\[[\s\S]*?\]|[^;\n]+)/g;
  while ((match = varDeclRegex.exec(cleanSource)) !== null) {
    const varName = match[1];
    const declaredType = match[2].trim();
    const rhs = match[3].trim();
    varTypes.set(varName, declaredType);
    const res = isValueAssignableToType(rhs, declaredType, aliases, interfaces, varTypes);
    if (!res.ok) {
      diagnostics.push({
        code: res.code || 'TS2322',
        line: getLineNumberAt(cleanSource, match.index),
        message: res.reason || `Type mismatch on '${varName}'.`,
        severity: 'error',
      });
    }
  }

  // 3. Check readonly property mutation: obj.prop = ...
  for (const [varName, declaredType] of varTypes.entries()) {
    const props = interfaces.get(resolveTypeAlias(declaredType, aliases));
    if (!props) continue;
    for (const prop of props) {
      if (!prop.readonly) continue;
      const mutRegex = new RegExp(`\\b${varName}\\s*\\.\\s*${prop.name}\\s*=(?!=)`, 'g');
      let mMut: RegExpExecArray | null;
      while ((mMut = mutRegex.exec(cleanSource)) !== null) {
        diagnostics.push({
          code: 'TS2540',
          line: getLineNumberAt(cleanSource, mMut.index),
          message: `Cannot assign to '${prop.name}' because it is a read-only property on '${declaredType}'.`,
          severity: 'error',
        });
      }
    }
  }

  // 4. Parse typed functions & React functional components
  const fnRegex =
    /\bfunction\s+([A-Za-z_$][\w$]*)(?:\s*<[^>]+>)?\s*\(([^)]*)\)(?:\s*:\s*([A-Za-z0-9_$<>\[\]|\s'"]+))?\s*\{/g;
  while ((match = fnRegex.exec(cleanSource)) !== null) {
    const fnName = match[1];
    const rawParams = match[2].trim();
    const returnType = match[3]?.trim();
    const params: ParsedFnSpec['params'] = [];
    let propsTypeName: string | undefined;

    if (rawParams) {
      // Handle destructured React props: ({ title, count }: CounterProps)
      const destructuredPropsMatch = rawParams.match(/^\{\s*[^}]*\}\s*:\s*([A-Za-z_$][\w$]*)/);
      if (destructuredPropsMatch) {
        propsTypeName = destructuredPropsMatch[1];
        params.push({ name: 'props', type: propsTypeName, optional: false });
      } else {
        for (const p of splitTopLevelCommas(rawParams)) {
          const pm = p.match(/^([A-Za-z_$][\w$]*)(\?)?\s*:\s*([^=]+?)(?:\s*=.*)?$/);
          if (pm) {
            const hasDefault = p.includes('=');
            params.push({
              name: pm[1],
              type: pm[3].trim(),
              optional: Boolean(pm[2]) || hasDefault,
            });
            if (params.length === 1 && interfaces.has(pm[3].trim())) {
              propsTypeName = pm[3].trim();
            }
          }
        }
      }
    }
    functions.set(fnName, { name: fnName, params, returnType, propsTypeName });

    // Check obvious return statement type mismatches for primitive return types
    if (returnType && ['string', 'number', 'boolean'].includes(resolveTypeAlias(returnType, aliases))) {
      const bodyStart = match.index + match[0].length;
      let depth = 1;
      let i = bodyStart;
      while (i < cleanSource.length && depth > 0) {
        if (cleanSource[i] === '{') depth++;
        else if (cleanSource[i] === '}') depth--;
        i++;
      }
      const fnBody = cleanSource.slice(bodyStart, i - 1);
      const retRegex = /\breturn\s+([^;\n}]+)/g;
      let retMatch: RegExpExecArray | null;
      while ((retMatch = retRegex.exec(fnBody)) !== null) {
        const retExpr = retMatch[1].trim();
        if (inferLiteralType(retExpr)) {
          const check = isValueAssignableToType(retExpr, returnType, aliases, interfaces, varTypes);
          if (!check.ok) {
            diagnostics.push({
              code: 'TS2322',
              line: getLineNumberAt(cleanSource, bodyStart + retMatch.index),
              message: `Function '${fnName}': ${check.reason}`,
              severity: 'error',
            });
          }
        }
      }
    }
  }

  // 5. Check function call argument counts and types
  for (const [fnName, spec] of functions.entries()) {
    if (spec.params.length === 0) continue;
    const callRegex = new RegExp(`(?<!function\\s+)\\b${fnName}\\s*\\(([^)]*)\\)`, 'g');
    let cMatch: RegExpExecArray | null;
    while ((cMatch = callRegex.exec(cleanSource)) !== null) {
      // Skip the function declaration itself
      const before = cleanSource.slice(Math.max(0, cMatch.index - 20), cMatch.index);
      if (/\bfunction\s+$/.test(before)) continue;

      const args = cMatch[1].trim() ? splitTopLevelCommas(cMatch[1]) : [];
      const minRequired = spec.params.filter((p) => !p.optional).length;
      if (args.length < minRequired || args.length > spec.params.length) {
        diagnostics.push({
          code: 'TS2554',
          line: getLineNumberAt(cleanSource, cMatch.index),
          message: `Expected ${minRequired === spec.params.length ? minRequired : `${minRequired}-${spec.params.length}`} arguments for '${fnName}', but got ${args.length}.`,
          severity: 'error',
        });
        continue;
      }

      for (let idx = 0; idx < args.length; idx++) {
        const param = spec.params[idx];
        const argCheck = isValueAssignableToType(
          args[idx],
          param.type,
          aliases,
          interfaces,
          varTypes
        );
        if (!argCheck.ok) {
          diagnostics.push({
            code: 'TS2345',
            line: getLineNumberAt(cleanSource, cMatch.index),
            message: `Argument of parameter '${param.name}' in '${fnName}': ${argCheck.reason}`,
            severity: 'error',
          });
        }
      }
    }
  }

  // 6. Check JSX component props against typed Props interfaces (React TSX mode)
  if (mode === 'react-tsx') {
    for (const [compName, spec] of functions.entries()) {
      if (!/^[A-Z]/.test(compName) || !spec.propsTypeName) continue;
      const propSpecs = interfaces.get(spec.propsTypeName);
      if (!propSpecs || propSpecs.length === 0) continue;

      const jsxTagRegex = new RegExp(`<${compName}(\\s[^>]*?)?\\s*/?>`, 'g');
      let jMatch: RegExpExecArray | null;
      while ((jMatch = jsxTagRegex.exec(cleanSource)) !== null) {
        const rawAttrs = jMatch[1] || '';
        const providedProps = new Map<string, string>();
        const jsxAttrRegex =
          /([A-Za-z_$][\w$]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]+)\}))?/g;
        let aMatch: RegExpExecArray | null;
        while ((aMatch = jsxAttrRegex.exec(rawAttrs)) !== null) {
          const propName = aMatch[1];
          if (aMatch[2] !== undefined) providedProps.set(propName, JSON.stringify(aMatch[2]));
          else if (aMatch[3] !== undefined) providedProps.set(propName, JSON.stringify(aMatch[3]));
          else if (aMatch[4] !== undefined) providedProps.set(propName, aMatch[4].trim());
          else providedProps.set(propName, 'true');
        }

        for (const pSpec of propSpecs) {
          if (pSpec.name === 'children') continue;
          if (!providedProps.has(pSpec.name)) {
            if (!pSpec.optional) {
              diagnostics.push({
                code: 'TS2741',
                line: getLineNumberAt(cleanSource, jMatch.index),
                message: `Property '${pSpec.name}' is missing in JSX component <${compName} /> (required by '${spec.propsTypeName}').`,
                severity: 'error',
              });
            }
            continue;
          }
          const rawVal = providedProps.get(pSpec.name)!;
          const check = isValueAssignableToType(rawVal, pSpec.type, aliases, interfaces, varTypes);
          if (!check.ok) {
            diagnostics.push({
              code: 'TS2322',
              line: getLineNumberAt(cleanSource, jMatch.index),
              message: `JSX prop '${pSpec.name}' on <${compName} />: ${check.reason}`,
              severity: 'error',
            });
          }
        }
      }
    }
  }

  return {
    ok: diagnostics.filter((d) => d.severity === 'error').length === 0,
    diagnostics,
    transpiledCode: transpiled.code,
  };
}

export function detectExerciseRuntimeMode(
  exercise: {
    runtimeMode?: ExerciseRuntimeMode;
    rules: Array<{ ruleType: string }>;
    starterCode: { js: string };
    solutionCode: { js: string };
  }
): ExerciseRuntimeMode {
  if (exercise.runtimeMode) return exercise.runtimeMode;
  if (exercise.rules.some((r) => r.ruleType === 'react_render_assert')) return 'react-tsx';
  if (exercise.rules.some((r) => r.ruleType === 'ts_typecheck_pass')) return 'typescript';
  const sample = `${exercise.starterCode.js}\n${exercise.solutionCode.js}`;
  if (/ReactDOM\.createRoot|<\s*[A-Z][A-Za-z0-9]*[\s/>]|useState\s*</.test(sample)) {
    return 'react-tsx';
  }
  if (/\b(?:interface|type)\s+[A-Z][\w$]*\s*[={]/.test(sample)) {
    return 'typescript';
  }
  return 'web';
}

/**
 * Self-contained React 19-compatible runtime (createElement, Fragment, useState,
 * useReducer, useEffect with cleanup, useMemo, useCallback, useRef, createContext,
 * useContext, ReactDOM.createRoot) that executes cleanly inside BOTH the null-origin
 * browser iframe AND the isolated V8 Node VM MiniDom.
 */
export const REACT_SANDBOX_RUNTIME_SCRIPT = `
(function(globalTarget) {
  var FRAGMENT = Symbol.for('fsda.react.fragment');
  var hookStates = new Map();
  var effectCleanups = new Map();
  var activeRoot = null;
  var currentPath = 'root';
  var currentHookIndex = 0;
  var pendingEffects = [];

  function depsChanged(prev, next) {
    if (!prev || !next) return true;
    if (prev.length !== next.length) return true;
    for (var i = 0; i < prev.length; i++) {
      if (!Object.is(prev[i], next[i])) return true;
    }
    return false;
  }

  function getHooksBucket() {
    if (!hookStates.has(currentPath)) {
      hookStates.set(currentPath, []);
    }
    return hookStates.get(currentPath);
  }

  function scheduleRerender() {
    if (activeRoot && typeof activeRoot.rerender === 'function') {
      activeRoot.rerender();
    }
  }

  function useState(initial) {
    var bucket = getHooksBucket();
    var idx = currentHookIndex++;
    if (!(idx in bucket)) {
      bucket[idx] = typeof initial === 'function' ? initial() : initial;
    }
    var capturedBucket = bucket;
    var capturedIdx = idx;
    var setState = function(next) {
      var prevVal = capturedBucket[capturedIdx];
      var nextVal = typeof next === 'function' ? next(prevVal) : next;
      if (!Object.is(prevVal, nextVal)) {
        capturedBucket[capturedIdx] = nextVal;
        scheduleRerender();
      }
    };
    return [bucket[idx], setState];
  }

  function useReducer(reducer, initialArg, init) {
    var bucket = getHooksBucket();
    var idx = currentHookIndex++;
    if (!(idx in bucket)) {
      bucket[idx] = typeof init === 'function' ? init(initialArg) : initialArg;
    }
    var capturedBucket = bucket;
    var capturedIdx = idx;
    var dispatch = function(action) {
      var nextVal = reducer(capturedBucket[capturedIdx], action);
      if (!Object.is(capturedBucket[capturedIdx], nextVal)) {
        capturedBucket[capturedIdx] = nextVal;
        scheduleRerender();
      }
    };
    return [bucket[idx], dispatch];
  }

  function useRef(initial) {
    var bucket = getHooksBucket();
    var idx = currentHookIndex++;
    if (!(idx in bucket)) {
      bucket[idx] = { current: initial };
    }
    return bucket[idx];
  }

  function useMemo(factory, deps) {
    var bucket = getHooksBucket();
    var idx = currentHookIndex++;
    var entry = bucket[idx];
    if (!entry || depsChanged(entry.deps, deps)) {
      var value = factory();
      bucket[idx] = { value: value, deps: deps };
      return value;
    }
    return entry.value;
  }

  function useCallback(fn, deps) {
    return useMemo(function() { return fn; }, deps);
  }

  function useEffect(effect, deps) {
    var bucket = getHooksBucket();
    var idx = currentHookIndex++;
    var effectKey = currentPath + ':' + idx;
    var prev = bucket[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      bucket[idx] = { deps: deps };
      pendingEffects.push({ key: effectKey, fn: effect });
    }
  }

  function createContext(defaultValue) {
    var ctx = { _currentValue: defaultValue };
    ctx.Provider = function(props) {
      var prev = ctx._currentValue;
      ctx._currentValue = props && 'value' in props ? props.value : defaultValue;
      var result = createElement(FRAGMENT, null, props ? props.children : null);
      ctx._prevValue = prev;
      return result;
    };
    return ctx;
  }

  function useContext(ctx) {
    return ctx ? ctx._currentValue : undefined;
  }

  function flattenChildren(raw, out) {
    for (var i = 0; i < raw.length; i++) {
      var child = raw[i];
      if (child === null || child === undefined || typeof child === 'boolean') continue;
      if (Array.isArray(child)) {
        flattenChildren(child, out);
      } else {
        out.push(child);
      }
    }
    return out;
  }

  function createElement(type, props) {
    var rawChildren = [];
    for (var i = 2; i < arguments.length; i++) {
      rawChildren.push(arguments[i]);
    }
    var children = flattenChildren(rawChildren, []);
    var finalProps = props ? Object.assign({}, props) : {};
    if (children.length === 1) finalProps.children = children[0];
    else if (children.length > 1) finalProps.children = children;
    return { $$typeof: 'fsda.element', type: type, props: finalProps, children: children };
  }

  function renderVNode(vnode, container, path) {
    if (vnode === null || vnode === undefined || typeof vnode === 'boolean') return;
    if (Array.isArray(vnode)) {
      for (var i = 0; i < vnode.length; i++) {
        renderVNode(vnode[i], container, path + '.' + i);
      }
      return;
    }
    if (typeof vnode === 'string' || typeof vnode === 'number') {
      if (typeof document.createTextNode === 'function') {
        container.appendChild(document.createTextNode(String(vnode)));
      } else {
        container.textContent = (container.textContent || '') + String(vnode);
      }
      return;
    }
    if (vnode.type === FRAGMENT) {
      var fragChildren = vnode.children || (vnode.props && vnode.props.children ? [vnode.props.children] : []);
      renderVNode(fragChildren, container, path + '.f');
      return;
    }
    if (typeof vnode.type === 'function') {
      var prevPath = currentPath;
      var prevIdx = currentHookIndex;
      currentPath = path + ':' + (vnode.type.name || 'Component');
      currentHookIndex = 0;
      var rendered = vnode.type(vnode.props || {});
      currentPath = prevPath;
      currentHookIndex = prevIdx;
      renderVNode(rendered, container, path + '.c');
      return;
    }

    var el = document.createElement(String(vnode.type));
    var props = vnode.props || {};
    var keys = Object.keys(props);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      var val = props[key];
      if (key === 'children' || key === 'key' || val === undefined || val === null) continue;
      if (key === 'className' || key === 'class') {
        el.className = String(val);
      } else if (key === 'id') {
        el.id = String(val);
      } else if (key === 'value') {
        el.value = String(val);
        if (typeof el.setAttribute === 'function') el.setAttribute('value', String(val));
      } else if (key === 'disabled') {
        el.disabled = Boolean(val);
        if (val && typeof el.setAttribute === 'function') el.setAttribute('disabled', 'true');
      } else if (key === 'style' && typeof val === 'object' && el.style) {
        Object.assign(el.style, val);
      } else if (key.indexOf('on') === 0 && typeof val === 'function') {
        var evtName = key.slice(2).toLowerCase();
        el.addEventListener(evtName, val);
        if (evtName === 'change') {
          el.addEventListener('input', val);
        }
      } else if (typeof el.setAttribute === 'function') {
        el.setAttribute(key, String(val));
      }
    }

    var kids = vnode.children || [];
    if (kids.length === 1 && (typeof kids[0] === 'string' || typeof kids[0] === 'number')) {
      el.textContent = String(kids[0]);
    } else {
      for (var j = 0; j < kids.length; j++) {
        renderVNode(kids[j], el, path + '.' + j);
      }
    }
    container.appendChild(el);
  }

  function flushEffects() {
    var queue = pendingEffects.slice();
    pendingEffects = [];
    for (var i = 0; i < queue.length; i++) {
      var item = queue[i];
      var prevCleanup = effectCleanups.get(item.key);
      if (typeof prevCleanup === 'function') {
        try { prevCleanup(); } catch (e) {}
      }
      var nextCleanup = item.fn();
      if (typeof nextCleanup === 'function') {
        effectCleanups.set(item.key, nextCleanup);
      } else {
        effectCleanups.delete(item.key);
      }
    }
  }

  var ReactObj = {
    Fragment: FRAGMENT,
    createElement: createElement,
    useState: useState,
    useReducer: useReducer,
    useEffect: useEffect,
    useMemo: useMemo,
    useCallback: useCallback,
    useRef: useRef,
    createContext: createContext,
    useContext: useContext,
  };

  var ReactDOMObj = {
    createRoot: function(container) {
      var lastElement = null;
      var rootHandle = {
        rerender: function() {
          if (!container || !lastElement) return;
          container.innerHTML = '';
          renderVNode(lastElement, container, 'root');
          flushEffects();
        },
        render: function(element) {
          lastElement = element;
          activeRoot = rootHandle;
          container.innerHTML = '';
          renderVNode(element, container, 'root');
          flushEffects();
        },
        unmount: function() {
          effectCleanups.forEach(function(cleanup) {
            try { cleanup(); } catch (e) {}
          });
          effectCleanups.clear();
          hookStates.clear();
          if (container) container.innerHTML = '';
        }
      };
      return rootHandle;
    }
  };

  globalTarget.React = ReactObj;
  globalTarget.ReactDOM = ReactDOMObj;
  globalTarget.useState = useState;
  globalTarget.useReducer = useReducer;
  globalTarget.useEffect = useEffect;
  globalTarget.useMemo = useMemo;
  globalTarget.useCallback = useCallback;
  globalTarget.useRef = useRef;
  globalTarget.createContext = createContext;
  globalTarget.useContext = useContext;
  globalTarget.Fragment = FRAGMENT;
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
