import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { errorHandler, notFound } from './middleware/errors.js';
import { makeLimiters, requireAppHeader } from './middleware/security.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { announcementRoutes } from './modules/announcements/announcements.js';
import { assistantRoutes } from './modules/assistant/assistant.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { emailRoutes } from './modules/email/email.routes.js';
import { makeMailer } from './modules/email/mailer.js';
import { guideReviewRoutes, guideRoutes } from './modules/guides/guides.routes.js';
import { metaRoutes } from './modules/meta/meta.routes.js';
import { userRoutes } from './modules/users/user.routes.js';

const built = fileURLToPath(new URL('../../client/dist', import.meta.url));
// In production this server also delivers the built website, so the app needs only one address.
function website(dir) {
  const r = express.Router();
  r.use('/assets', express.static(`${dir}/assets`, { immutable: true, maxAge: '1y', fallthrough: true }), (req, res, next) => next('router'));
  r.use(express.static(dir, { setHeaders: res => res.set('Cache-Control', 'no-cache') }));
  r.get(/.*/, (req, res, next) => req.path.startsWith('/api') || !req.accepts('html') ? next() : res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: dir, cacheControl: false }));
  return r;
}

export function createApp(env, { limits, mailer = makeMailer(env), websiteDir = env.isProduction && existsSync(built) ? built : null } = {}) {
  const app = express(), deps = { env, mailer, limiters: makeLimiters(limits) };
  app.set('trust proxy', env.TRUST_PROXY); app.disable('x-powered-by');
  app.use(helmet());
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, metaRoutes(), deps.limiters.general, requireAppHeader, express.json({ limit: '20kb' }), cookieParser());
  app.use('/api/auth', authRoutes(deps));
  app.use('/api/email', emailRoutes(deps));
  app.use('/api/users', userRoutes(deps));
  app.use('/api/guides', guideRoutes(deps));
  app.use('/api/assistant', assistantRoutes(deps));
  app.use('/api/announcements', announcementRoutes(deps));
  app.use('/api/admin/guides', guideReviewRoutes(deps));
  app.use('/api/admin', adminRoutes(deps));
  if (websiteDir) app.use(website(websiteDir));
  app.use(notFound, errorHandler);
  return app;
}
