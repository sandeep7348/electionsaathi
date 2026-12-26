import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { User } from '../src/modules/users/user.model.js';
import { addAdmin, agent, clear, env, person, signIn, start, stop } from './helpers.js';
beforeAll(start); beforeEach(clear); afterAll(stop);
const login = password => agent().post('/api/auth/login').send({ email: person.email, password });

test('changing the password signs out other devices only', async () => {
  const a = await signIn(), other = agent(); await other.post('/api/auth/login').send({ email: person.email, password: person.password }).expect(200);
  await a.put('/api/users/me/password').send({ currentPassword: 'wrong', newPassword: 'another long one' }).expect(403); await a.put('/api/users/me/password').send({ currentPassword: person.password, newPassword: 'short' }).expect(400);
  await a.put('/api/users/me/password').send({ currentPassword: person.password, newPassword: 'another long one' }).expect(200);
  await a.get('/api/auth/me').expect(200); await other.get('/api/auth/me').expect(401); await login(person.password).expect(401); await login('another long one').expect(200);
});
test('private routes: visitors 401, other accounts 403, administrators 200, and removal is immediate', async () => {
  const paths = ['/api/admin/overview', '/api/admin/guides', '/api/auth/me']; for (const p of paths) await agent().get(p).expect(401); await agent().put('/api/users/me/password').send({}).expect(401);
  const a = await signIn(); for (const p of paths) await a.get(p).expect(200); await User.updateOne({}, { role: 'citizen' }); for (const p of paths) await a.get(p).expect(403);
});
describe('create-admin', () => {
  const run = (email, typed) => new Promise(done => { const p = spawn(process.execPath, [fileURLToPath(new URL('../src/scripts/create-admin.js', import.meta.url)), email], { env: { ...process.env, MONGODB_URI: env.MONGODB_URI, JWT_SECRET: env.JWT_SECRET } }); let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('close', code => done({ code, out })); p.stdin.end(typed); });
  test('creates an administrator who can sign in, without showing the password', async () => { const { code, out } = await run(person.email, 'a long password\na long password\n'); expect(out).toContain('is an administrator'); expect(out).not.toContain('a long password'); expect(code).toBe(0); await login('a long password').expect(200); });
  test('changes nothing when the password is short or typed differently', async () => { expect((await run(person.email, 'short\nshort\n')).code).toBe(1); expect((await run(person.email, 'a long password\na wrong password\n')).code).toBe(1); expect(await User.countDocuments({})).toBe(0); });
  test('keeps or replaces the password of an existing account', async () => { await addAdmin({ role: 'citizen' }); expect((await run(person.email, '\n')).code).toBe(0); await login(person.password).expect(200); await run(person.email, 'another long one\nanother long one\n'); await login(person.password).expect(401); await login('another long one').expect(200); });
});
