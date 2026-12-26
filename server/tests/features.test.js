import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { GUIDES } from '../src/modules/guides/guides.catalog.js';
import { SAMPLES } from '../src/modules/guides/samples.catalog.js';
import { GuideApproval } from '../src/modules/guides/guides.models.js';
import { User } from '../src/modules/users/user.model.js';
import { agent, clear, signIn, start, stop } from './helpers.js';
beforeAll(start); beforeEach(async () => { await clear(); await GuideApproval.deleteMany({}); }); afterAll(stop);
const approve = (a, g) => a.put(`/api/admin/guides/${g.id}/approval`).send({ version: g.version });

test.each(GUIDES)('guide $id cites the stored official document and has both languages', g => {
  expect(createHash('sha256').update(readFileSync(new URL(`../official-documents/${g.source.file}`, import.meta.url))).digest('hex')).toBe(g.source.sha256);
  for (const x of [g.title, g.summary, ...g.items.flatMap(i => [i.text, ...(i.options ?? [])])]) { expect(x.en).toBeTruthy(); expect(x.hi).toBeTruthy(); }
  expect(new Set(g.items.map(i => i.id)).size).toBe(g.items.length);
});
test('a guide is hidden until an administrator approves it, and hidden again when withdrawn', async () => {
  const a = agent(), boss = await signIn(), g = GUIDES[0];
  expect((await a.get('/api/guides').expect(200)).body.guides).toEqual([]); 
  await approve(a, g).expect(401); await approve(boss, { ...g, version: 'old' }).expect(409); await approve(boss, g).expect(200);
  expect((await a.get('/api/guides')).body.guides.map(x => x.id)).toEqual([g.id]);
  await boss.delete(`/api/admin/guides/${g.id}/approval`).expect(200); expect((await a.get('/api/guides')).body.guides).toEqual([]);
});
test('the review list puts waiting guides first', async () => {
  const boss = await signIn(); await approve(boss, GUIDES[0]); const { guides } = (await boss.get('/api/admin/guides').expect(200)).body; expect(guides).toHaveLength(GUIDES.length + SAMPLES.length); expect(guides.at(-1)).toMatchObject({ id: GUIDES[0].id, approved: true });
  expect(new Set(GUIDES.map(g => g.id)).size).toBe(GUIDES.length); expect(new Set(GUIDES.map(g => g.group))).toEqual(new Set(['register', 'update', 'card', 'remove']));
});
test('a filled sample is hidden until it is approved on its own', async () => {
  const a = agent(), boss = await signIn(), s = SAMPLES[0], url = `/api/guides/samples/${s.id}`; await approve(boss, GUIDES[0]);
  expect((await a.get('/api/guides')).body.guides[0].sample).toBeNull(); await a.get(url).expect(404); expect((await boss.get(url).expect(200)).headers['content-type']).toBe('application/pdf');
  await approve(boss, s).expect(200); expect((await a.get('/api/guides')).body.guides[0].sample).toEqual({ url, tips: s.tips }); await a.get(url).expect(200); await a.get('/api/guides/samples/sample-nope').expect(404);
  expect(SAMPLES.map(x => x.guideId)).toEqual(GUIDES.map(g => g.id)); for (const t of SAMPLES.flatMap(x => x.tips)) expect(Boolean(t.en && t.hi)).toBe(true);
});
test('an approval of older text does not count', async () => {
  const a = await signIn(); await GuideApproval.create({ guideId: GUIDES[0].id, version: 'older', approvedBy: (await User.findOne({})).id });
  expect((await a.get('/api/guides')).body.guides).toEqual([]);
});
test('only listed documents are served', async () => {
  const a = agent(); expect((await a.get('/api/guides/documents/form-6.pdf').expect(200)).headers['content-type']).toBe('application/pdf');
  for (const f of ['other.pdf', '..%2F.env']) await a.get(`/api/guides/documents/${f}`).expect(404);
});
test('visitors cannot review or approve', async () => { await agent().get('/api/admin/guides').expect(401); await approve(agent(), GUIDES[0]).expect(401); });
