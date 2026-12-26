import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { STATE_CODES } from '../../config/states.js';
import { isAdmin, requireAdmin } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../utils/AppError.js';
import { state } from '../auth/auth.schemas.js';

const text = { en: { type: String, required: true }, hi: { type: String, required: true } };
const schema = new mongoose.Schema({ title: text, body: text, url: { type: String, required: true }, publishedOn: { type: String, required: true }, state: { type: String, enum: [...STATE_CODES, null], default: null },
  createdBy: { type: mongoose.ObjectId, ref: 'User', required: true } }, { timestamps: true });
export const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', schema);
const show = a => ({ id: a.id, title: { en: a.title.en, hi: a.title.hi }, body: { en: a.body.en, hi: a.body.hi }, url: a.url, publishedOn: a.publishedOn, state: a.state, postedAt: a.createdAt });

// Every announcement must link to a government website.
export const isOfficial = value => { try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && /\.(gov|nic)\.in$/.test(u.hostname); } catch { return false; } };
const words = max => z.string('required').trim().min(1, 'required').max(max, 'text_long');
const createSchema = z.strictObject({ title: z.strictObject({ en: words(150), hi: words(150) }), body: z.strictObject({ en: words(2000), hi: words(2000) }),
  url: z.string('required').trim().max(500, 'url_official').refine(isOfficial, 'url_official'), publishedOn: z.iso.date('date_invalid'), state: state.default(null) });

export function announcementRoutes({ env }) {
  const r = Router(), missing = () => new AppError(404, 'not_found', 'Not found.');
  // People see national news and news for the state they chose. Administrators see everything they may need to remove.
  r.get('/', async (req, res) => {
    const { state } = req.query, filter = await isAdmin(req, env) ? {} : { state: mongoose.trusted({ $in: [null, ...STATE_CODES.filter(c => c === state)] }) };
    res.json({ announcements: (await Announcement.find(filter).sort({ publishedOn: -1, _id: -1 }).limit(50)).map(show) });
  });
  r.post('/', requireAdmin(env), validate(createSchema), async (req, res) => res.status(201).json({ announcement: show(await Announcement.create({ ...req.body, createdBy: req.user.id })) }));
  r.delete('/:id', requireAdmin(env), async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id) || !(await Announcement.deleteOne({ _id: req.params.id })).deletedCount) throw missing(); res.status(204).end();
  });
  return r;
}
