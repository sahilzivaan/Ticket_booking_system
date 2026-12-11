import 'dotenv/config';
import { connectDB } from '../database/connection.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDB();
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`PulseStage API server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start API server:', error);
  process.exit(1);
});
