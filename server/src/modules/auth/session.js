import jwt from 'jsonwebtoken';

export const COOKIE = 'es_session';
const DAYS = 7, issuer = 'electionsaathi';
const options = env => ({ httpOnly: true, sameSite: 'lax', secure: env.isProduction, path: '/' });

export function startSession(res, user, env) {
  const token = jwt.sign({ v: user.tokenVersion }, env.JWT_SECRET, { algorithm: 'HS256', subject: user.id, issuer, expiresIn: `${DAYS}d` });
  res.cookie(COOKIE, token, { ...options(env), maxAge: DAYS * 86400e3 });
}
export const endSession = (res, env) => res.clearCookie(COOKIE, options(env));
export function readToken(token, env) {
  if (!token) return null;
  try { return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], issuer }); } catch { return null; }
}
