import { logger } from '../lib/logger.js';

export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Erro interno. Tenta de novo.';

  logger.error('Unhandled error', {
    status,
    message,
    path: req.path,
    method: req.method,
    body: req.body,
    stack: err.stack,
  });

  // Don't leak stack traces in production
  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

export function notFound(req, res) {
  res.status(404).json({ error: `Rota ${req.path} não encontrada.` });
}

// Wrap async route handlers to catch promise rejections
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
