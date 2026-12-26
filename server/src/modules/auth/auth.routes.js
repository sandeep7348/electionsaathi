import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { requireAdmin } from '../../middleware/auth.js';
import { loginSchema } from './auth.schemas.js';
import { endSession, startSession } from './session.js';
import * as service from './auth.service.js';

export function authRoutes({ env, limiters }) {
  const r = Router();
  r.post('/login', limiters.loginByIp, limiters.login, validate(loginSchema), async (req, res) => {
    const user = await service.login(req.body); startSession(res, user, env); res.json({ user: user.toPublic() });
  });
  r.post('/logout', (req, res) => { endSession(res, env); res.status(204).end(); });
  r.get('/me', requireAdmin(env), (req, res) => res.json({ user: req.user.toPublic() }));
  return r;
}
