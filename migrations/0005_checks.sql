-- Last X block check per account, reused for 10 minutes so repeated sign-ins don't spend
-- X API credits. Only definite answers are stored.
CREATE TABLE checks (account TEXT PRIMARY KEY, blocked INTEGER NOT NULL, checked INTEGER NOT NULL);
