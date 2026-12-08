import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

app.use('/api', apiLimiter);

app.get('/api/health', async (_req, res) => {
  if (env.nodeEnv !== 'test' && mongoose.connection.readyState !== 1) {
    try {
      await connectDatabase();
    } catch {
      // Report disconnected state in health payload below.
    }
  }

  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.json({
    success: true,
    status: 'ok',
    service: 'applytrack-backend',
    database: dbStateMap[mongoose.connection.readyState] || 'unknown',
    jwtConfigured: Boolean(env.jwtSecret),
    aiConfigured: Boolean(env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here'),
    timestamp: new Date().toISOString(),
  });
});

if (env.nodeEnv !== 'test') {
  app.use('/api', async (_req, res, next) => {
    try {
      await connectDatabase();
      next();
    } catch (err) {
      res.status(503).json({
        success: false,
        message: `Database unavailable: ${err.message}`,
      });
    }
  });
}

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/resumes', resumeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
