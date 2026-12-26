import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App.jsx';
import { announcementApi, authApi, guideApi, http, metaApi } from '../api/client.js';
import { chooseState } from '../saved.js';

const user = { id: '1', name: 'Asha', email: 'asha@example.com', role: 'admin' };
const guide = { id: 'moved', form: '8', version: 'v1', title: { en: 'I moved', hi: 'घर बदला' }, summary: { en: 'Summary', hi: 'सार' }, source: { file: 'form-8.pdf', url: 'https://voters.eci.gov.in/x.pdf', retrieved: '2026-12-26' }, items: [{ id: 'epic', text: { en: 'EPIC number', hi: 'EPIC नंबर' } }], done: [] };
const news = { id: 'n', title: { en: 'Notice', hi: 'सूचना' }, body: { en: 'Text', hi: 'लेख' }, url: 'https://www.eci.gov.in/x', publishedOn: '2026-12-20', state: null };
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => { vi.spyOn(authApi, 'me').mockRejectedValue({ response: { data: { error: { code: 'not_signed_in' } } } }); vi.spyOn(metaApi, 'states').mockResolvedValue([]); vi.spyOn(guideApi, 'list').mockResolvedValue([guide]); vi.spyOn(announcementApi, 'list').mockResolvedValue([news]); chooseState(null); });
afterEach(() => vi.unstubAllGlobals());

test('the home page shows news only when there is some', async () => { const page = open('/'); expect(await screen.findByRole('link', { name: 'Notice' })).toHaveAttribute('href', '/announcements'); page.unmount(); announcementApi.list.mockResolvedValue([]); open('/'); await screen.findByRole('heading', { level: 1 }); expect(screen.queryByText('Latest announcements')).toBeNull(); });
test('people read news with its official link, choose a state, and cannot post', async () => {
  metaApi.states.mockResolvedValue([{ code: 'RJ', name: 'Rajasthan' }]); announcementApi.list.mockRestore(); const get = vi.spyOn(http, 'get').mockImplementation(async url => { if (url === '/announcements') return { data: { announcements: [news] } }; throw new Error('network'); });
  const page = open('/announcements'); expect(await screen.findByRole('link', { name: /www.eci.gov.in/ })).toHaveAttribute('href', news.url); expect(screen.queryByText('Post an announcement')).toBeNull();
  await screen.findByRole('option', { name: 'Rajasthan' }); await userEvent.selectOptions(screen.getByLabelText('State or union territory'), 'RJ'); expect(get).toHaveBeenLastCalledWith('/announcements', { params: { state: 'RJ' } }); page.unmount(); open('/announcements'); await screen.findByRole('option', { name: 'Rajasthan' }); expect(screen.getByLabelText('State or union territory')).toHaveValue('RJ');
});
test('an administrator sees errors beside the right language', async () => {
  authApi.me.mockResolvedValue(user); vi.spyOn(announcementApi, 'add').mockRejectedValue({ response: { data: { error: { code: 'invalid_input', fields: { 'title.hi': 'required' } } } } }); open('/announcements');
  await userEvent.click(await screen.findByText('Post an announcement')); await userEvent.click(screen.getByRole('button', { name: 'Post' })); expect(await screen.findByLabelText('Title (हिंदी)')).toHaveAttribute('aria-invalid', 'true');
});
test('a guide can be shared and read aloud, and says when there is no voice', async () => {
  const speak = vi.fn(), voices = [{ lang: 'en-IN' }]; vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn(), getVoices: () => voices }); vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
  open('/forms?need=moved'); expect(decodeURIComponent((await screen.findByRole('link', { name: 'Share on WhatsApp' })).href)).toMatch(/\*Form 8 \| I moved\*\nSummary\n\n\*What to prepare\*\n1\. EPIC number\n\n[^]*x\.pdf[^]*not run by/); const writeText = vi.fn().mockResolvedValueOnce().mockRejectedValueOnce(new Error('blocked')); Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true }); const copy = screen.getByRole('button', { name: 'Copy message' });
  await userEvent.click(copy); expect(await screen.findByText(/^Copied/)).toBeVisible(); expect(writeText.mock.calls[0][0]).toContain('*Form 8 | I moved*'); await userEvent.click(copy); expect(await screen.findByText(/did not allow copying/)).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Listen' })); expect(speak.mock.calls.map(c => c[0].text)).toEqual(['I moved.', 'Summary.', 'EPIC number']); expect(speak.mock.calls[0][0].lang).toBe('en-IN'); await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
  await userEvent.click(screen.getByRole('button', { name: 'हिंदी' })); await userEvent.click(screen.getByRole('button', { name: 'सुनें' })); expect(await screen.findByText(/आवाज़ नहीं है/)).toBeVisible(); expect(speak).toHaveBeenCalledTimes(3);
});
