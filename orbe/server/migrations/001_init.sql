-- ORBE MVP schema (SQLite). Portable to PostgreSQL: TEXT ids (UUID), ISO timestamps, JSON in TEXT.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('professional','company','hr','admin')),
  name TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'pt',
  email_verified_at TEXT,
  totp_secret TEXT,
  totp_enabled INTEGER NOT NULL DEFAULT 0,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,               -- sha256 of the cookie token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mfa_pending INTEGER NOT NULL DEFAULT 0,
  ip TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE tokens (
  id TEXT PRIMARY KEY,               -- sha256 of the emailed token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify','reset')),
  expires_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE consents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('terms','privacy','cv_sending','marketing')),
  granted INTEGER NOT NULL,
  version TEXT NOT NULL,
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT, phone TEXT, nationality TEXT, country TEXT, city TEXT,
  trade TEXT CHECK (trade IN ('pipefitter','welder','boilermaker','fabricator','supervisor','designer')),
  years_experience INTEGER,
  materials TEXT NOT NULL DEFAULT '[]',
  pipe_size_min REAL, pipe_size_max REAL,
  welding_processes TEXT NOT NULL DEFAULT '[]',
  welding_positions TEXT NOT NULL DEFAULT '[]',
  standards TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL DEFAULT 'immediate' CHECK (availability IN ('immediate','30d','90d','unavailable')),
  mobility_countries TEXT NOT NULL DEFAULT '[]',
  travel INTEGER NOT NULL DEFAULT 1,
  relocation INTEGER NOT NULL DEFAULT 0,
  salary_expectation INTEGER, salary_currency TEXT DEFAULT 'EUR', salary_period TEXT DEFAULT 'month',
  summary TEXT,
  photo_key TEXT,
  public_slug TEXT UNIQUE,
  updated_at TEXT
);

CREATE TABLE experiences (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company TEXT NOT NULL, role TEXT NOT NULL, location TEXT,
  start_date TEXT, end_date TEXT,
  description TEXT,
  tags TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE certifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, issuer TEXT, code TEXT,
  issued_at TEXT, expires_at TEXT
);

CREATE TABLE profile_languages (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('A1','A2','B1','B2','C1','C2','native')),
  source TEXT NOT NULL DEFAULT 'self' CHECK (source IN ('self','orbe')),
  PRIMARY KEY (user_id, language)
);

CREATE TABLE files (
  id TEXT PRIMARY KEY,
  owner_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,                 -- document | portfolio | recording | material | cv
  storage_key TEXT NOT NULL,
  original_name TEXT, mime TEXT, size INTEGER,
  scan_status TEXT NOT NULL DEFAULT 'clean',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_id TEXT NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  title TEXT NOT NULL, doc_type TEXT
);

CREATE TABLE portfolio_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, description TEXT, material TEXT, size TEXT, location TEXT, work_date TEXT,
  visibility TEXT NOT NULL DEFAULT 'companies' CHECK (visibility IN ('companies','private')),
  image_key TEXT NOT NULL, thumb_key TEXT NOT NULL, width INTEGER, height INTEGER,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE companies (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL, sector TEXT, country TEXT, city TEXT, website TEXT, description TEXT,
  contact_name TEXT, contact_email TEXT,
  registered INTEGER NOT NULL DEFAULT 1,     -- registered on ORBE (sending only goes to registered companies)
  crm_status TEXT NOT NULL DEFAULT 'new' CHECK (crm_status IN ('new','contacted','interested','interview','hired','lost')),
  hr_owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE vacancies (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  trade TEXT NOT NULL,
  country TEXT, city TEXT,
  start_date TEXT, duration TEXT,
  headcount INTEGER NOT NULL DEFAULT 1,
  requirements TEXT NOT NULL DEFAULT '{}',   -- {certifications,processes,positions,standards,materials,minYears,languages:[{language,level}]}
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','paused','closed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sending_prefs (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  enabled INTEGER NOT NULL DEFAULT 0,
  paused INTEGER NOT NULL DEFAULT 0,
  sectors TEXT NOT NULL DEFAULT '[]',
  countries TEXT NOT NULL DEFAULT '[]',
  blocked_companies TEXT NOT NULL DEFAULT '[]',
  min_score INTEGER NOT NULL DEFAULT 60,
  max_per_week INTEGER NOT NULL DEFAULT 5,
  cv_language TEXT NOT NULL DEFAULT 'en',
  cv_template TEXT NOT NULL DEFAULT 'atelier',
  updated_at TEXT
);

CREATE TABLE cvs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL, template TEXT NOT NULL,
  vacancy_id TEXT REFERENCES vacancies(id) ON DELETE SET NULL,
  data TEXT NOT NULL,                 -- the selected/ordered content snapshot
  pdf_key TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','ready','failed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sends (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  vacancy_id TEXT REFERENCES vacancies(id) ON DELETE SET NULL,
  cv_id TEXT REFERENCES cvs(id) ON DELETE SET NULL,
  score INTEGER, reasons TEXT NOT NULL DEFAULT '[]',
  channel TEXT NOT NULL DEFAULT 'auto' CHECK (channel IN ('auto','manual','hr')),
  share_token TEXT NOT NULL UNIQUE,   -- sha256 of the link token
  share_expires_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','viewed','interested','interview','hired','declined','failed')),
  sent_at TEXT, viewed_at TEXT, updated_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE placements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  vacancy_id TEXT REFERENCES vacancies(id) ON DELETE SET NULL,
  start_date TEXT, created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE crm_notes (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE crm_tasks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  assignee_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL, due_at TEXT, done_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE outreach_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL, locale TEXT NOT NULL DEFAULT 'en',
  subject TEXT NOT NULL, body TEXT NOT NULL
);

CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, payload TEXT NOT NULL DEFAULT '{}',
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Learning --------------------------------------------------------------
CREATE TABLE learn_languages (
  code TEXT PRIMARY KEY, name TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE lessons (
  id TEXT PRIMARY KEY,                -- <lang>.<level>.<slug>
  language TEXT NOT NULL REFERENCES learn_languages(code),
  level TEXT NOT NULL, unit TEXT NOT NULL, position INTEGER NOT NULL,
  title TEXT NOT NULL, topic TEXT NOT NULL,
  content TEXT NOT NULL               -- JSON: {intro, vocab:[termIds], blocks, exercises, speaking}
);
CREATE TABLE glossary_terms (
  id TEXT PRIMARY KEY, category TEXT NOT NULL,
  en TEXT NOT NULL, pt TEXT NOT NULL, fr TEXT NOT NULL,
  definition_en TEXT, illustration TEXT
);
CREATE TABLE lesson_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  score INTEGER NOT NULL, completed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE flashcards (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  term_id TEXT NOT NULL REFERENCES glossary_terms(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  ease REAL NOT NULL DEFAULT 2.5, interval_days INTEGER NOT NULL DEFAULT 0, reps INTEGER NOT NULL DEFAULT 0,
  due_at TEXT NOT NULL,
  PRIMARY KEY (user_id, term_id, language)
);
CREATE TABLE recordings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT, file_id TEXT NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE activity (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE certificates (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL, level TEXT NOT NULL, code TEXT NOT NULL UNIQUE,
  issued_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (user_id, language, level)
);

-- Library ---------------------------------------------------------------
CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,                -- JSON {pt,en,fr}
  description TEXT NOT NULL DEFAULT '{}',
  category TEXT NOT NULL CHECK (category IN ('handbook','table','checklist','glossary','template','video','course')),
  level TEXT NOT NULL DEFAULT 'all',
  access TEXT NOT NULL DEFAULT 'free' CHECK (access IN ('free','premium','course')),
  course_language TEXT,
  current_version INTEGER NOT NULL DEFAULT 1,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT
);
CREATE TABLE material_versions (
  material_id TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  file_id TEXT NOT NULL REFERENCES files(id),
  notes TEXT, uploaded_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (material_id, version)
);
CREATE TABLE bookmarks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, material_id)
);
CREATE TABLE subscriptions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','premium')),
  updated_at TEXT
);

-- Platform --------------------------------------------------------------
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT, action TEXT NOT NULL, entity TEXT, entity_id TEXT,
  meta TEXT NOT NULL DEFAULT '{}', ip TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE job_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL, payload TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),
  attempts INTEGER NOT NULL DEFAULT 0, max_attempts INTEGER NOT NULL DEFAULT 5,
  run_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locked_at TEXT, last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE email_outbox (
  id TEXT PRIMARY KEY,
  to_email TEXT NOT NULL, subject TEXT NOT NULL, html TEXT NOT NULL, text TEXT NOT NULL,
  category TEXT NOT NULL,             -- transactional | cv_send | outreach
  unsubscribe_url TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','suppressed','failed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  sent_at TEXT
);
CREATE TABLE suppressions (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE settings (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_exp_user ON experiences(user_id);
CREATE INDEX idx_cert_user ON certifications(user_id);
CREATE INDEX idx_portfolio_user ON portfolio_items(user_id, sort);
CREATE INDEX idx_vac_company ON vacancies(company_id, status);
CREATE INDEX idx_sends_user ON sends(user_id, created_at);
CREATE INDEX idx_sends_company ON sends(company_id, created_at);
CREATE INDEX idx_notif_user ON notifications(user_id, created_at);
CREATE INDEX idx_queue_ready ON job_queue(status, run_at);
CREATE INDEX idx_audit_created ON audit_log(created_at);
CREATE INDEX idx_lessons_lang ON lessons(language, level, position);
