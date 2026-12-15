CREATE TABLE players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_hash TEXT NOT NULL UNIQUE,
  tokens INTEGER NOT NULL DEFAULT 0,
  rounds INTEGER NOT NULL DEFAULT 0,
  seen INTEGER NOT NULL,
  active_key TEXT,
  jobs TEXT,
  started INTEGER,
  prize INTEGER
);
--> statement-breakpoint
CREATE INDEX players_scores ON players (tokens DESC, id ASC);
--> statement-breakpoint
CREATE INDEX players_presence ON players (seen DESC);
--> statement-breakpoint
CREATE TABLE rewards_ledger (
  round_key TEXT PRIMARY KEY NOT NULL,
  player_id INTEGER NOT NULL REFERENCES players(id),
  jobs TEXT NOT NULL,
  started INTEGER NOT NULL,
  finished INTEGER NOT NULL,
  amount INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX player_history ON rewards_ledger (player_id, finished DESC);
