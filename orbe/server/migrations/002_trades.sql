-- Trades become configuration, not a database constraint (see the extensible trades model).
-- Launch trades: welder, pipefitter, boilermaker, metalworker. 'fabricator' is renamed 'metalworker'.
-- The application validates the trade against server/lib/domain.js.
CREATE TABLE profiles_new (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT, phone TEXT, nationality TEXT, country TEXT, city TEXT,
  trade TEXT,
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
INSERT INTO profiles_new SELECT * FROM profiles;
DROP TABLE profiles;
ALTER TABLE profiles_new RENAME TO profiles;
UPDATE profiles SET trade = 'metalworker' WHERE trade = 'fabricator';
UPDATE vacancies SET trade = 'metalworker' WHERE trade = 'fabricator';
