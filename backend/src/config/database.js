import mongoose from 'mongoose';
import env from './env.js';

let connectionPromise;

export const connectDatabase = async () => {
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.mongoUri, {
        autoIndex: env.nodeEnv !== 'production',
      })
      .then(() => {
        // eslint-disable-next-line no-console
        console.log('MongoDB connected');
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  return connectionPromise;
};

export const disconnectDatabase = async () => {
  if (connectionPromise) {
    await mongoose.disconnect();
    connectionPromise = undefined;
  }
};
