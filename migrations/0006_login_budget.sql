-- One row per UTC day, shared by all Cloudflare locations. No identifiers.
CREATE TABLE login_budget (
  day INTEGER PRIMARY KEY,
  minute INTEGER NOT NULL,
  in_minute INTEGER NOT NULL,
  in_day INTEGER NOT NULL
);
CREATE INDEX checks_expiry ON checks(checked);
CREATE INDEX wall_order ON wall(added DESC);
