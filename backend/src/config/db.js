import mongoose from 'mongoose';
import env from './env.js';

let cachedConnection = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedConnection) {
    mongoose.set('strictQuery', true);
    cachedConnection = mongoose
      .connect(env.mongoUri, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        cachedConnection = null;
        throw err;
      });
  }

  return cachedConnection;
}
