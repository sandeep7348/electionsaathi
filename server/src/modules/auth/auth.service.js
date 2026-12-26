import bcrypt from 'bcrypt';
import { User } from '../users/user.model.js';
import { AppError } from '../../utils/AppError.js';

const ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;
export const hashPassword = p => bcrypt.hash(p, ROUNDS);
const decoy = hashPassword('no account has this password');

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Always compare, so timing does not reveal whether the account exists.
  const ok = await bcrypt.compare(password, user?.passwordHash ?? await decoy);
  if (!user || !ok || user.role !== 'admin') throw new AppError(401, 'wrong_credentials', 'The email or password is not correct.');
  return user;
}
export async function checkPassword(userId, password) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !await bcrypt.compare(password, user.passwordHash)) throw new AppError(403, 'wrong_password', 'That password is not correct.', { currentPassword: 'wrong_password' });
  return user;
}
