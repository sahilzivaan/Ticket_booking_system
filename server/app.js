import express from 'express';
import authRouter from './routes/auth.js';
import eventsRouter from './routes/events.js';
import bookingsRouter from './routes/bookings.js';

/**
 * Creates and configures the Express application instance.
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/bookings', bookingsRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API route not found.' });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ message: 'Invalid JSON request body.' });
    }
    console.error('Unhandled server error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  });

  return app;
}
