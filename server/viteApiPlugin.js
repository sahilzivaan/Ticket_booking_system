import { connectDB } from '../database/connection.js';
import { createApp } from './app.js';

/**
 * Vite plugin that mounts the Express `/api` application directly in the dev server
 * so `npm run dev` serves both the React frontend and `/api/*` routes without a separate process.
 */
export function viteApiPlugin() {
  let apiAppPromise = null;

  async function getApiApp() {
    if (!apiAppPromise) {
      apiAppPromise = connectDB()
        .then(() => createApp())
        .catch((error) => {
          apiAppPromise = null;
          throw error;
        });
    }
    return apiAppPromise;
  }

  return {
    name: 'pulsestage-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/api')) {
          return next();
        }

        getApiApp()
          .then((app) => app(req, res, next))
          .catch((error) => {
            console.error('API middleware error:', error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ message: 'Failed to connect to database.' }));
            }
          });
      });
    },
  };
}
