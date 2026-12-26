import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../utils/AppError.js';
import { email, newPassword } from '../auth/auth.schemas.js';
import { hashPassword } from '../auth/auth.service.js';
import { endSession } from '../auth/session.js';
import { User } from '../users/user.model.js';
import { resetMessage } from './messages.js';
import { createToken, EmailToken, useToken } from './tokens.js';

const token = z.string('required').min(1, 'required').max(200);
const invalid = () => new AppError(400, 'link_invalid', 'This link has expired or was already used.');

export function emailRoutes({ env, limiters, mailer }) {
  const r = Router();
  const needMail = (req, res, next) => next(mailer ? undefined : new AppError(503, 'email_off', 'Email is not set up.'));
  // The token follows "#", which browsers do not send to servers, so it stays out of logs.
  const link = (path, t) => `${env.APP_URL}/${path}#${t}`;

  r.post('/forgot', needMail, limiters.forgotByIp, validate(z.strictObject({ email })), limiters.forgot, (req, res) => {
    res.status(202).json({ ok: true }); // Same answer and timing whether or not the account exists.
    (async () => { const user = await User.findOne({ email: req.body.email, role: 'admin' }); if (user) await mailer.send({ to: user.email, ...resetMessage(user.preferredLanguage, link('reset', await createToken(user, 'reset'))) }); })()
      .catch(e => console.error('[email] reset link not sent:', e.code ?? e.name));
  });
  r.post('/reset', limiters.forgotByIp, validate(z.strictObject({ token, newPassword })), async (req, res) => {
    const passwordHash = await hashPassword(req.body.newPassword), id = await useToken(req.body.token, 'reset'), user = id && await User.findById(id);
    if (!user) throw invalid();
    user.passwordHash = passwordHash; user.tokenVersion += 1; await user.save(); // Signs out every device.
    await EmailToken.deleteMany({ user: user.id }); endSession(res, env); res.json({ ok: true });
  });
  return r;
}
