// Creates server/.env with a fresh secret. Never overwrites an existing file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const path = f => new URL('../server/' + f, import.meta.url);
if (existsSync(path('.env'))) console.log('server/.env already exists. Nothing changed.');
else {
  writeFileSync(path('.env'), readFileSync(path('.env.example'), 'utf8').replace('JWT_SECRET=', 'JWT_SECRET=' + randomBytes(48).toString('hex')), { mode: 0o600 });
  console.log('Created server/.env with a new secret. Keep this file private.');
}
