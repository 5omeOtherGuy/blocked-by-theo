CREATE TABLE sessions (
  key_hash TEXT PRIMARY KEY,
  expires INTEGER NOT NULL,
  state TEXT,
  verifier TEXT,
  account TEXT,
  handle TEXT,
  connected INTEGER
);
CREATE INDEX sessions_expiry ON sessions(expires);

CREATE TABLE reports (
  account TEXT PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL COLLATE NOCASE,
  reported INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX reports_expiry ON reports(expires);
