import { Router } from 'express';
import { z } from 'zod';
import { callKwenzuAI } from '../services/aiService.js';
import {
  getSession,
  getDNA,
  upsertDNA,
  getChatHistory,
  saveChatMessage,
} from '../services/sessionService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { chatLimiter } from '../middleware/rateLimiter.js';
import { logger } from '../lib/logger.js';

const router = Router();

const chatSchema = z.object({
  session_id: z.string().uuid('session_id inválido.'),
  message: z.string().min(1).max(2000, 'Mensagem demasiado longa.'),
});

/**
 * POST /api/chat
 * Main flow:
 * 1. Validate input
 * 2. Load session + DNA from Supabase
 * 3. Load chat history
 * 4. Call AI with full context
 * 5. Save assistant reply + update DNA
 * 6. Return response
 */
router.post(
  '/',
  chatLimiter,
  asyncHandler(async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { session_id, message } = parsed.data;

    // 1. Verify session exists
    const session = await getSession(session_id);
    if (!session) {
      return res.status(404).json({ error: 'Sessão não encontrada. Faz login novamente.' });
    }
    if (session.status === 'closed') {
      return res.status(410).json({ error: 'Sessão encerrada. Cria uma nova rota.' });
    }

    logger.info('Chat message received', {
      session_id: session_id.slice(0, 8) + '...',
      msg_length: message.length,
    });

    // 2. Load DNA context + chat history in parallel
    const [dna, history] = await Promise.all([
      getDNA(session_id),
      getChatHistory(session_id, 20),
    ]);

    // 3. Save user message
    await saveChatMessage(session_id, 'user', message);

    // 4. Call AI
    const aiResult = await callKwenzuAI(message, history, dna);

    // 5. Save assistant reply + update DNA (parallel)
    await Promise.all([
      saveChatMessage(session_id, 'assistant', aiResult.mensagem),
      upsertDNA(session_id, {
        delirium_level: aiResult.nivel_delirio,
        braking_points: aiResult.pontos_travagem,
        action_anchor: aiResult.ancora_acao,
        fase: aiResult.fase,
        aprovado: aiResult.aprovado,
      }),
    ]);

    logger.info('Chat response sent', {
      session_id: session_id.slice(0, 8) + '...',
      delirium: aiResult.nivel_delirio,
      fase: aiResult.fase,
    });

    res.json({
      mensagem: aiResult.mensagem,
      dna: {
        nivel_delirio: aiResult.nivel_delirio,
        pontos_travagem: aiResult.pontos_travagem,
        ancora_acao: aiResult.ancora_acao,
        fase: aiResult.fase,
        aprovado: aiResult.aprovado,
      },
    });
  })
);

/**
 * GET /api/chat/:session_id/history
 * Load full chat history for a session
 */
router.get(
  '/:session_id/history',
  asyncHandler(async (req, res) => {
    const { session_id } = req.params;
    if (!session_id) return res.status(400).json({ error: 'session_id obrigatório.' });

    const [history, dna] = await Promise.all([
      getChatHistory(session_id, 50),
      getDNA(session_id),
    ]);

    res.json({ history, dna });
  })
);

/**
 * GET /api/chat/:session_id/dna
 * Get current DNA for a session
 */
router.get(
  '/:session_id/dna',
  asyncHandler(async (req, res) => {
    const dna = await getDNA(req.params.session_id);
    res.json(dna);
  })
);

export default router;
