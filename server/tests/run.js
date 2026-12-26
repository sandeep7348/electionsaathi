// Finds Jest wherever npm installed it, so this works on every computer.
import { run } from 'jest';
await run(['--runInBand', ...process.argv.slice(2)]);
