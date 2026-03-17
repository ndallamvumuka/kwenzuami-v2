import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { globalLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import { logger } from './lib/logger.js';
import { testConnection } from './lib/supabase.js';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ensure logs dir exists
if (!fs.existsSync('logs')) fs.mkdirSync('logs');

const app = express();
const PORT = process.env.PORT || 3001;
const IS_PROD = process.env.NODE_ENV === 'production';

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(
  cors({
    // In production (Railway all-in-one), same origin — no CORS needed.
    // In dev or Railway+Vercel split, set FRONTEND_URL env var.
    origin: IS_PROD
      ? (process.env.FRONTEND_URL || true)
      : 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(morgan('combined', { stream: { write: (msg) => logger.http(msg.trim()) } }));
app.use(globalLimiter);

// ─── API ROUTES ───────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'KwenzuAmi API', ts: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// ─── SERVE FRONTEND (Railway all-in-one) ─────────────────────────────────────
// The frontend build output lands at ../frontend-dist (see package.json build script).
// In Vercel+Railway split mode, this block is never reached because
// SERVE_FRONTEND won't be set — Railway only runs the API.
if (process.env.SERVE_FRONTEND === 'true') {
  const distPath = path.join(__dirname, '../../frontend-dist');
  app.use(express.static(distPath));
  // SPA fallback — all non-API routes return index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  logger.info('Serving frontend static files', { distPath });
} else {
  // ─── ERROR HANDLING (API-only mode) ────────────────────────────────────────
  app.use(notFound);
}

app.use(errorHandler);

// ─── BOOT ─────────────────────────────────────────────────────────────────────
async function boot() {
  try {
    await testConnection();
    app.listen(PORT, () => {
      logger.info(`KwenzuAmi running`, {
        port: PORT,
        env: process.env.NODE_ENV,
        mode: process.env.SERVE_FRONTEND === 'true' ? 'fullstack' : 'api-only',
      });
    });
  } catch (err) {
    logger.error('Boot failed — check env vars and DB connection.', { error: err.message });
    process.exit(1);
  }
}

boot();
