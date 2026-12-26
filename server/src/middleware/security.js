import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

// A page on another site cannot add this header without our permission, so it cannot act as a signed-in user.
export const requireAppHeader = (req, res, next) =>
  next(['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.get('x-requested-with') === 'ElectionSaathi' ? undefined
    : new AppError(403, 'bad_origin', 'This request did not come from the app.'));

const limiter = (limit, minutes, extra = {}) => rateLimit({ windowMs: minutes * 60000, limit, standardHeaders: 'draft-8', legacyHeaders: false,
  handler: (req, res, next) => next(new AppError(429, 'too_many_requests', 'Too many attempts. Please wait and try again.')), ...extra });
export const makeLimiters = (o = {}) => ({
  general: limiter(o.general ?? 1500, 15), // Many phones on one mobile network can share an address.
  // Per person and address, so one attacker does not lock out a whole office network.
  login: limiter(o.login ?? 10, 15, { skipSuccessfulRequests: true, keyGenerator: req => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase().slice(0, 254)}` }),
  loginByIp: limiter(o.loginByIp ?? 50, 15, { skipSuccessfulRequests: true }),
  assistant: limiter(o.assistant ?? 300, 15),
  forgotByIp: limiter(o.forgotByIp ?? 20, 60),
  // Stops anyone filling a person's inbox.
  forgot: limiter(o.forgot ?? 3, 60, { keyGenerator: req => req.body.email }),
  password: limiter(o.password ?? 10, 15, { skipSuccessfulRequests: true, keyGenerator: req => String(req.user?.id ?? ipKeyGenerator(req.ip)) })
});
