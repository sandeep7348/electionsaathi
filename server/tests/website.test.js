import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from './helpers.js';

const dir = mkdtempSync(join(tmpdir(), 'site-')); mkdirSync(join(dir, 'assets')); writeFileSync(join(dir, 'index.html'), '<p>home</p>'); writeFileSync(join(dir, 'sw.js'), '1'); writeFileSync(join(dir, 'assets', 'a.js'), '1'); afterAll(() => rmSync(dir, { recursive: true }));
const app = createApp(env, { websiteDir: dir });
test('one server delivers the website and the API', async () => {
  for (const p of ['/', '/forms?need=moved']) { const r = await request(app).get(p).set('Accept', 'text/html').expect(200); expect(r.text).toContain('home'); expect(r.headers['cache-control']).toBe('no-cache'); }
  expect((await request(app).get('/assets/a.js').expect(200)).headers['cache-control']).toContain('immutable'); expect((await request(app).get('/sw.js').expect(200)).headers['cache-control']).toBe('no-cache');
  await request(app).get('/assets/missing.js').expect(404); expect((await request(app).get('/api/nothing').set('Accept', 'text/html').expect(404)).body.error.code).toBe('not_found'); await request(createApp(env)).get('/').expect(404);
});
