import { z } from 'zod';
import { STATE_CODES } from '../../config/states.js';

// Messages are codes. The client shows them in the reader's language.
export const email = z.string('required').trim().toLowerCase().max(254, 'email_invalid').pipe(z.email('email_invalid'));
export const newPassword = z.string('required').min(10, 'password_short')
  .refine(p => Buffer.byteLength(p) <= 72, 'password_long'); // bcrypt ignores anything after 72 bytes.
export const currentPassword = z.string('required').min(1, 'required').max(200, 'password_long');
export const state = z.enum(STATE_CODES, 'choose_option').nullable();

export const loginSchema = z.strictObject({ email, password: currentPassword });
