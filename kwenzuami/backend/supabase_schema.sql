-- ============================================================
-- KwenzuAmi — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number  TEXT NOT NULL UNIQUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);

-- ─── SESSIONS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sessions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);

-- ─── REALITY DNA ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reality_dna (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id       UUID NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  delirium_level   INTEGER NOT NULL DEFAULT 50 CHECK (delirium_level BETWEEN 0 AND 100),
  braking_points   JSONB NOT NULL DEFAULT '[]',
  action_anchor    TEXT,
  fase             INTEGER NOT NULL DEFAULT 0 CHECK (fase BETWEEN 0 AND 2),
  aprovado         BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dna_session ON reality_dna(session_id);

-- ─── CHAT HISTORY ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_history (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content     TEXT NOT NULL,
  timestamp   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_session ON chat_history(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_timestamp ON chat_history(session_id, timestamp);

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
-- We use service role key in backend, so RLS is a safety net.
-- The backend never exposes the DB directly to the client.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reality_dna ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS — no policies needed for backend.
-- Add policies here if you add client-side Supabase calls later.

-- ─── USEFUL VIEWS ────────────────────────────────────────────
CREATE OR REPLACE VIEW session_overview AS
  SELECT
    s.id AS session_id,
    u.phone_number,
    s.status,
    d.delirium_level,
    d.fase,
    d.aprovado,
    d.action_anchor,
    s.created_at
  FROM sessions s
  JOIN users u ON u.id = s.user_id
  LEFT JOIN reality_dna d ON d.session_id = s.id
  ORDER BY s.created_at DESC;
