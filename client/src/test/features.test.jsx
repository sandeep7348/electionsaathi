import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App.jsx';
import * as api from '../api/client.js';
import { authApi, guideApi, metaApi } from '../api/client.js';

const user = { id: '1', name: 'Asha', email: 'asha@example.com', role: 'admin' };
const guide = { id: 'moved', form: '8', version: 'v1', title: { en: 'I moved', hi: 'घर बदला' }, summary: { en: 'Summary', hi: 'सार' }, source: { file: 'form-8.pdf', url: 'https://voters.eci.gov.in/x.pdf', retrieved: '2026-12-26' }, items: [{ id: 'epic', text: { en: 'EPIC number', hi: 'EPIC नंबर' } }], done: [] };
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => { vi.spyOn(authApi, 'me').mockRejectedValue({ response: { data: { error: { code: 'not_signed_in' } } } }); vi.spyOn(metaApi, 'states').mockResolvedValue([]); vi.spyOn(api.announcementApi, 'list').mockResolvedValue([]); });

test('choosing a need shows the form, its source and a checklist that saves', async () => {
  vi.spyOn(guideApi, 'list').mockResolvedValue([guide]); const save = vi.spyOn(guideApi, 'progress').mockResolvedValue(['epic']); open('/forms');
  await userEvent.click(await screen.findByLabelText('I moved')); expect(screen.getByRole('heading', { name: 'Use Form 8' })).toBeVisible(); expect(screen.getByRole('link', { name: /Form 8 \(eci/ })).toHaveAttribute('href', guide.source.url);
  await userEvent.click(screen.getByLabelText('EPIC number')); expect(await screen.findByText(/^1 \/ 1 ready/)).toBeVisible(); expect(save).toHaveBeenCalledWith('moved', ['epic']);
});
test('an approved sample is shown with its tips', async () => {
  vi.spyOn(guideApi, 'list').mockResolvedValue([{ ...guide, sample: { url: '/api/guides/samples/sample-moved', tips: [{ en: 'Tick one box.', hi: 'एक' }] } }]); open('/forms?need=moved');
  expect(await screen.findByRole('link', { name: 'See a filled sample (PDF)' })).toHaveAttribute('href', '/api/guides/samples/sample-moved'); expect(screen.getByText('Tick one box.')).toBeVisible(); expect(screen.getByText(/cannot guarantee/)).toBeVisible();
});
test('needs are listed under headings', async () => {
  vi.spyOn(guideApi, 'list').mockResolvedValue([{ ...guide, group: 'update' }, { ...guide, id: 'x', group: 'register', title: { en: 'New voter', hi: 'नया' } }]); open('/forms'); const group = await screen.findByRole('group', { name: 'Register to vote' });
  expect(group).toContainElement(screen.getByLabelText('New voter')); expect(group).not.toContainElement(screen.getByLabelText('I moved')); expect(screen.queryByText('Voter ID card')).toBeNull();
});
test('with nothing approved, the page says so', async () => { vi.spyOn(guideApi, 'list').mockResolvedValue([]); open('/forms'); expect(await screen.findByText(/waiting for an administrator/)).toBeVisible(); });
test('ticks are kept on this device, without items that no longer exist', async () => {
  localStorage.setItem('electionsaathi-ticks', '{"moved":["old-item"]}'); vi.spyOn(api.http, 'get').mockImplementation(async url => { if (url === '/guides') return { data: { guides: [guide] } }; throw new Error('network'); }); const page = open('/forms?need=moved');
  expect(await screen.findByText(/^0 \/ 1 ready/)).toBeVisible(); await userEvent.click(screen.getByLabelText('EPIC number')); expect(await screen.findByText(/^1 \/ 1 ready/)).toBeVisible(); page.unmount(); open('/forms?need=moved'); expect(await screen.findByText(/^1 \/ 1 ready/)).toBeVisible();
});
test('says so when the browser refuses to save, and survives damaged data', async () => {
  localStorage.setItem('electionsaathi-ticks', '{broken'); vi.spyOn(api.http, 'get').mockImplementation(async url => { if (url === '/guides') return { data: { guides: [guide] } }; throw new Error('network'); }); open('/forms?need=moved'); expect(await screen.findByText(/^0 \/ 1 ready/)).toBeVisible();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); }); await userEvent.click(screen.getByLabelText('EPIC number')); expect(await screen.findByText(/did not allow saving/)).toBeVisible(); expect(screen.getByText(/^0 \/ 1 ready/)).toBeVisible();
});
test('a question shows similar guides, or a way to all checklists and the official site', async () => {
  const post = vi.spyOn(api.http, 'post').mockResolvedValueOnce({ data: { suggestions: [guide] } }).mockResolvedValueOnce({ data: { suggestions: [] } }); open('/assistant');
  await userEvent.click(await screen.findByRole('button', { name: /I lost my voter ID/ })); await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
  expect(await screen.findByText(/words similar to your question/)).toBeVisible(); expect(screen.getByRole('link', { name: 'Open checklist: I moved' })).toHaveAttribute('href', '/forms?need=moved'); expect(post.mock.calls[0][1]).toEqual({ question: 'I lost my voter ID. What should I do?' });
  await userEvent.type(screen.getByLabelText('Your question'), 'Who will win?'); await userEvent.click(screen.getByRole('button', { name: 'Ask' })); expect(await screen.findByText(/No checked guide has similar words/)).toBeVisible(); expect(screen.getAllByRole('link', { name: 'See all checklists' })[0]).toHaveAttribute('href', '/forms'); expect(screen.getByText(/check the official site/)).toBeVisible();
});
test('an administrator can approve a guide', async () => {
  authApi.me.mockResolvedValue(user); vi.spyOn(guideApi, 'review').mockResolvedValue([{ ...guide, approved: false }]); const approve = vi.spyOn(guideApi, 'approve').mockResolvedValue(true); open('/review');
  await userEvent.click(await screen.findByRole('button', { name: 'Approve: I moved' })); expect(await screen.findByRole('button', { name: /^Withdraw/ })).toBeVisible(); expect(approve).toHaveBeenCalledWith('moved', 'v1');
});
