import mongoose from 'mongoose';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns the current Mongoose connection status derived directly from Mongoose.
 */
export function getDatabaseStatus() {
  const stateCode = mongoose.connection.readyState;
  const status = READY_STATES[stateCode] ?? 'unknown';
  const isConnected = stateCode === 1;

  return {
    status,
    connected: isConnected,
    host: isConnected ? mongoose.connection.host : null,
    name: isConnected ? mongoose.connection.name : null,
  };
}

/**
 * Connects to the local MongoDB Community Server using MONGO_URI from .env.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection error: MONGO_URI is missing in .env');
    return false;
  }

  mongoose.connection.on('connected', () => {
    console.log(
      `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
    );
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB runtime error: ${err.message}`);
  });

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(
      'Make sure your local MongoDB Community Server is running on 127.0.0.1:27017.'
    );
    return false;
  }
}
