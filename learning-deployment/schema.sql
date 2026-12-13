-- Per-client Learning Studio D1 database. Run once on a new database.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS courses(id TEXT PRIMARY KEY, revision INTEGER NOT NULL, config TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS learners(id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS invites(hash TEXT PRIMARY KEY, course_id TEXT NOT NULL REFERENCES courses(id), email TEXT NOT NULL, expires_at INTEGER NOT NULL, redeemed_at INTEGER);
CREATE TABLE IF NOT EXISTS enrollments(learner_id TEXT NOT NULL REFERENCES learners(id), course_id TEXT NOT NULL REFERENCES courses(id), revision INTEGER NOT NULL, PRIMARY KEY(learner_id,course_id,revision));
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, learner_id TEXT NOT NULL REFERENCES learners(id), expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(learner_id TEXT NOT NULL REFERENCES learners(id),course_id TEXT NOT NULL,revision INTEGER NOT NULL,unit INTEGER NOT NULL,attempt INTEGER NOT NULL,score INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(learner_id,course_id,revision,unit,attempt));
CREATE TABLE IF NOT EXISTS certificates(id TEXT PRIMARY KEY,learner_id TEXT NOT NULL REFERENCES learners(id),course_id TEXT NOT NULL,revision INTEGER NOT NULL,learner_name TEXT NOT NULL,course_title TEXT NOT NULL,issuer TEXT NOT NULL,issued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,revoked INTEGER NOT NULL DEFAULT 0, UNIQUE(learner_id,course_id,revision));
