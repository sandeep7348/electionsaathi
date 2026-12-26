import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App.jsx';
import * as api from '../api/client.js';
import { authApi, metaApi } from '../api/client.js';
import { strings } from '../i18n/strings.js';

const fail = (status, code, fields) => Object.assign(new Error(code), { response: { status, data: { error: { code, fields } } } });
const user = { id: '1', name: 'Asha', email: 'asha@example.com', role: 'admin' };
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => { vi.spyOn(authApi, 'me').mockRejectedValue(fail(401, 'not_signed_in')); vi.spyOn(metaApi, 'states').mockResolvedValue([{ code: 'RJ', name: 'Rajasthan' }]); vi.spyOn(api.announcementApi, 'list').mockResolvedValue([]); });

test('both languages have the same words', () => { expect(Object.keys(strings.hi).sort()).toEqual(Object.keys(strings.en).sort()); });
test('the independence notice shows on every page, in both languages', async () => {
  open('/nowhere'); expect(await screen.findByText(strings.en.disclaimer)).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'हिंदी' })); expect(screen.getByText(strings.hi.disclaimer)).toBeVisible(); expect(document.documentElement.lang).toBe('hi');
});
test('a visitor can open every public page without signing in, even if the account check fails', async () => {
  authApi.me.mockRejectedValue(new Error('network')); vi.spyOn(api.guideApi, 'list').mockResolvedValue([]);
  for (const [path, name] of [['/', strings.en.heroTitle], ['/forms', 'Find your voter form'], ['/assistant', 'Ask a question'], ['/announcements', 'Announcements'], ['/more', 'More'], ['/dashboard', strings.en.heroTitle], ['/register', strings.en.heroTitle], ['/reminders', strings.en.heroTitle], ['/applications', strings.en.heroTitle]]) { const { unmount } = open(path); expect(await screen.findByRole('heading', { level: 1, name })).toBeVisible(); expect(screen.queryByRole('link', { name: 'Review guidance' })).toBeNull(); unmount(); }
});
test('an administrator who opens a private page signs in and then reaches it', async () => {
  vi.spyOn(authApi, 'signIn').mockResolvedValue(user); open('/account');
  await userEvent.type(await screen.findByLabelText('Email'), 'asha@example.com'); await userEvent.type(screen.getByLabelText('Password'), 'a long password'); expect(screen.queryByText(/Create account/)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' })); expect(await screen.findByRole('heading', { name: 'My account' })).toBeVisible(); expect(screen.getByRole('link', { name: 'Review guidance' })).toBeVisible();
});
test('an administrator can change the password', async () => {
  authApi.me.mockResolvedValue(user); const change = vi.spyOn(authApi, 'changePassword').mockResolvedValue(user); open('/account'); await userEvent.type(await screen.findByLabelText('Current password'), 'old one'); await userEvent.type(screen.getByLabelText('New password'), 'a brand new one');
  await userEvent.click(screen.getByRole('button', { name: 'Change password' })); expect(await screen.findByText(/^Password changed/)).toBeVisible(); expect(change).toHaveBeenCalledWith({ currentPassword: 'old one', newPassword: 'a brand new one' });
});
test('a wrong password shows a clear message', async () => {
  vi.spyOn(authApi, 'signIn').mockRejectedValue(fail(401, 'wrong_credentials')); open('/sign-in');
  await userEvent.click(await screen.findByRole('button', { name: 'Sign in' })); expect(await screen.findByRole('alert')).toHaveTextContent(strings.en.e_wrong_credentials);
});
test('a server that cannot be reached is not mistaken for being signed out', async () => { authApi.me.mockRejectedValue(new Error('network')); open('/account'); expect(await screen.findByRole('alert')).toHaveTextContent(strings.en.e_offline); expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible(); });
