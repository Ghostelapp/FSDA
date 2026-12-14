import fs from 'node:fs';
import path from 'node:path';

export function checkPublicFiles(directory: string) {
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isSymbolicLink() || /^(?:\.env.*|credentials\.json|local\.properties|fullstack-academy-google-play-pack\.zip)$|\.(?:keystore|jks|key|p8|p12|pfx|mobileprovision)$/i.test(item.name)) {
      throw new Error('Blocked unsafe release file: ' + file);
    }
    if (item.isDirectory()) checkPublicFiles(file);
    if (item.isFile() && /\.(?:pem|json)$/i.test(item.name) &&
        /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(fs.readFileSync(file, 'utf8'))) {
      throw new Error('Blocked private key: ' + file);
    }
  }
}
