import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import { User } from '../src/modules/users/user.model.js';
import { addAdmin, agent, clear, env, person, start, stop } from './helpers.js';
beforeAll(start); beforeEach(clear); afterAll(stop);

describe('accounts', () => {
  test('nobody can sign up', async () => { await agent().post('/api/auth/register').send(person).expect(404); expect(await User.countDocuments({})).toBe(0); });
  test('signing in sets a safe cookie and never shows the password hash', async () => {
    await addAdmin(); const res = await agent().post('/api/auth/login').send({ email: ' Asha@Example.com ', password: person.password }).expect(200);
    expect(res.body.user).toEqual({ id: expect.any(String), name: person.name, email: person.email, role: 'admin' }); expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/); expect(res.headers['set-cookie'][0]).toMatch(/SameSite=Lax/);
  });
  test('the cookie is HTTPS-only in production', async () => { await addAdmin(); const res = await agent(undefined, { ...env, isProduction: true }).post('/api/auth/login').send({ email: person.email, password: person.password }).expect(200); expect(res.headers['set-cookie'][0]).toMatch(/Secure/); });
  test('an old account that is not an administrator cannot sign in', async () => { await addAdmin({ role: 'citizen' }); expect((await agent().post('/api/auth/login').send({ email: person.email, password: person.password }).expect(401)).body.error.code).toBe('wrong_credentials'); });
});

describe('sign in and sign out', () => {
  test('works, and signing out ends the session', async () => {
    await addAdmin(); const a = agent();
    await a.post('/api/auth/login').send({ email: person.email, password: person.password }).expect(200); await a.get('/api/auth/me').expect(200);
    await a.post('/api/auth/logout').expect(204); await a.get('/api/auth/me').expect(401);
  });
  test('gives the same answer for a wrong password and an unknown email', async () => {
    await addAdmin();
    const wrong = await agent().post('/api/auth/login').send({ email: person.email, password: 'not the password' }).expect(401);
    const unknown = await agent().post('/api/auth/login').send({ email: 'nobody@example.com', password: 'not the password' }).expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });
  test('refuses database operators in place of text', async () => { await addAdmin(); await agent().post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } }).expect(400); });
  test('limits repeated wrong passwords for one account only', async () => {
    await addAdmin(); await addAdmin({ email: 'ravi@example.com' });
    const a = agent({ login: 3 }), bad = { email: person.email, password: 'wrong password' };
    for (let i = 0; i < 3; i++) await a.post('/api/auth/login').send(bad).expect(401);
    expect((await a.post('/api/auth/login').send(bad).expect(429)).body.error.code).toBe('too_many_requests');
    await a.post('/api/auth/login').send({ email: 'ravi@example.com', password: person.password }).expect(200);
  });
});

describe('sessions', () => {
  const withToken = t => agent().get('/api/auth/me').set('Cookie', `es_session=${t}`);
  test('refuses forged, unsigned and expired tokens', async () => {
    await addAdmin(); const id = (await User.findOne({})).id, o = { subject: id, issuer: 'electionsaathi' };
    await withToken(jwt.sign({ v: 0 }, 'x'.repeat(40), o)).expect(401);
    await withToken(jwt.sign({ v: 0 }, '', { ...o, algorithm: 'none' })).expect(401);
    await withToken(jwt.sign({ v: 0 }, env.JWT_SECRET, { ...o, expiresIn: -5 })).expect(401);
    await withToken(jwt.sign({ v: 0 }, env.JWT_SECRET, o)).expect(200);
  });
  test('refuses changes that lack the app header', async () => {
    const res = await request(createApp(env)).post('/api/auth/login').send(person).expect(403); expect(res.body.error.code).toBe('bad_origin');
  });
});

describe('basics', () => {
  test('health, states and unknown addresses', async () => {
    const a = agent(); expect((await a.get('/api/health').expect(200)).body.database).toBe('connected');
    const { states } = (await a.get('/api/states').expect(200)).body; expect(states).toHaveLength(36); expect(states.find(s => s.code === 'RJ').name).toBe('Rajasthan');
    expect((await a.get('/api/nothing').expect(404)).body.error.code).toBe('not_found');
    await a.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad').expect(400);
  });
  test('settings must be complete', () => { expect(() => parseEnv({ MONGODB_URI: 'mongodb://x/y', JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/); expect(() => parseEnv({ JWT_SECRET: 'x'.repeat(40) })).toThrow(/MONGODB_URI/); });
});
