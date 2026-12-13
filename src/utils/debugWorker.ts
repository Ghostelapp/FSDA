import variant from '@jitl/quickjs-wasmfile-release-sync';
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core';
import { checkBug } from './debugChecks';
self.onmessage = async ({ data }) => {
  try {
    self.postMessage(checkBug(data.bug, data.code, await newQuickJSWASMModuleFromVariant(variant)));
  } catch {
    self.postMessage(null);
  }
};
