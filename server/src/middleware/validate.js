import { AppError } from '../utils/AppError.js';

export const validate = schema => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (result.success) { req.body = result.data; return next(); }
  const fields = {};
  for (const i of result.error.issues) {
    if (i.code === 'unrecognized_keys') for (const k of i.keys) fields[k] = 'not_allowed';
    else fields[i.path.join('.') || 'form'] ??= i.message;
  }
  next(new AppError(400, 'invalid_input', 'Check the highlighted fields.', fields));
};
