import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App.jsx';
import { authApi, emailApi } from '../api/client.js';

const user = { email: 'asha@example.com' };
const fail = code => ({ response: { data: { error: { code } } } }), open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => { vi.spyOn(authApi, 'me').mockRejectedValue(fail('not_signed_in')); });

test('a person can ask for a reset link from the sign-in page', async () => {
  const send = vi.spyOn(emailApi, 'forgot').mockResolvedValue(); open('/sign-in'); await userEvent.click(await screen.findByRole('link', { name: 'Forgot your password?' }));
  await userEvent.type(screen.getByLabelText('Email'), user.email); await userEvent.click(screen.getByRole('button', { name: 'Send the link' })); expect(await screen.findByText(/a link is on its way/)).toBeVisible(); expect(send).toHaveBeenCalledWith(user.email);
});
test('the reset page sends the token and explains a used link', async () => {
  const reset = vi.spyOn(emailApi, 'reset').mockRejectedValueOnce(fail('link_invalid')).mockResolvedValueOnce(); open('/reset#abc'); await userEvent.type(await screen.findByLabelText('New password'), 'a brand new one'); const go = screen.getByRole('button', { name: 'Change password' });
  await userEvent.click(go); expect(await screen.findByRole('alert')).toHaveTextContent('already used'); await userEvent.click(go); expect(await screen.findByRole('heading', { name: 'Password changed' })).toBeVisible(); expect(reset).toHaveBeenLastCalledWith('abc', 'a brand new one');
});
