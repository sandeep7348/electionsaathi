import { AppError } from '../utils/AppError.js';

export const notFound = (req, res, next) => next(new AppError(404, 'not_found', 'Not found.'));

// Express recognises an error handler by its four arguments.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let e = err;
  if (!(e instanceof AppError)) {
    if (err.type === 'entity.parse.failed') e = new AppError(400, 'invalid_json', 'The request could not be read.');
    else if (err.type === 'entity.too.large') e = new AppError(413, 'too_large', 'The request is too large.');
    else { console.error(`[error] ${req.method} ${req.path}`, err); e = new AppError(500, 'server_error', 'Something went wrong. Please try again.'); }
  }
  res.status(e.status).json({ error: { code: e.code, message: e.message, ...(e.fields && { fields: e.fields }) } });
}
