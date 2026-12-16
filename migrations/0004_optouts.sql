-- Blocked accounts join the wall automatically at sign-in. Anyone who removes themselves is
-- remembered here (X account ID only) so signing in again doesn't re-add them.
CREATE TABLE optouts (account TEXT PRIMARY KEY);
