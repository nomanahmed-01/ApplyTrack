import app from './app.js';
import { connectDatabase } from './config/db.js';
import env from './config/env.js';

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`ApplyTrack API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  connectDatabase().catch((err) => {
    console.error(`MongoDB connection failed (${env.mongoUri}): ${err.message}`);
    console.error('Database-backed routes require a running MongoDB instance.');
  });
}

export default app;
