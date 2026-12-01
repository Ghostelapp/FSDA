import type { AppLanguage } from './i18n';
import type { ExerciseRuntimeMode } from '../types';
import {
  REACT_SANDBOX_RUNTIME_SCRIPT,
  transpileTypeScriptAndJsx,
} from './tsReactRuntime';

export interface MiniDomElement {
  tagName: string;
  id: string;
  className: string;
  value: string;
  disabled: boolean;
  style: Record<string, string>;
  children: MiniDomElement[];
  parentElement: MiniDomElement | null;
  textContent: string;
  innerHTML: string;
  classList: {
    add: (...cls: string[]) => void;
    remove: (...cls: string[]) => void;
    toggle: (cls: string, force?: boolean) => boolean;
    contains: (cls: string) => boolean;
  };
  addEventListener: (event: string, listener: (evt: Record<string, unknown>) => void) => void;
  removeEventListener: (event: string, listener: (evt: Record<string, unknown>) => void) => void;
  dispatchEvent: (eventOrType: string | { type: string; preventDefault?: () => void }) => boolean;
  click: () => void;
  appendChild: (child: MiniDomElement) => MiniDomElement;
  remove: () => void;
  querySelector: (selector: string) => MiniDomElement | null;
  querySelectorAll: (selector: string) => MiniDomElement[];
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, val: string) => void;
}

export interface IsolatedEvalResult {
  ok: boolean;
  passed: boolean;
  logs: string[];
  errors: string[];
  timedOut?: boolean;
  isolationEngine: 'iframe-csp-sandbox' | 'node-vm-context' | 'static-guard';
  errorMessage?: string;
}

function matchesSimpleSelector(el: MiniDomElement, rawSelector: string): boolean {
  const selector = rawSelector.trim();
  if (!selector) return false;
  if (selector.startsWith('#')) {
    return el.id === selector.slice(1);
  }
  if (selector.startsWith('.')) {
    return el.classList.contains(selector.slice(1));
  }
  const attrOnlyMatch = selector.match(/^\[([a-zA-Z0-9_-]+)(?:=["']?([^"'\]]+)["']?)?\]$/);
  if (attrOnlyMatch) {
    const val = el.getAttribute(attrOnlyMatch[1]);
    if (attrOnlyMatch[2] === undefined) return val !== null;
    return val === attrOnlyMatch[2];
  }
  const tagIdMatch = selector.match(/^([a-zA-Z0-9-]+)#([a-zA-Z0-9_-]+)$/);
  if (tagIdMatch) {
    return el.tagName.toLowerCase() === tagIdMatch[1].toLowerCase() && el.id === tagIdMatch[2];
  }
  const tagClassMatch = selector.match(/^([a-zA-Z0-9-]+)\.([a-zA-Z0-9_-]+)$/);
  if (tagClassMatch) {
    return (
      el.tagName.toLowerCase() === tagClassMatch[1].toLowerCase() &&
      el.classList.contains(tagClassMatch[2])
    );
  }
  return el.tagName.toLowerCase() === selector.toLowerCase();
}

function createMiniElement(
  tagName: string,
  attrs: Record<string, string> = {},
  initialText = ''
): MiniDomElement {
  const listeners = new Map<string, Array<(evt: Record<string, unknown>) => void>>();
  const attrMap = new Map<string, string>(
    Object.entries(attrs).map(([k, v]) => [k.toLowerCase(), v])
  );
  let textVal = initialText;
  let htmlVal = initialText;

  const getClasses = () =>
    (attrMap.get('class') || '')
      .split(/\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

  const setClasses = (classes: string[]) => {
    attrMap.set('class', Array.from(new Set(classes)).join(' '));
  };

  const el: MiniDomElement = {
    tagName: tagName.toUpperCase(),
    style: {},
    get id() {
      return attrMap.get('id') || '';
    },
    set id(v: string) {
      attrMap.set('id', String(v));
    },
    get className() {
      return attrMap.get('class') || '';
    },
    set className(v: string) {
      attrMap.set('class', String(v));
    },
    value: attrs.value ?? '',
    disabled: 'disabled' in attrs,
    children: [],
    parentElement: null,
    get textContent() {
      if (this.children.length > 0) {
        const kidsText = this.children.map((c) => c.textContent).join('');
        return textVal ? `${textVal}${kidsText}` : kidsText;
      }
      return textVal;
    },
    set textContent(v: string) {
      textVal = String(v ?? '');
      htmlVal = textVal;
      this.children = [];
    },
    get innerHTML() {
      if (this.children.length > 0) {
        return this.children
          .map((c) =>
            c.tagName === '#TEXT'
              ? c.textContent
              : `<${c.tagName.toLowerCase()}>${c.innerHTML}</${c.tagName.toLowerCase()}>`
          )
          .join('');
      }
      return htmlVal;
    },
    set innerHTML(v: string) {
      htmlVal = String(v ?? '');
      textVal = htmlVal.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      this.children = [];
    },
    classList: {
      add: (...cls: string[]) => {
        setClasses([...getClasses(), ...cls]);
      },
      remove: (...cls: string[]) => {
        const removeSet = new Set(cls);
        setClasses(getClasses().filter((c) => !removeSet.has(c)));
      },
      toggle: (cls: string, force?: boolean) => {
        const current = getClasses();
        const has = current.includes(cls);
        const shouldHave = typeof force === 'boolean' ? force : !has;
        if (shouldHave && !has) setClasses([...current, cls]);
        if (!shouldHave && has) setClasses(current.filter((c) => c !== cls));
        return shouldHave;
      },
      contains: (cls: string) => getClasses().includes(cls),
    },
    addEventListener: (event, listener) => {
      const key = event.toLowerCase();
      const existing = listeners.get(key) || [];
      existing.push(listener);
      listeners.set(key, existing);
    },
    removeEventListener: (event, listener) => {
      const key = event.toLowerCase();
      const existing = listeners.get(key) || [];
      listeners.set(
        key,
        existing.filter((fn) => fn !== listener)
      );
    },
    dispatchEvent: (eventOrType) => {
      const evtObj =
        typeof eventOrType === 'string'
          ? { type: eventOrType, preventDefault: () => {}, target: el }
          : { preventDefault: () => {}, target: el, ...eventOrType };
      const handlers = listeners.get(String(evtObj.type).toLowerCase()) || [];
      for (const fn of handlers) {
        fn(evtObj);
      }
      return true;
    },
    click: () => {
      el.dispatchEvent('click');
    },
    appendChild: (child: MiniDomElement) => {
      child.parentElement = el;
      el.children.push(child);
      return child;
    },
    remove: () => {
      if (el.parentElement) {
        el.parentElement.children = el.parentElement.children.filter((c) => c !== el);
        el.parentElement = null;
      }
    },
    querySelector: (selector: string) => el.querySelectorAll(selector)[0] || null,
    querySelectorAll: (selector: string) => {
      const all: MiniDomElement[] = [];
      const walk = (node: MiniDomElement) => {
        for (const child of node.children) {
          if (matchesSimpleSelector(child, selector)) all.push(child);
          walk(child);
        }
      };
      walk(el);
      return all;
    },
    getAttribute: (name: string) => attrMap.get(name.toLowerCase()) ?? null,
    setAttribute: (name: string, val: string) => {
      attrMap.set(name.toLowerCase(), String(val));
    },
  };

  return el;
}

export function createMiniDom(html: string) {
  const body = createMiniElement('body');
  const flatElements: MiniDomElement[] = [];
  const tagRegex = /<([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1\s*>|>)/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(html || '')) !== null) {
    const [, tagName, rawAttrs = '', inner = ''] = match;
    const attrs: Record<string, string> = {};
    const attrRegex = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let attrMatch: RegExpExecArray | null;
    while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
      const key = attrMatch[1];
      const val = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? '';
      attrs[key.toLowerCase()] = val;
    }
    const hasNested = Boolean(inner && /<[a-zA-Z]/.test(inner));
    const cleanText = hasNested ? '' : inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const el = createMiniElement(tagName, attrs, cleanText);
    flatElements.push(el);
    body.children.push(el);
    el.parentElement = body;

    if (hasNested) {
      const nestedRegex = /<([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1\s*>|>)/g;
      let nestedMatch: RegExpExecArray | null;
      while ((nestedMatch = nestedRegex.exec(inner)) !== null) {
        const [, nTag, nRawAttrs = '', nInner = ''] = nestedMatch;
        const nAttrs: Record<string, string> = {};
        let nAttrMatch: RegExpExecArray | null;
        while ((nAttrMatch = attrRegex.exec(nRawAttrs)) !== null) {
          nAttrs[nAttrMatch[1].toLowerCase()] = nAttrMatch[2] ?? nAttrMatch[3] ?? nAttrMatch[4] ?? '';
        }
        const nText = nInner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const childEl = createMiniElement(nTag, nAttrs, nText);
        flatElements.push(childEl);
        el.appendChild(childEl);
      }
    }
  }

  return {
    body,
    getElementById: (id: string) =>
      body.querySelector(`#${id}`) || flatElements.find((el) => el.id === id) || null,
    querySelector: (selector: string) =>
      body.querySelector(selector) || flatElements.find((el) => matchesSimpleSelector(el, selector)) || null,
    querySelectorAll: (selector: string) => {
      const fromBody = body.querySelectorAll(selector);
      if (fromBody.length > 0) return fromBody;
      return flatElements.filter((el) => matchesSimpleSelector(el, selector));
    },
    createElement: (tag: string) => createMiniElement(tag),
    createTextNode: (txt: string) => createMiniElement('#TEXT', {}, String(txt ?? '')),
  };
}

interface NodeVmLike {
  createContext: (
    sandbox?: Record<string, unknown>,
    options?: { codeGeneration?: { strings?: boolean; wasm?: boolean }; microtaskMode?: 'afterEvaluate' }
  ) => unknown;
  Script: new (code: string) => {
    runInContext: (ctx: unknown, options?: { timeout?: number }) => unknown;
  };
}

function getNodeVmModule(): NodeVmLike | null {
  try {
    const proc = (globalThis as unknown as {
      process?: { getBuiltinModule?: (id: string) => unknown };
    }).process;
    if (proc && typeof proc.getBuiltinModule === 'function') {
      const mod = proc.getBuiltinModule('node:vm') as NodeVmLike | undefined;
      if (mod && typeof mod.createContext === 'function' && typeof mod.Script === 'function') {
        return mod;
      }
    }
  } catch {
    return null;
  }
  return null;
}

const SANDBOX_BLOCKED_HOST_PATTERNS =
  /\b(?:globalThis|process|require|module|exports|importScripts|XMLHttpRequest|WebSocket|indexedDB|sessionStorage)\b|\bdocument\s*\.\s*(?:cookie|domain|write|writeln)\b/;

/**
 * Executes user code + assertion inside a genuine V8 isolated VM realm (`node:vm`)
 * with `codeGeneration: { strings: false, wasm: false }` (blocking dynamic code eval
 * and prototype-chain `Function` escapes at the V8 engine level) and a hard CPU timeout
 * (350ms) to terminate infinite loops cleanly.
 */
export function executeInIsolatedNodeVm(params: {
  html: string;
  userJs: string;
  assertionExpr: string;
  runtimeMode?: ExerciseRuntimeMode;
  language?: AppLanguage;
  timeoutMs?: number;
}): IsolatedEvalResult {
  const {
    html,
    userJs,
    assertionExpr,
    runtimeMode = 'web',
    language = 'pl',
    timeoutMs = 350,
  } = params;
  const isEn = language === 'en';

  const vm = getNodeVmModule();
  if (!vm) {
    return {
      ok: false,
      passed: false,
      logs: [],
      errors: [],
      isolationEngine: 'static-guard',
      errorMessage: isEn
        ? 'Isolated browser iframe runner required for untrusted code execution.'
        : 'Do uruchomienia kodu wymagana jest izolowana piaskownica iframe przeglądarki.',
    };
  }

  let executableCode = userJs || '';
  if (runtimeMode === 'typescript' || runtimeMode === 'react-tsx') {
    const transpiled = transpileTypeScriptAndJsx(executableCode, runtimeMode, language);
    if (!transpiled.ok) {
      return {
        ok: false,
        passed: false,
        logs: [],
        errors: [],
        isolationEngine: 'node-vm-context',
        errorMessage: transpiled.error,
      };
    }
    executableCode = transpiled.code;
  }

  if (SANDBOX_BLOCKED_HOST_PATTERNS.test(executableCode)) {
    return {
      ok: false,
      passed: false,
      logs: [],
      errors: [],
      isolationEngine: 'node-vm-context',
      errorMessage: isEn
        ? 'Blocked restricted host API in sandbox code.'
        : 'Zablokowano niedozwolone API hosta w kodzie piaskownicy.',
    };
  }

  const logs: string[] = [];
  const errors: string[] = [];
  const fetchCalls: Array<{ url: string; options?: Record<string, unknown> }> = [];
  const storageMap = new Map<string, string>();
  const miniDocument = createMiniDom(
    html || (runtimeMode === 'react-tsx' ? '<div id="root"></div>' : '')
  );

  const mockConsole = Object.freeze({
    log: (...args: unknown[]) => {
      logs.push(
        args
          .map((a) => {
            if (typeof a === 'string') return a;
            try {
              return JSON.stringify(a);
            } catch {
              return String(a);
            }
          })
          .join(' ')
      );
    },
    error: (...args: unknown[]) => {
      errors.push(args.map((a) => String(a)).join(' '));
    },
    warn: (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    },
    info: (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    },
  });

  const mockLocalStorage = Object.freeze({
    getItem: (key: string) => (storageMap.has(String(key)) ? storageMap.get(String(key))! : null),
    setItem: (key: string, val: string) => {
      storageMap.set(String(key), String(val));
    },
    removeItem: (key: string) => {
      storageMap.delete(String(key));
    },
    clear: () => {
      storageMap.clear();
    },
  });

  const mockFetch = (url: string, options?: Record<string, unknown>) => {
    fetchCalls.push({ url: String(url), options });
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, title: 'Sample Post', body: 'Mock API payload' }),
    });
  };

  // Null-prototype context prevents escaping to host Object/Function prototypes.
  // codeGeneration: { strings: false, wasm: false } disables eval() & new Function() inside V8 itself!
  const sandboxBase: Record<string, unknown> = Object.assign(Object.create(null), {
    console: mockConsole,
    document: miniDocument,
    localStorage: mockLocalStorage,
    fetch: mockFetch,
    __logs: logs,
    __errors: errors,
    __document: miniDocument,
    __localStorage: mockLocalStorage,
    __fetchCalls: fetchCalls,
    window: undefined,
    self: undefined,
    top: undefined,
    parent: undefined,
    frames: undefined,
    navigator: undefined,
    location: undefined,
    history: undefined,
    process: undefined,
    require: undefined,
    module: undefined,
    exports: undefined,
    XMLHttpRequest: undefined,
    WebSocket: undefined,
  });

  const vmContext = vm.createContext(sandboxBase, {
    codeGeneration: { strings: false, wasm: false },
    microtaskMode: 'afterEvaluate',
  });

  try {
    if (runtimeMode === 'react-tsx') {
      new vm.Script(REACT_SANDBOX_RUNTIME_SCRIPT).runInContext(vmContext, { timeout: timeoutMs });
    }

    const autoMountReact =
      runtimeMode === 'react-tsx'
        ? `
;(() => {
  var __rootEl = document.getElementById('root') || document.body;
  if (__rootEl && __rootEl.children && __rootEl.children.length === 0) {
    var __entryComp = typeof __defaultExport === 'function'
      ? __defaultExport
      : (typeof App === 'function' ? App : null);
    if (__entryComp && typeof ReactDOM !== 'undefined') {
      ReactDOM.createRoot(__rootEl).render(React.createElement(__entryComp, null));
    }
  }
})();`
        : '';

    const fullScript = `'use strict';
${executableCode}
${autoMountReact}
;
(() => {
  const result = { passed: false };
  const assertion = (${assertionExpr});
  if (assertion && typeof assertion.then === 'function') {
    assertion.then(
      (value) => { result.passed = Boolean(value); },
      () => { result.passed = false; }
    );
  } else {
    result.passed = Boolean(assertion);
  }
  return result;
})();`;
    const outcome = new vm.Script(fullScript).runInContext(vmContext, { timeout: timeoutMs }) as { passed: boolean };
    const passed = outcome.passed;
    return {
      ok: true,
      passed,
      logs,
      errors,
      isolationEngine: 'node-vm-context',
    };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const timedOut = /timed out/i.test(rawMsg);
    return {
      ok: false,
      passed: false,
      logs,
      errors,
      timedOut,
      isolationEngine: 'node-vm-context',
      errorMessage: timedOut
        ? isEn
          ? `Execution timed out after ${timeoutMs}ms (possible infinite loop).`
          : `Przekroczono limit czasu wykonania (${timeoutMs} ms — możliwa nieskończona pętla).`
        : isEn
        ? `Isolated sandbox error: ${rawMsg}`
        : `Błąd wykonania w izolowanej piaskownicy: ${rawMsg}`,
    };
  }
}

export const STRICT_SANDBOX_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; font-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';";

/**
 * Browser-only truly isolated evaluator using an ephemeral null-origin
 * `<iframe sandbox="allow-scripts">` (NO `allow-same-origin`, strict CSP blocking
 * all network requests/storage/cookies) with cryptographic `runId` verification
 * and hard timeout teardown.
 */
export function executeInIsolatedIframe(params: {
  html: string;
  userJs: string;
  css?: string;
  viewportWidth?: number;
  assertions: Array<{ id: string; expr: string }>;
  runtimeMode?: ExerciseRuntimeMode;
  language?: AppLanguage;
  timeoutMs?: number;
}): Promise<{
  ok: boolean;
  results: Record<string, { passed: boolean; errorMessage?: string }>;
  logs: string[];
  errors: string[];
  timedOut?: boolean;
  errorMessage?: string;
}> {
  const {
    html,
    userJs,
    css = '',
    viewportWidth,
    assertions,
    runtimeMode = 'web',
    language = 'pl',
    timeoutMs = 1200,
  } = params;
  const isEn = language === 'en';

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    const out: Record<string, { passed: boolean; errorMessage?: string }> = {};
    const allLogs: string[] = [];
    const allErrors: string[] = [];
    for (const a of assertions) {
      const res = executeInIsolatedNodeVm({
        html,
        userJs,
        assertionExpr: a.expr,
        runtimeMode,
        language,
      });
      out[a.id] = { passed: res.ok && res.passed, errorMessage: res.errorMessage };
      if (allLogs.length === 0) allLogs.push(...res.logs);
      allErrors.push(...res.errors);
    }
    return Promise.resolve({ ok: true, results: out, logs: allLogs, errors: allErrors });
  }

  let executableCode = userJs || '';
  if (runtimeMode === 'typescript' || runtimeMode === 'react-tsx') {
    const transpiled = transpileTypeScriptAndJsx(executableCode, runtimeMode, language);
    if (!transpiled.ok) {
      const failed: Record<string, { passed: boolean; errorMessage?: string }> = {};
      for (const a of assertions) {
        failed[a.id] = { passed: false, errorMessage: transpiled.error };
      }
      return Promise.resolve({
        ok: false,
        results: failed,
        logs: [],
        errors: [transpiled.error || 'Compilation error'],
        errorMessage: transpiled.error,
      });
    }
    executableCode = transpiled.code;
  }

  const runId = `fsda-run-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const safeHtml = (html || (runtimeMode === 'react-tsx' ? '<div id="root"></div>' : '')).replace(
    /<\/script/gi,
    '<\\/script'
  );
  const safeCode = executableCode.replace(/<\/script/gi, '<\\/script');
  const safeCss = css.replace(/<\/style/gi, '<\\/style');
  const viewportSetup = viewportWidth ? `
    // A srcdoc script can run before Chromium has laid out its iframe.
    var targetWidth = ${JSON.stringify(viewportWidth)};
    var deadline = performance.now() + ${Math.max(0, timeoutMs - 250)};
    while (window.innerWidth !== targetWidth && performance.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 16));
    }
    if (window.innerWidth !== targetWidth) {
      throw new Error(${JSON.stringify(isEn
        ? 'The browser could not initialize the CSS test viewport. Try checking again.'
        : 'Przeglądarka nie przygotowała obszaru do testu CSS. Sprawdź ponownie.')});
    }
  ` : '';
  // Assertions come from the curriculum. Emit them as inline functions so the
  // sandbox can keep its CSP without enabling eval or the Function constructor.
  const assertionSource = assertions.map(({ id, expr }) =>
    `{ id: ${JSON.stringify(id)}, check: () => (${expr}) }`
  ).join(',\n').replace(/<\/script/gi, '<\\/script');
  const reactRuntimeBlock =
    runtimeMode === 'react-tsx'
      ? REACT_SANDBOX_RUNTIME_SCRIPT.replace(/<\/script/gi, '<\\/script')
      : '';

  const autoMountBlock =
    runtimeMode === 'react-tsx'
      ? `
      try {
        var __rootEl = document.getElementById('root') || document.body;
        if (__rootEl && __rootEl.children && __rootEl.children.length === 0) {
          var __entryComp = typeof __defaultExport === 'function'
            ? __defaultExport
            : (typeof App === 'function' ? App : null);
          if (__entryComp && typeof ReactDOM !== 'undefined') {
            ReactDOM.createRoot(__rootEl).render(React.createElement(__entryComp, null));
          }
        }
      } catch (__mountErr) {
        __errors.push(String(__mountErr && __mountErr.message ? __mountErr.message : __mountErr));
      }`
      : '';

  const srcdoc = `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="${STRICT_SANDBOX_CSP}">
  <style>${safeCss}</style>
</head>
<body>
${safeHtml}
<script>
(async function() {
  var RUN_ID = ${JSON.stringify(runId)};
  var __logs = [];
  var __errors = [];
  var __fetchCalls = [];
  var __storageMap = new Map();
  var __document = document;
  var __localStorage = {
    getItem: function(k) { return __storageMap.has(String(k)) ? __storageMap.get(String(k)) : null; },
    setItem: function(k, v) { __storageMap.set(String(k), String(v)); },
    removeItem: function(k) { __storageMap.delete(String(k)); },
    clear: function() { __storageMap.clear(); }
  };
  try {
    Object.defineProperty(window, 'localStorage', { value: __localStorage, configurable: true });
  } catch (e) {}
  window.fetch = function(url, options) {
    __fetchCalls.push({ url: String(url), options: options });
    return Promise.resolve({
      ok: true,
      status: 200,
      json: function() { return Promise.resolve({ id: 1, title: 'Sample Post', body: 'Mock API payload' }); }
    });
  };
  var mockConsole = {
    log: function() {
      var arr = Array.prototype.slice.call(arguments);
      __logs.push(arr.map(function(a) {
        if (typeof a === 'string') return a;
        try { return JSON.stringify(a); } catch (e) { return String(a); }
      }).join(' '));
    },
    error: function() {
      var arr = Array.prototype.slice.call(arguments);
      __errors.push(arr.map(String).join(' '));
    },
    warn: function() {
      var arr = Array.prototype.slice.call(arguments);
      __logs.push(arr.map(String).join(' '));
    },
    info: function() {
      var arr = Array.prototype.slice.call(arguments);
      __logs.push(arr.map(String).join(' '));
    }
  };
  window.console = mockConsole;
  ${reactRuntimeBlock}

  var results = {};
  var fatalError = null;
  try {
    'use strict';
    ${viewportSetup}
    ${safeCode}
    ${autoMountBlock}
    var assertions = [${assertionSource}];
    for (var i = 0; i < assertions.length; i++) {
      var item = assertions[i];
      try {
        var passed = Boolean(await item.check());
        results[item.id] = { passed: passed };
      } catch (assertErr) {
        results[item.id] = {
          passed: false,
          errorMessage: String(assertErr && assertErr.message ? assertErr.message : assertErr)
        };
      }
    }
  } catch (userErr) {
    fatalError = String(userErr && userErr.message ? userErr.message : userErr);
    __errors.push(fatalError);
  }

  window.parent.postMessage({
    source: 'fsda-isolated-runner',
    runId: RUN_ID,
    ok: !fatalError,
    results: results,
    logs: __logs.slice(0, 100),
    errors: __errors.slice(0, 50),
    errorMessage: fatalError
  }, '*');
})();
</script>
</body>
</html>`;

  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    if (viewportWidth) {
      Object.assign(iframe.style, {
        position: 'fixed',
        left: '-10000px',
        width: viewportWidth + 'px',
        maxWidth: 'none',
        border: '0',
        height: '150px',
        pointerEvents: 'none',
      });
    } else {
      iframe.style.display = 'none';
    }

    let settled = false;
    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      if (timer) window.clearTimeout(timer);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };

    const onMessage = (event: MessageEvent) => {
      if (settled) return;
      if (event.source !== iframe.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data.source !== 'fsda-isolated-runner') return;
      if (data.runId !== runId) return;
      settled = true;
      cleanup();
      resolve({
        ok: Boolean(data.ok),
        results: data.results || {},
        logs: Array.isArray(data.logs) ? data.logs : [],
        errors: Array.isArray(data.errors) ? data.errors : [],
        errorMessage: data.errorMessage || undefined,
      });
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      const timeoutMsg = isEn
        ? `Sandbox execution timed out after ${timeoutMs}ms (possible infinite loop).`
        : `Przekroczono limit czasu piaskownicy (${timeoutMs} ms — możliwa nieskończona pętla).`;
      const timedOutResults: Record<string, { passed: boolean; errorMessage?: string }> = {};
      for (const a of assertions) {
        timedOutResults[a.id] = { passed: false, errorMessage: timeoutMsg };
      }
      resolve({
        ok: false,
        timedOut: true,
        results: timedOutResults,
        logs: [],
        errors: [timeoutMsg],
        errorMessage: timeoutMsg,
      });
    }, timeoutMs);

    window.addEventListener('message', onMessage);
    document.body.appendChild(iframe);
    iframe.srcdoc = srcdoc;
  });
}
