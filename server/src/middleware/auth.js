import { User } from '../modules/users/user.model.js';
import { AppError } from '../utils/AppError.js';
import { COOKIE, readToken } from '../modules/auth/session.js';

// Only administrators have accounts. Everyone else uses the site without signing in.
// Loads the account on every request, so a role change, password change or deletion takes effect at once.
async function signedIn(req, env) {
  const claims = readToken(req.cookies?.[COOKIE], env), user = claims && await User.findById(claims.sub);
  return user && user.tokenVersion === claims.v ? user : null;
}
export const isAdmin = async (req, env) => (await signedIn(req, env))?.role === 'admin';
export const requireAdmin = env => async (req, res, next) => {
  const user = await signedIn(req, env);
  if (!user) throw new AppError(401, 'not_signed_in', 'Please sign in.');
  if (user.role !== 'admin') throw new AppError(403, 'not_allowed', 'You do not have access to this.');
  req.user = user; next();
};
