import mongoose from 'mongoose';

mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true); // Query operators from user input are treated as plain values.

export async function connectDb(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  await Promise.all(Object.values(mongoose.models).map(m => m.init())); // Builds indexes before serving.
  return mongoose.connection;
}
export const disconnectDb = () => mongoose.disconnect();
export const dbIsReady = () => mongoose.connection.readyState === 1;
