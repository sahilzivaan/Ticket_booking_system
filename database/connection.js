import mongoose from 'mongoose';
import 'dotenv/config';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/pulsestage';

/**
 * Connects to MongoDB using Mongoose and reuses an existing active connection.
 * @param {string} [uri] Optional MongoDB connection string override.
 * @returns {Promise<typeof mongoose>}
 */
export async function connectDB(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return mongoose;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    return mongoose;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
}

/**
 * Gracefully closes the active MongoDB connection if open.
 * @returns {Promise<void>}
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
