-- learn MCP server: first schema.
-- Every learner-owned table carries user_id, and every query in src/store/ filters on it.
-- Times are ISO-8601 UTC strings.

CREATE TABLE users (
  id          TEXT PRIMARY KEY,               -- our own id (uuid)
  github_id   INTEGER UNIQUE,
  login       TEXT NOT NULL,                  -- GitHub login, lowercased
  name        TEXT,
  email       TEXT,
  role        TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'maintainer')),
  created_at  TEXT NOT NULL,
  last_seen   TEXT
);
CREATE INDEX users_login ON users(login);

-- Who may sign in. `who` is a lowercased email, or '@' + GitHub login.
CREATE TABLE invites (
  who         TEXT PRIMARY KEY,
  role        TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'maintainer')),
  invited_by  TEXT,
  note        TEXT,
  created_at  TEXT NOT NULL,
  accepted_by TEXT,
  accepted_at TEXT
);

CREATE TABLE notes (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('note', 'question', 'reference', 'link', 'research')),
  title       TEXT,
  body        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'open', 'answered', 'archived')),
  answer      TEXT,
  answer_sources TEXT,                        -- JSON array
  answered_at TEXT,
  url         TEXT,                           -- reference / link
  ref_meta    TEXT,                           -- JSON: title, authors, year, venue, kind
  public      INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX notes_user ON notes(user_id, updated_at);

-- A note has one primary target and any number of extra ones (subject, course, chapter, topic,
-- slide, paragraph, exercise or video time). `target` is the id; `locator` the slide/paragraph/time.
CREATE TABLE note_targets (
  note_id     TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL,
  target      TEXT NOT NULL,
  chapter     TEXT,                           -- the chapter the target sits in, for chapter filters
  locator     TEXT,
  is_primary  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (note_id, target)
);
CREATE INDEX note_targets_user ON note_targets(user_id, target);
CREATE INDEX note_targets_chapter ON note_targets(user_id, chapter);

CREATE TABLE note_tags (
  note_id     TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL,
  tag         TEXT NOT NULL,
  PRIMARY KEY (note_id, tag)
);
CREATE INDEX note_tags_user ON note_tags(user_id, tag);

-- Full-text search over a learner's own notes (filtered by user_id through the join).
CREATE VIRTUAL TABLE notes_fts USING fts5(title, body, answer, content='notes', content_rowid='rowid');
CREATE TRIGGER notes_ai AFTER INSERT ON notes BEGIN
  INSERT INTO notes_fts(rowid, title, body, answer) VALUES (new.rowid, new.title, new.body, new.answer);
END;
CREATE TRIGGER notes_ad AFTER DELETE ON notes BEGIN
  INSERT INTO notes_fts(notes_fts, rowid, title, body, answer) VALUES ('delete', old.rowid, old.title, old.body, old.answer);
END;
CREATE TRIGGER notes_au AFTER UPDATE ON notes BEGIN
  INSERT INTO notes_fts(notes_fts, rowid, title, body, answer) VALUES ('delete', old.rowid, old.title, old.body, old.answer);
  INSERT INTO notes_fts(rowid, title, body, answer) VALUES (new.rowid, new.title, new.body, new.answer);
END;

-- A learner's own course: goal targets, strategy, the flattened order and the graph version used.
CREATE TABLE plans (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug          TEXT NOT NULL,
  title         TEXT NOT NULL,
  goal          TEXT NOT NULL,                -- JSON array of target ids
  strategy      TEXT NOT NULL CHECK (strategy IN ('just-in-time', 'foundations-first')),
  depth         TEXT NOT NULL DEFAULT 'D2',
  from_course   TEXT,
  graph_version TEXT,
  shared        INTEGER NOT NULL DEFAULT 0,   -- readable by link at /public/plans/<id>
  active        INTEGER NOT NULL DEFAULT 0,   -- the plan todays_session follows
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  UNIQUE (user_id, slug)
);

CREATE TABLE plan_items (
  plan_id     TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL,
  position    INTEGER NOT NULL,
  chapter_id  TEXT NOT NULL,
  minutes     INTEGER,
  reason      TEXT,
  status      TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'reading', 'done')),
  done_at     TEXT,
  PRIMARY KEY (plan_id, chapter_id)
);
CREATE INDEX plan_items_user ON plan_items(user_id, plan_id, position);

-- Status, depth and confidence per chapter or topic.
CREATE TABLE progress (
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target      TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('reading', 'done', 'mastered')),
  depth       TEXT,
  confidence  INTEGER,
  updated_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, target)
);

-- One row per study session (log_session).
CREATE TABLE study_log (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target      TEXT NOT NULL,
  minutes     INTEGER NOT NULL,
  checkpoint  TEXT,
  confidence  INTEGER,
  created_at  TEXT NOT NULL
);
CREATE INDEX study_log_user ON study_log(user_id, created_at);

-- Spaced review queue: a chapter check or one of the learner's open questions.
CREATE TABLE reviews (
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item          TEXT NOT NULL,                -- check id (<chapter>#<anchor>/<n>) or note:<id>
  target        TEXT NOT NULL,                -- chapter or topic the item belongs to
  due_at        TEXT NOT NULL,
  interval_days REAL NOT NULL DEFAULT 1,
  streak        INTEGER NOT NULL DEFAULT 0,
  lapses        INTEGER NOT NULL DEFAULT 0,
  last_result   TEXT,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (user_id, item)
);
CREATE INDEX reviews_due ON reviews(user_id, due_at);

-- Exercise and exam attempts.
CREATE TABLE attempts (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('exam', 'exercise')),
  target      TEXT NOT NULL,                  -- exam id or exercise id
  questions   TEXT,                           -- JSON: the questions served
  answers     TEXT,                           -- JSON: question id -> answer
  result      TEXT,                           -- JSON: per-question scores and comments
  score       REAL,
  max_score   REAL,
  started_at  TEXT NOT NULL,
  answered_at TEXT,
  finished_at TEXT
);
CREATE INDEX attempts_user ON attempts(user_id, started_at);

-- Feedback on any target; becomes a GitHub issue.
CREATE TABLE feedback (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target        TEXT NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('error', 'unclear', 'missing-prerequisite', 'suggestion', 'better-explanation')),
  body          TEXT NOT NULL,
  proposed_text TEXT,
  issue_number  INTEGER,
  issue_url     TEXT,
  status        TEXT NOT NULL DEFAULT 'queued',  -- queued (no issue yet), open, closed, accepted
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX feedback_user ON feedback(user_id, created_at);

-- Fixed-window rate limits per user and bucket.
CREATE TABLE rate_limits (
  user_id      TEXT NOT NULL,
  bucket       TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL,
  PRIMARY KEY (user_id, bucket)
);

-- Full-text search over the published curriculum, refreshed when the graph version changes.
CREATE VIRTUAL TABLE content_fts USING fts5(id UNINDEXED, kind UNINDEXED, chapter UNINDEXED, title, body);
CREATE TABLE graph_sync (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
-- Which chapters are in content_fts, and the hash of the version indexed (so syncs are incremental).
CREATE TABLE content_meta (
  chapter     TEXT PRIMARY KEY,
  hash        TEXT NOT NULL,
  synced_at   TEXT NOT NULL
);
