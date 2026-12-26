import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['citizen', 'admin'], default: 'citizen', index: true }, // "citizen" is from the time when anyone could sign up. It gives no access.
  preferredLanguage: { type: String, enum: ['en', 'hi'], default: 'en' }, // For the password reset email.
  // Raised to end every open session, for example after a password change.
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });

// The only shape of a user that leaves the server.
schema.methods.toPublic = function () { const { name, email, role } = this; return { id: this.id, name, email, role }; };
export const User = mongoose.models.User || mongoose.model('User', schema);
