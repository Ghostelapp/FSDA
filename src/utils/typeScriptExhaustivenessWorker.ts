import es5 from 'typescript-exercise/lib/lib.es5.d.ts?raw';
import decorators from 'typescript-exercise/lib/lib.decorators.d.ts?raw';
import legacyDecorators from 'typescript-exercise/lib/lib.decorators.legacy.d.ts?raw';
import { checkStateExhaustiveness } from './typeScriptExhaustiveness';

self.onmessage = ({ data }: MessageEvent<string>) => {
  try {
    self.postMessage(checkStateExhaustiveness(data, {
      'lib.es5.d.ts': es5,
      'lib.decorators.d.ts': decorators,
      'lib.decorators.legacy.d.ts': legacyDecorators,
    }));
  } catch {
    self.postMessage('unavailable');
  }
};
