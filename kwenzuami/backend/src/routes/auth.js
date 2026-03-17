import { Router } from 'express';
import { z } from 'zod';
import { upsertUser, createSession } from '../services/sessionService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { logger } from '../lib/logger.js';

const router = Router();

const loginSchema = z.object({
  phone_number: z
    .string()
    .min(8)
    .max(20)
    .regex(/^\+?[0-9\s\-]+$/, 'Número de telefone inválido.'),
});

/**
 * POST /api/auth/login
 * Simple phone-based login: upsert user, create session, return IDs.
 * No OTP for MVP — add Twilio/Africa's Talking later.
 */
router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { phone_number } = parsed.data;
    const normalised = phone_number.replace(/[\s\-]/g, '');

    logger.info('Login attempt', { phone: normalised.slice(0, 6) + '****' });

    const user = await upsertUser(normalised);
    const session = await createSession(user.id);

    res.json({
      user_id: user.id,
      session_id: session.id,
      message: 'Sessão iniciada. KwenzuAmi pronta.',
    });
  })
);

/**
 * POST /api/auth/session
 * Create a new session for an existing user (for "Nova Rota")
 */
router.post(
  '/session',
  asyncHandler(async (req, res) => {
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: 'user_id obrigatório.' });

    const session = await createSession(user_id);
    res.json({ session_id: session.id });
  })
);

export default router;
