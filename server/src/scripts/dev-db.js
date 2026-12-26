// Runs MongoDB for development without installing it. The first run downloads MongoDB. Data is kept in server/.dev-db.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { MONGO_VERSION } from '../config/mongoVersion.js';
const dbPath = fileURLToPath(new URL('../../.dev-db', import.meta.url)); mkdirSync(dbPath, { recursive: true });
console.log('Starting MongoDB. The first time, this downloads it, which can take a few minutes.');
const db = await MongoMemoryServer.create({ binary: { version: MONGO_VERSION }, instance: { port: 27017, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' } }).catch(e => {
  console.error(`MongoDB could not start: ${e.message}\nCheck your internet connection, and that nothing else uses port 27017. You can also set MONGODB_URI in server/.env to a MongoDB Atlas address.`);
  process.exit(1);
});
console.log(`MongoDB is running at ${db.getUri()}. Keep this window open. Press Ctrl+C to stop.`);
for (const s of ['SIGINT', 'SIGTERM']) process.once(s, async () => { await db.stop({ doCleanup: false }); process.exit(0); });
