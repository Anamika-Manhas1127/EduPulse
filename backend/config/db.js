const mongoose = require('mongoose');

let dbState = {
  mode: 'demo', // 'mongodb' | 'demo'
  connected: false,
  reason: 'MONGODB_URI not configured. Running in persistent Local Demo Mode.',
};

/**
 * Attempts to connect to MongoDB Atlas using MONGODB_URI.
 * Falls back gracefully to Local Demo Mode (JSON file persistence) if unavailable.
 */
const connectDatabase = async () => {
  const uri = (process.env.MONGODB_URI || '').trim();

  if (!uri) {
    dbState = {
      mode: 'demo',
      connected: false,
      reason: 'MONGODB_URI is not set. Using persistent local JSON storage (Demo Mode).',
    };
    console.log(`[Database] ${dbState.reason}`);
    return dbState;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 15000,
    });

    dbState = {
      mode: 'mongodb',
      connected: true,
      reason: 'Connected to MongoDB database.',
    };
    console.log(`[Database] Connected to MongoDB (${mongoose.connection.host})`);

    mongoose.connection.on('disconnected', () => {
      console.warn('[Database] MongoDB disconnected.');
    });

    return dbState;
  } catch (error) {
    dbState = {
      mode: 'demo',
      connected: false,
      reason: `MongoDB connection failed (${error.message}). Falling back to Local Demo Mode.`,
    };
    console.warn(`[Database] ${dbState.reason}`);
    return dbState;
  }
};

const getDatabaseStatus = () => ({ ...dbState });

const isMongoMode = () => dbState.mode === 'mongodb' && mongoose.connection.readyState === 1;

module.exports = {
  connectDatabase,
  getDatabaseStatus,
  isMongoMode,
};
