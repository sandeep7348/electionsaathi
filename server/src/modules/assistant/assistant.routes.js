import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { AppError } from '../../utils/AppError.js';
import { approvedGuides } from '../guides/guides.routes.js';
import { similarGuides } from './search.js';

const schema = z.strictObject({ question: z.string('required').trim().min(2, 'question_short').max(500, 'question_long') });

// A simple word search. Questions are not stored and are not sent to any other service.
export function assistantRoutes({ limiters }) {
  const r = Router();
  r.post('/', limiters.assistant, validate(schema), async (req, res) => {
    const guides = await approvedGuides();
    if (!guides.length) throw new AppError(503, 'assistant_waiting', 'No guides have been approved yet.');
    res.json({ suggestions: similarGuides(req.body.question, guides).map(({ id, form, title, summary, source, checkedAt }) => ({ id, form, title, summary, source, checkedAt })) });
  });
  return r;
}
