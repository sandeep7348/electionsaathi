import { Router } from 'express';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { isAdmin, requireAdmin } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../utils/AppError.js';
import { DOCUMENTS, findGuide, GUIDES } from './guides.catalog.js';
import { findSample, SAMPLES } from './samples.catalog.js';
import { GuideApproval } from './guides.models.js';

const root = fileURLToPath(new URL('../../../official-documents', import.meta.url));
const samplesRoot = fileURLToPath(new URL('../../../samples', import.meta.url)), sampleUrl = s => `/api/guides/samples/${s.id}`;
const missing = () => new AppError(404, 'not_found', 'Not found.');
const approvals = async () => new Map((await GuideApproval.find({})).map(a => [a.guideId, a]));
const isApproved = (g, map) => map.get(g.id)?.version === g.version;

export async function approvedGuides() { const map = await approvals(); return GUIDES.filter(g => isApproved(g, map)).map(g => ({ ...g, checkedAt: map.get(g.id).updatedAt })); }

const sampleFor = (g, map) => { const s = SAMPLES.find(x => x.guideId === g.id); return s && isApproved(s, map) ? { url: sampleUrl(s), tips: s.tips } : null; };

export function guideRoutes({ env }) {
  const r = Router();
  r.get('/documents/:file', (req, res) => { if (!DOCUMENTS.has(req.params.file)) throw missing(); res.sendFile(req.params.file, { root }); });
  r.get('/', async (req, res) => { const [guides, map] = await Promise.all([approvedGuides(), approvals()]); res.json({ guides: guides.map(g => ({ ...g, sample: sampleFor(g, map) })) }); });
  r.get('/samples/:id', async (req, res) => {
    const s = findSample(req.params.id); if (!s || !(isApproved(s, await approvals()) || await isAdmin(req, env))) throw missing();
    res.sendFile(s.file, { root: samplesRoot });
  });
  return r;
}
export function guideReviewRoutes({ env }) {
  const r = Router();
  r.use(requireAdmin(env));
  // Guides waiting for approval come first.
  r.get('/', async (req, res) => { const map = await approvals(); const samples = SAMPLES.map(({ tips, ...s }) => ({ ...s, sampleUrl: sampleUrl(s), items: tips.map((text, i) => ({ id: String(i), text })) }));
    res.json({ guides: [...GUIDES, ...samples].map(g => ({ ...g, approved: isApproved(g, map) })).sort((a, b) => a.approved - b.approved) }); });
  // The version proves the administrator approved the text they saw, not a newer one.
  r.put('/:id/approval', validate(z.strictObject({ version: z.string('required') })), async (req, res) => {
    const g = findGuide(req.params.id) ?? findSample(req.params.id); if (!g) throw missing();
    if (g.version !== req.body.version) throw new AppError(409, 'guide_changed', 'This text has changed. Reload and check it again.');
    await GuideApproval.updateOne({ guideId: g.id }, { version: g.version, approvedBy: req.user.id }, { upsert: true }); res.json({ approved: true });
  });
  r.delete('/:id/approval', async (req, res) => { await GuideApproval.deleteOne({ guideId: req.params.id }); res.json({ approved: false }); });
  return r;
}
