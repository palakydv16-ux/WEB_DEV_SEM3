import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env, isAdminEmailConfigured, isSmtpConfigured } from './config/env.js';
import { connectDatabase, getDbStatus } from './config/db.js';
import { ensureSeedProducts } from './storage/dataStore.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import newsletterRoutes from './routes/newsletter.js';
import contactRoutes from './routes/contact.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.resolve(__dirname, '../uploads');

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = new Set(
  env.frontendUrl
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
);
if (allowedOrigins.has('http://localhost:5173')) {
  allowedOrigins.add('http://127.0.0.1:5173');
}

app.use(
  cors({
    origin: Array.from(allowedOrigins),
    credentials: true,
  })
);
app.use(express.json({ limit: '150kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'GET' && (req.path === '/config' || req.path === '/me'),
  message: { error: 'Too many authentication attempts, please pause briefly and try again.' },
});

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions, please try again shortly.' },
});

app.use(
  '/uploads',
  express.static(uploadsRoot, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

app.get('/api/health', (_req, res) => {
  const db = getDbStatus();
  res.status(db.mongoConnected ? 200 : 503).json({
    status: db.mongoConnected ? 'ok' : 'database-unconfigured',
    service: 'seven-skincare-api',
    mongoConnected: db.mongoConnected,
    mongoConfigured: db.configured,
    smtpConfigured: isSmtpConfigured(),
    adminEmailConfigured: isAdminEmailConfigured(),
    detail: db.mongoConnected ? 'Connected to MongoDB.' : db.error,
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/newsletter', publicFormLimiter, newsletterRoutes);
app.use('/api/contact', publicFormLimiter, contactRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('[SÉVÉN API Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected server error occurred.',
  });
});

export async function startServer() {
  const db = await connectDatabase();
  if (db.mongoConnected) {
    await ensureSeedProducts();
  }
  return app.listen(env.port, () => {
    console.info(`[SÉVÉN API] Listening on http://localhost:${env.port}`);
  });
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer();
}

export default app;
