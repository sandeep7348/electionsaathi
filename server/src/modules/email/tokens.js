import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';

// Only a hash is stored, so a copy of the database cannot be used to open anyone's link.
const schema = new mongoose.Schema({ user: { type: mongoose.ObjectId, ref: 'User', required: true, index: true }, purpose: { type: String, enum: ['reset', 'verify'], required: true }, hash: { type: String, required: true, unique: true }, expiresAt: { type: Date, required: true, expires: 0 } });
export const EmailToken = mongoose.models.EmailToken || mongoose.model('EmailToken', schema);
const hashOf = t => createHash('sha256').update(t).digest('hex'), MINUTES = { reset: 30, verify: 24 * 60 };

export async function createToken(user, purpose) {
  const token = randomBytes(32).toString('base64url');
  await EmailToken.deleteMany({ user: user.id, purpose }); // Only the newest link works.
  await EmailToken.create({ user: user.id, purpose, hash: hashOf(token), expiresAt: new Date(Date.now() + MINUTES[purpose] * 60000) });
  return token;
}
// Removes the token as it reads it, so a link cannot be used twice, even at the same moment. Returns the user id or null.
export const useToken = async (token, purpose) => (await EmailToken.findOneAndDelete({ hash: hashOf(token), purpose, expiresAt: mongoose.trusted({ $gt: new Date() }) }))?.user ?? null;
