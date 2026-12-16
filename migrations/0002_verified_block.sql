-- Result of the server-side block check made at sign-in: 1 blocked, 0 not blocked, NULL unknown.
ALTER TABLE sessions ADD COLUMN blocked INTEGER;
