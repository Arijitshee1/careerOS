-- CareerOS Normalized PostgreSQL Schema (pgvector-ready)
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  auth_provider VARCHAR(32) NOT NULL DEFAULT 'email',
  college_start TIME NOT NULL DEFAULT '07:00',
  college_end TIME NOT NULL DEFAULT '19:00',
  gym_hours NUMERIC(3,1) NOT NULL DEFAULT 1.5,
  sleep_hours NUMERIC(3,1) NOT NULL DEFAULT 7.5,
  target_role VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE roadmap_phases (
  id VARCHAR(16) PRIMARY KEY,
  phase_number SMALLINT NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  target_weeks SMALLINT NOT NULL,
  color_hex VARCHAR(16) NOT NULL
);

CREATE TABLE roadmap_topics (
  id VARCHAR(32) PRIMARY KEY,
  phase_id VARCHAR(16) NOT NULL REFERENCES roadmap_phases(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  estimated_hours NUMERIC(5,2) NOT NULL DEFAULT 3.0,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  priority VARCHAR(16) NOT NULL CHECK (priority IN ('critical','core','bonus')),
  aliases TEXT[] DEFAULT '{}'
);

CREATE TABLE topic_prerequisites (
  topic_id VARCHAR(32) NOT NULL REFERENCES roadmap_topics(id) ON DELETE CASCADE,
  prereq_topic_id VARCHAR(32) NOT NULL REFERENCES roadmap_topics(id) ON DELETE CASCADE,
  PRIMARY KEY (topic_id, prereq_topic_id)
);

CREATE TABLE user_topic_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id VARCHAR(32) NOT NULL REFERENCES roadmap_topics(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'planned',
  mastery SMALLINT NOT NULL DEFAULT 0 CHECK (mastery BETWEEN 0 AND 100),
  actual_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
  scheduled_date DATE,
  adjustment_reason TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  raw_text TEXT NOT NULL,
  parsed_json JSONB NOT NULL,
  energy_level VARCHAR(24),
  dsa_count SMALLINT DEFAULT 0,
  distraction_minutes SMALLINT DEFAULT 0,
  gym_completed BOOLEAN DEFAULT FALSE,
  embedding vector(1536),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE roadmap_adjustment_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  journal_id UUID REFERENCES journal_entries(id) ON DELETE SET NULL,
  action_kind VARCHAR(24) NOT NULL,
  summary TEXT NOT NULL,
  patch_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_journal_user_date ON journal_entries(user_id, entry_date DESC);
CREATE INDEX idx_journal_embedding ON journal_entries USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX idx_progress_user_status ON user_topic_progress(user_id, status);
