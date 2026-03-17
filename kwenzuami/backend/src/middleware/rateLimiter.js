import rateLimit from 'express-rate-limit';
import { logger } from '../lib/logger.js';

// Global API rate limiter
export const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas requisições. Aguarda um pouco.' },
  handler: (req, res, next, options) => {
    logger.warn('Rate limit hit', { ip: req.ip, path: req.path });
    res.status(429).json(options.message);
  },
});

// Stricter limiter for AI chat endpoint (cost protection)
export const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  keyGenerator: (req) => req.body?.session_id || req.ip,
  message: { error: 'Limite de mensagens atingido. Aguarda 15 minutos.' },
  handler: (req, res, next, options) => {
    logger.warn('Chat rate limit hit', {
      ip: req.ip,
      session_id: req.body?.session_id,
    });
    res.status(429).json(options.message);
  },
});

// Auth endpoint limiter (prevent brute force)
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  keyGenerator: (req) => req.body?.phone_number || req.ip,
  message: { error: 'Demasiadas tentativas. Tenta mais tarde.' },
});
