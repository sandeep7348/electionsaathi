import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { parseEnv } from '../src/config/env.js';
import { hashPassword } from '../src/modules/auth/auth.service.js';
import { User } from '../src/modules/users/user.model.js';

export const env = parseEnv({ NODE_ENV: 'test', MONGODB_URI: process.env.TEST_MONGODB_URI, JWT_SECRET: 'test-secret-test-secret-test-secret-1' });
const loose = { general: 9999, login: 9999, loginByIp: 9999, password: 9999 };
export const agent = (limits = loose, e = env) => { const a = request.agent(createApp(e, { limits })); a.set('X-Requested-With', 'ElectionSaathi'); return a; };
export const start = () => connectDb(env.MONGODB_URI);
export const clear = () => User.deleteMany({});
export const stop = disconnectDb;
export const person = { name: 'Asha Verma', email: 'asha@example.com', password: 'a long password' };
// There is no public sign-up, so accounts are made directly, as the create-admin command does.
export const addAdmin = async ({ password, ...rest } = {}) => User.create({ name: person.name, email: person.email, role: 'admin', ...rest, passwordHash: await hashPassword(password ?? person.password) });
export const signIn = async (extra = {}, a = agent()) => { await addAdmin(extra); await a.post('/api/auth/login').send({ email: extra.email ?? person.email, password: extra.password ?? person.password }).expect(200); return a; };
