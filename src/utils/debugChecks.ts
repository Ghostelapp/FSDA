import type { Bug } from '../data/debugLab';
import type { QuickJSWASMModule } from 'quickjs-emscripten-core';
export interface Result {
  input: string;
  expected: string;
  actual: string;
  ok: boolean;
  mutated?: boolean;
  error?: boolean;
}
export function checkBug(b: Bug, code: string, engine?: QuickJSWASMModule): Result[] {
  if (!code.trim() || code.length > 4000) return [];
  if (b.slot)
    return [
      {
        input: b.slot.replace('§', '…'),
        expected: b.answer!,
        actual: code,
        ok: (b.topic === 'SQL' ? code.trim().toUpperCase() : code.trim()) === b.answer,
      },
    ];
  if (!engine) throw Error('Missing interpreter');
  return b.cases.map(([args, expected]) => {
    const input = JSON.stringify(args);
    const row = { input: input.slice(1, -1), expected: JSON.stringify(expected) };
    const vm = engine.newContext();
    try {
      vm.runtime.setMemoryLimit(8388608);
      vm.runtime.setMaxStackSize(262144);
      const deadline = Date.now() + 100;
      vm.runtime.setInterruptHandler(() => Date.now() > deadline);
      const result = vm.evalCode(
        '"use strict"; const stringifyOutput=JSON.stringify;\n' +
          code +
          '\n;(()=>{const args=' +
          input +
          ';const actual=fix(...args);return stringifyOutput(args)+"\\n"+stringifyOutput(actual)})()',
      );
      if (result.error) {
        result.error.dispose();
        return { ...row, actual: 'Error', ok: false, error: true };
      }
      const output = vm.getString(result.value);
      result.value.dispose();
      const [after, actual = ''] = output.split('\n');
      return {
        ...row,
        actual: actual.slice(0, 160),
        ok: after === input && actual === row.expected,
        mutated: after !== input,
      };
    } finally {
      vm.dispose();
    }
  });
}
