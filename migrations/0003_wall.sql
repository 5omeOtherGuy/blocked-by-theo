-- Entries are verified through X's API at sign-in, not self-reported: name things accordingly.
ALTER TABLE reports RENAME TO wall;
ALTER TABLE wall RENAME COLUMN reported TO added;
DROP INDEX IF EXISTS reports_expiry;
CREATE INDEX wall_expiry ON wall(expires);
