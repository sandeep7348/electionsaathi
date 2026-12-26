// Creates an administrator, or gives an existing one a new password. Usage: npm run create-admin -- person@example.com
import { createInterface } from 'node:readline';
import { connectDb, disconnectDb } from '../config/db.js';
import { loadEnv } from '../config/env.js';
import { email as emailSchema, newPassword } from '../modules/auth/auth.schemas.js';
import { hashPassword } from '../modules/auth/auth.service.js';
import { User } from '../modules/users/user.model.js';

const stop = message => { console.error(message); process.exit(1); };
const { data: email } = emailSchema.safeParse(process.argv[2]); if (!email) stop('Usage: npm run create-admin -- person@example.com');
// What is typed is not shown on the screen.
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY }), lines = rl[Symbol.asyncIterator](); rl._writeToOutput = () => {};
const ask = async text => { process.stdout.write(text); const { value } = await lines.next(); process.stdout.write('\n'); return value ?? ''; };
await connectDb(loadEnv().MONGODB_URI);
const user = await User.findOne({ email });
console.log(user ? `${email} already has an account.` : `Creating an administrator account for ${email}.`);
const password = await ask(user ? 'New password, or press Enter to keep the current one: ' : 'Choose a password (at least 10 characters): ');
if (password || !user) {
  if (!newPassword.safeParse(password).success) stop('Nothing was changed. The password must have at least 10 characters, and not be very long.');
  if (await ask('Type it again: ') !== password) stop('Nothing was changed. The two passwords are different.');
}
rl.close(); const passwordHash = password && await hashPassword(password);
if (!user) await User.create({ name: 'Administrator', email, passwordHash, role: 'admin' });
else { user.role = 'admin'; if (passwordHash) { user.passwordHash = passwordHash; user.tokenVersion += 1; } await user.save(); }
console.log(`Done. ${email} is an administrator. Sign in at /sign-in on the website.`);
await disconnectDb();
