import { supabase } from '../lib/supabase.js';
import { logger } from '../lib/logger.js';

// ─── USERS ───────────────────────────────────────────────────────────────────

export async function upsertUser(phoneNumber) {
  const { data, error } = await supabase
    .from('users')
    .upsert({ phone_number: phoneNumber }, { onConflict: 'phone_number' })
    .select('id, phone_number')
    .single();

  if (error) {
    logger.error('upsertUser failed', { phoneNumber, error: error.message });
    throw new Error('Erro ao registar utilizador.');
  }
  return data;
}

export async function getUserById(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('id, phone_number')
    .eq('id', userId)
    .single();

  if (error) throw new Error('Utilizador não encontrado.');
  return data;
}

// ─── SESSIONS ────────────────────────────────────────────────────────────────

export async function createSession(userId) {
  const { data, error } = await supabase
    .from('sessions')
    .insert({ user_id: userId, status: 'active' })
    .select('id, user_id, status, created_at')
    .single();

  if (error) {
    logger.error('createSession failed', { userId, error: error.message });
    throw new Error('Erro ao criar sessão.');
  }
  return data;
}

export async function getSession(sessionId) {
  const { data, error } = await supabase
    .from('sessions')
    .select('id, user_id, status, created_at')
    .eq('id', sessionId)
    .single();

  if (error) return null;
  return data;
}

export async function closeSession(sessionId) {
  const { error } = await supabase
    .from('sessions')
    .update({ status: 'closed' })
    .eq('id', sessionId);

  if (error) logger.warn('closeSession failed', { sessionId, error: error.message });
}

// ─── REALITY DNA ─────────────────────────────────────────────────────────────

export async function getDNA(sessionId) {
  const { data, error } = await supabase
    .from('reality_dna')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  if (error || !data) {
    // Return default DNA if none exists yet
    return {
      session_id: sessionId,
      delirium_level: 50,
      braking_points: [],
      action_anchor: null,
      fase: 0,
      aprovado: false,
    };
  }
  return data;
}

export async function upsertDNA(sessionId, { delirium_level, braking_points, action_anchor, fase, aprovado }) {
  const { data, error } = await supabase
    .from('reality_dna')
    .upsert(
      {
        session_id: sessionId,
        delirium_level,
        braking_points,
        action_anchor,
        fase: fase ?? 0,
        aprovado: aprovado ?? false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_id' }
    )
    .select()
    .single();

  if (error) {
    logger.error('upsertDNA failed', { sessionId, error: error.message });
    throw new Error('Erro ao atualizar DNA de realidade.');
  }
  return data;
}

// ─── CHAT HISTORY ────────────────────────────────────────────────────────────

export async function saveChatMessage(sessionId, role, content) {
  const { error } = await supabase.from('chat_history').insert({
    session_id: sessionId,
    role,
    content,
  });

  if (error) {
    logger.error('saveChatMessage failed', { sessionId, role, error: error.message });
    // Non-fatal — don't throw, just log
  }
}

export async function getChatHistory(sessionId, limit = 20) {
  const { data, error } = await supabase
    .from('chat_history')
    .select('role, content, timestamp')
    .eq('session_id', sessionId)
    .order('timestamp', { ascending: true })
    .limit(limit);

  if (error) {
    logger.warn('getChatHistory failed', { sessionId, error: error.message });
    return [];
  }
  return data || [];
}
