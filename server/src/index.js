import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { loadEnv } from './config/env.js';
import { makeMailer } from './modules/email/mailer.js';

try {
  const env = loadEnv();
  await connectDb(env.MONGODB_URI);
  const mailer = makeMailer(env);
  if (mailer) mailer.check().then(() => console.log('Email is ready.'), e => console.error(`Email is not working (${e.code ?? e.name}). Check SMTP_USER and SMTP_PASS in server/.env.`));
  else console.log('Email is off. Set SMTP_USER and SMTP_PASS in server/.env to turn on password reset for administrators.');
  const server = createApp(env, { mailer }).listen(env.PORT, () => console.log(`Server ready on http://localhost:${env.PORT}`));
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${env.PORT} is in use. Change PORT in server/.env and restart.` : e.message); process.exit(1); });
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => server.close(async () => { await disconnectDb(); process.exit(0); }));
} catch (e) {
  console.error(e.name === 'MongooseServerSelectionError' ? 'Could not reach MongoDB. Start it first: run "npm run db" in another terminal, or check MONGODB_URI in server/.env.' : e.message);
  process.exit(1);
}
