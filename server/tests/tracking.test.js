import { Announcement, isOfficial } from '../src/modules/announcements/announcements.js';
import { agent, clear, signIn, start, stop } from './helpers.js';
beforeAll(start); beforeEach(async () => { await clear(); await Announcement.deleteMany({}); }); afterAll(stop);
const news = { title: { en: 'Notice', hi: 'सूचना' }, body: { en: 'Text', hi: 'लेख' }, url: 'https://www.eci.gov.in/x', publishedOn: '2026-12-20' };

test('anyone sees national news and news for the state they chose', async () => {
  const boss = await signIn(), titles = async (a, query = '') => (await a.get('/api/announcements' + query).expect(200)).body.announcements.map(x => x.title.en).sort();
  for (const [en, state] of [['all', null], ['raj', 'RJ'], ['goa', 'GA']]) await boss.post('/api/announcements').send({ ...news, title: { en, hi: en }, state }).expect(201);
  expect(await titles(agent())).toEqual(['all']); expect(await titles(agent(), '?state=RJ')).toEqual(['all', 'raj']); for (const q of ['?state=XX', '?state[$ne]=x', '?state=RJ&state=GA']) expect(await titles(agent(), q)).toEqual(['all']); expect(await titles(boss)).toEqual(['all', 'goa', 'raj']);
});
test('only administrators can post or delete news, and it needs both languages', async () => {
  const a = agent(), boss = await signIn(); await a.post('/api/announcements').send(news).expect(401);
  const { id } = (await boss.post('/api/announcements').send(news).expect(201)).body.announcement; await a.delete(`/api/announcements/${id}`).expect(401);
  expect((await boss.post('/api/announcements').send({ ...news, title: { en: 'x', hi: '' }, url: 'https://example.com' }).expect(400)).body.error.fields).toEqual({ 'title.hi': 'required', url: 'url_official' });
  await boss.delete(`/api/announcements/${id}`).expect(204); await boss.delete(`/api/announcements/${id}`).expect(404);
});
test('only secure government addresses count as official', () => {
  for (const u of ['https://www.eci.gov.in/a', 'https://ceorajasthan.nic.in']) expect(isOfficial(u)).toBe(true);
  for (const u of ['http://eci.gov.in', 'https://eci.gov.in.evil.com', 'https://evilgov.in', 'https://eci.gov.in@evil.com', 'javascript:alert(1)', '']) expect(isOfficial(u)).toBe(false);
});
test('the server no longer keeps personal records', async () => { for (const p of ['applications', 'reminders']) await agent().get(`/api/${p}`).expect(404); });
