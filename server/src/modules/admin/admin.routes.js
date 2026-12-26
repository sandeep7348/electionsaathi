import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { User } from '../users/user.model.js';

// Phase 8 adds the full dashboard. This proves that administrator routes are locked.
export function adminRoutes({ env }) {
  const r = Router();
  r.use(requireAdmin(env));
  r.get('/overview', async (req, res) => res.json({ users: await User.countDocuments({}) }));
  return r;
}
