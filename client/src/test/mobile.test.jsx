import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App.jsx';
import * as api from '../api/client.js';
import { startApp } from '../install.js';

const user = { id: '1', name: 'Asha', email: 'asha@example.com', role: 'admin' };
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => { vi.stubGlobal('matchMedia', q => ({ matches: q.includes('max-width'), addEventListener() {}, removeEventListener() {} })); vi.spyOn(api.authApi, 'me').mockRejectedValue({ response: { data: { error: { code: 'not_signed_in' } } } }); for (const a of [api.announcementApi, api.guideApi]) vi.spyOn(a, 'list').mockResolvedValue([]); });
afterEach(() => vi.unstubAllGlobals());

test('phones get tabs, and everything else is under More', async () => {
  open('/'); await screen.findByRole('link', { name: 'More' }); const tabs = within(screen.getByRole('navigation')); expect(tabs.getAllByRole('link').map(l => l.textContent)).toEqual(['Home', 'Forms', 'Ask', 'News', 'More']);
  await userEvent.click(tabs.getByRole('link', { name: 'More' })); expect(screen.getByRole('link', { name: 'Administrator sign in' })).toBeVisible(); expect(screen.queryByRole('link', { name: 'Review guidance' })).toBeNull(); expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
});
test('an administrator gets the private pages under More, and can sign out', async () => {
  api.authApi.me.mockResolvedValue(user); vi.spyOn(api.authApi, 'signOut').mockResolvedValue(); open('/more'); for (const name of ['Review guidance', 'My account']) expect(await screen.findByRole('link', { name })).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' })); expect(await screen.findByRole('link', { name: 'Administrator sign in' })).toBeVisible(); expect(screen.queryByRole('link', { name: 'Review guidance' })).toBeNull();
});
test('the install button appears only when the phone offers it', async () => {
  startApp(); open('/more'); await screen.findByRole('heading', { name: 'More' }); expect(screen.queryByRole('button', { name: 'Install app' })).toBeNull();
  const prompt = vi.fn(), offer = Object.assign(new Event('beforeinstallprompt'), { prompt }); act(() => { dispatchEvent(offer); }); await userEvent.click(await screen.findByRole('button', { name: 'Install app' })); expect(prompt).toHaveBeenCalledOnce(); expect(screen.queryByRole('button', { name: 'Install app' })).toBeNull();
});
