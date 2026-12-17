import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

let dbState = {
  mongoConnected: false,
  configured: Boolean(env.mongodbUri),
  error: env.mongodbUri ? '' : 'MONGODB_URI is not configured in backend/.env.',
};

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    dbState = { mongoConnected: true, configured: true, error: '' };
  });

  mongoose.connection.on('disconnected', () => {
    dbState = {
      mongoConnected: false,
      configured: Boolean(env.mongodbUri),
      error: dbState.error || 'MongoDB connection disconnected.',
    };
  });

  mongoose.connection.on('error', (err) => {
    dbState = {
      mongoConnected: false,
      configured: Boolean(env.mongodbUri),
      error: `MongoDB error: ${err.message}`,
    };
  });
}

export async function connectDatabase() {
  attachConnectionListeners();

  if (!env.mongodbUri) {
    dbState = {
      mongoConnected: false,
      configured: false,
      error: 'MONGODB_URI is not configured in backend/.env.',
    };
    console.error('[SÉVÉN API] Database not connected: MONGODB_URI is missing in backend/.env.');
    return dbState;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 7000,
    });
    dbState = {
      mongoConnected: true,
      configured: true,
      error: '',
    };
    console.info('[SÉVÉN API] Connected to MongoDB.');
    return dbState;
  } catch (err) {
    const isSrvDnsFailure = /querySrv\s+(ECONNREFUSED|ENOTFOUND|ETIMEOUT)/i.test(err.message);
    if (isSrvDnsFailure) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(env.mongodbUri, {
          serverSelectionTimeoutMS: 7000,
        });
        dbState = {
          mongoConnected: true,
          configured: true,
          error: '',
        };
        console.info('[SÉVÉN API] Connected to MongoDB (via DNS 8.8.8.8 fallback).');
        return dbState;
      } catch (retryErr) {
        dbState = {
          mongoConnected: false,
          configured: true,
          error: `MongoDB connection failed: ${retryErr.message}`,
        };
        console.error(`[SÉVÉN API] ${dbState.error}`);
        return dbState;
      }
    }

    dbState = {
      mongoConnected: false,
      configured: true,
      error: `MongoDB connection failed: ${err.message}`,
    };
    console.error(`[SÉVÉN API] ${dbState.error}`);
  }

  return dbState;
}

export function getDbStatus() {
  const connected = mongoose.connection.readyState === 1;
  return {
    ...dbState,
    readyState: mongoose.connection.readyState,
    mongoConnected: connected,
    error: connected ? '' : dbState.error || 'MongoDB is currently disconnected.',
  };
}

export function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error:
        'Database is not connected. Verify MONGODB_URI and Atlas Network Access IP whitelist, then restart the server.',
      code: 'DB_UNAVAILABLE',
    });
  }
  return next();
}
