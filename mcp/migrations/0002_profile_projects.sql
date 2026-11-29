-- Learner profile (one row each) and learning projects.

CREATE TABLE profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  display_name TEXT,
  about TEXT,                 -- who they are, what they do
  background TEXT NOT NULL DEFAULT '{}',  -- JSON {math, coding, ml, physics, ...: none|some|comfortable|strong} plus free text
  goals TEXT,                 -- why they are learning, in their words
  focus TEXT NOT NULL DEFAULT '[]',       -- JSON [{id, why}] course/chapter/topic/subject ids, most important first
  minutes_per_day INTEGER,
  days_per_week INTEGER,
  timezone TEXT,
  prefs TEXT NOT NULL DEFAULT '{}',       -- JSON: rigour, explanations, visuals, code_language, quiz, strategy, depth, language, style_notes
  onboarded_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  kind TEXT NOT NULL DEFAULT 'build',     -- build | research | paper | exam | course | other
  status TEXT NOT NULL DEFAULT 'active',  -- active | paused | done | archived
  targets TEXT NOT NULL DEFAULT '[]',     -- JSON ids the project needs
  tools TEXT NOT NULL DEFAULT '[]',       -- JSON: what they build with (Python, PyTorch, Colab, ...)
  links TEXT NOT NULL DEFAULT '[]',       -- JSON [{title, url}]
  due TEXT,
  plan_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (user_id, slug)
);
CREATE INDEX projects_user ON projects (user_id, status, updated_at);
