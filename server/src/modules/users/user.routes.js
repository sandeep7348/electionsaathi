import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { requireAdmin } from '../../middleware/auth.js';
import { currentPassword, newPassword } from '../auth/auth.schemas.js';
import { checkPassword, hashPassword } from '../auth/auth.service.js';
import { startSession } from '../auth/session.js';

export function userRoutes({ env, limiters }) {
  const r = Router();
  r.put('/me/password', requireAdmin(env), limiters.password, validate(z.strictObject({ currentPassword, newPassword })), async (req, res) => {
    const user = await checkPassword(req.user.id, req.body.currentPassword);
    user.passwordHash = await hashPassword(req.body.newPassword); user.tokenVersion += 1; await user.save();
    startSession(res, user, env); // Other devices are signed out. This one stays signed in.
    res.json({ user: user.toPublic() });
  });
  return r;
}
