import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(0).max(65535).default(5000),
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
  JWT_SECRET: z.string().min(32, 'must have at least 32 characters'),
  APP_URL: z.url().default('http://localhost:5173').transform(u => u.replace(/\/+$/, '')), // Used in links inside emails.
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().default(465),
  SMTP_USER: z.string().trim().optional(), // Without these two, email is off and everything else works.
  SMTP_PASS: z.string().transform(s => s.replace(/\s/g, '')).optional(), // Google shows app passwords with spaces.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0)
});

export function parseEnv(source) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const list = result.error.issues.map(i => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Settings are missing or wrong:\n${list}\nRun "npm run setup" in the project folder to create server/.env.`);
  }
  return Object.freeze({ ...result.data, isProduction: result.data.NODE_ENV === 'production' });
}
export function loadEnv() {
  const file = fileURLToPath(new URL('../../.env', import.meta.url));
  if (existsSync(file)) process.loadEnvFile(file);
  return parseEnv(process.env);
}
