-- The short-lived session keeps the photo for a member who removes and rejoins.
ALTER TABLE sessions ADD COLUMN avatar TEXT;
ALTER TABLE wall ADD COLUMN avatar TEXT;
