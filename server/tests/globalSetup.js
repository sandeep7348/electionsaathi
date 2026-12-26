import { MONGO_VERSION } from '../src/config/mongoVersion.js';

// Uses TEST_MONGODB_URI if set. Otherwise starts a temporary MongoDB.
export default async function () {
  if (process.env.TEST_MONGODB_URI) return;
  const { MongoMemoryServer } = await import('mongodb-memory-server-core');
  globalThis.__MONGO__ = await MongoMemoryServer.create({ binary: { version: MONGO_VERSION } });
  process.env.TEST_MONGODB_URI = globalThis.__MONGO__.getUri('electionsaathi_test');
}
