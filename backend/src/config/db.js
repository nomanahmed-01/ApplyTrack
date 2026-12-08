import mongoose from 'mongoose';
import env from './env.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}
