import { Router } from 'express';
import { STATES } from '../../config/states.js';
import { dbIsReady } from '../../config/db.js';

export function metaRoutes() {
  const r = Router();
  r.get('/health', (req, res) => { const ok = dbIsReady(); res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'unavailable', database: ok ? 'connected' : 'disconnected' }); });
  r.get('/states', (req, res) => res.json({ states: STATES }));
  return r;
}
