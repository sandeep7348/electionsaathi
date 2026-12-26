import { jest } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import { makeMailer } from '../src/modules/email/mailer.js';
import { EmailToken } from '../src/modules/email/tokens.js';
import { clear, env, person, signIn, start, stop } from './helpers.js';
beforeAll(start); beforeEach(async () => { await clear(); await EmailToken.deleteMany({}); }); afterAll(stop); afterEach(() => jest.restoreAllMocks());
const loose = { general: 999, login: 999, loginByIp: 999, password: 999, forgot: 999, forgotByIp: 999 };
const setup = async ({ mailer = { send: jest.fn(async () => {}) }, limits = loose, extra } = {}) => {
  const app = createApp(env, { mailer, limits }), client = () => { const a = request.agent(app); a.set('X-Requested-With', 'ElectionSaathi'); return a; }, a = client();
  await signIn(extra, a); return { a, client, mailer };
};
const until = async f => { for (let i = 0; i < 100 && !f(); i++) await new Promise(r => setTimeout(r, 20)); };
const tokenIn = mailer => mailer.send.mock.calls.at(-1)[0].text.match(/#([\w-]+)/)[1];
const forgot = async (c, mailer) => { const n = mailer.send.mock.calls.length; await c.post('/api/email/forgot').send({ email: person.email }).expect(202); await until(() => mailer.send.mock.calls.length > n); return tokenIn(mailer); };

test('a reset link changes the password once and signs out every device', async () => {
  const { a, client, mailer } = await setup(), c = client(), token = await forgot(c, mailer);
  expect(mailer.send.mock.calls[0][0].to).toBe(person.email); expect(JSON.stringify(await EmailToken.find({}))).not.toContain(token);
  await c.post('/api/email/reset').send({ token, newPassword: 'short' }).expect(400); await c.post('/api/email/reset').send({ token, newPassword: 'a brand new one' }).expect(200);
  await a.get('/api/auth/me').expect(401); await c.post('/api/auth/login').send({ email: person.email, password: person.password }).expect(401); await c.post('/api/auth/login').send({ email: person.email, password: 'a brand new one' }).expect(200);
  expect((await c.post('/api/email/reset').send({ token, newPassword: 'a third password' }).expect(400)).body.error.code).toBe('link_invalid');
});
test('an unknown email gets the same answer and no email', async () => {
  const { client, mailer } = await setup(), known = await client().post('/api/email/forgot').send({ email: person.email }), unknown = await client().post('/api/email/forgot').send({ email: 'nobody@example.com' });
  expect([unknown.status, unknown.body]).toEqual([known.status, known.body]); await until(() => mailer.send.mock.calls.length); expect(mailer.send).toHaveBeenCalledTimes(1);
});
test('expired and replaced links are refused', async () => {
  const { client, mailer } = await setup(), c = client(), old = await forgot(c, mailer), fresh = await forgot(c, mailer), use = token => c.post('/api/email/reset').send({ token, newPassword: 'a brand new one' });
  await use(old).expect(400); await EmailToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) }); await use(fresh).expect(400);
});
test('email problems are explained, and requests are limited', async () => {
  const off = await setup({ mailer: null }); expect((await off.client().post('/api/email/forgot').send({ email: person.email }).expect(503)).body.error.code).toBe('email_off'); await clear();
  const few = await setup({ limits: { ...loose, forgot: 1 } }), c = few.client(); await c.post('/api/email/forgot').send({ email: person.email }).expect(202); await c.post('/api/email/forgot').send({ email: person.email.toUpperCase() }).expect(429);
});
test('email settings: off when empty, spaces in an app password are removed', () => {
  const base = { MONGODB_URI: 'mongodb://x', JWT_SECRET: 'x'.repeat(40) }; expect(makeMailer(parseEnv({ ...base, SMTP_USER: '', SMTP_PASS: '' }))).toBeNull();
  const e = parseEnv({ ...base, SMTP_USER: 'a@example.com', SMTP_PASS: 'abcd efgh', APP_URL: 'http://site/' }); expect(e.SMTP_PASS).toBe('abcdefgh'); expect(e.APP_URL).toBe('http://site'); expect(makeMailer(e)).not.toBeNull();
});
