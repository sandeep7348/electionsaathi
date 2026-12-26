import { createApp } from '../src/app.js';
import { similarGuides } from '../src/modules/assistant/search.js';
import { GUIDES } from '../src/modules/guides/guides.catalog.js';
import { GuideApproval } from '../src/modules/guides/guides.models.js';
import request from 'supertest';
import { clear, env, start, stop } from './helpers.js';
beforeAll(start); beforeEach(async () => { await clear(); await GuideApproval.deleteMany({}); }); afterAll(stop);
const g = GUIDES.find(x => x.id === 'replacement');
const setup = async ({ approve = true, limits } = {}) => {
  const a = request.agent(createApp(env, { limits })); a.set('X-Requested-With', 'ElectionSaathi');
  if (approve) await GuideApproval.create({ guideId: g.id, version: g.version, approvedBy: '000000000000000000000001' });
  return question => a.post('/api/assistant').send({ question });
};

test('suggests only approved guides with similar words, with their source', async () => {
  const ask = await setup(), { body } = await ask('I lost my card').expect(200);
  expect(body.suggestions).toHaveLength(1); expect(body.suggestions[0]).toMatchObject({ id: g.id, form: '8', title: g.title, summary: g.summary, source: { url: g.source.url } }); expect(body.suggestions[0].checkedAt).toBeTruthy();
  expect((await ask('How do I register?').expect(200)).body).toEqual({ suggestions: [] }); expect((await ask('खो').expect(200)).body.suggestions).toHaveLength(1);
});
test('with nothing approved it says so', async () => { const ask = await setup({ approve: false }); expect((await ask('I lost my card').expect(503)).body.error.code).toBe('assistant_waiting'); });
test('searching never contacts another service', async () => { const ask = await setup(), real = globalThis.fetch; let calls = 0; globalThis.fetch = async () => { calls++; throw new Error('no'); }; try { await ask('I lost my card').expect(200); } finally { globalThis.fetch = real; } expect(calls).toBe(0); });
test('refuses bad questions and too many questions', async () => {
  const ask = await setup({ limits: { assistant: 3 } }); await ask('a').expect(400); await ask('a'.repeat(501)).expect(400); await ask('a real question').expect(200); await ask('a real question').expect(429);
});
test.each([
  ['I lost my voter ID. What should I do?', 'replacement'], ['my card is damagd', 'replacement'], ['mera voter card kho gaya', 'replacement'], ['मेरा वोटर आईडी खो गया। मुझे क्या करना चाहिए?', 'replacement'], ['card kho gaya pata nahi kya karu', 'replacement'],
  ['What documents do I need to register for the first time?', 'new-voter'], ['how to regsiter', 'new-voter'], ['पहली बार पंजीकरण के लिए कौन से दस्तावेज़ चाहिए?', 'new-voter'], ['naya voter card banwana hai', 'new-voter'],
  ['I moved to another city. Which form do I use?', 'moved'], ['ghar badal liya hai', 'moved'], ['मैं दूसरे शहर में आ गया हूँ। कौन सा फ़ॉर्म भरूँ?', 'moved'], ['my adress is wrong', 'address-error'], ['मेरा पता गलत है', 'address-error'],
  ['spelling of my name is wrong', 'name'], ['mera naam galat hai', 'name'], ['date of birht wrong', 'birth-date'], ['मेरी जन्म तिथि गलत है', 'birth-date'], ['change my foto photo', 'photo'], ['फोटो बदलनी है', 'photo'], ['new phone number', 'mobile'],
  ['father name wrong', 'relative'], ['पिता का नाम गलत है', 'relative'], ['my father died', 'deletion'], ['दादी की मृत्यु हो गई', 'deletion'], ['naam hatana hai', 'deletion'], ['I live abroad', 'overseas'], ['viklang hu', 'disability'], ['my gender is wrong', 'gender'], ['correct my details', 'correction']
])('similar words: %s', (question, id) => expect(similarGuides(question, GUIDES)[0]?.id).toBe(id));
test.each(['Who should I vote for?', 'When is the last date of the election?', 'Who will win?', 'What is the weather?', 'मुझे पता नहीं', 'चुनाव कब है?', 'मुझे जानकारी खोजनी है', '???'])('no similar words: %s', question => expect(similarGuides(question, GUIDES)).toEqual([]));
