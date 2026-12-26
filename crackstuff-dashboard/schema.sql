CREATE TABLE IF NOT EXISTS sessions (
  user_id     text NOT NULL,
  session_id  text NOT NULL,
  username    text NOT NULL,
  mode        text NOT NULL,
  company     text NOT NULL DEFAULT '',
  role        text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL,
  duration_ms bigint NOT NULL DEFAULT 0,
  answers     int NOT NULL DEFAULT 0,
  up          int NOT NULL DEFAULT 0,
  down        int NOT NULL DEFAULT 0,
  latency_ms  int,
  ended       boolean NOT NULL DEFAULT false,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);

CREATE TABLE IF NOT EXISTS usage (
  user_id  text NOT NULL,
  username text NOT NULL,
  day      date NOT NULL,
  kind     text NOT NULL,
  count    int NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, kind)
);
