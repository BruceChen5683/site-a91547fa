CREATE TABLE shipsite_contact_messages (id INTEGER PRIMARY KEY, topic TEXT NOT NULL CHECK(topic IN ('broken_link','missing_channel','privacy')), message TEXT NOT NULL CHECK(length(message) BETWEEN 1 AND 1000), created_at INTEGER NOT NULL DEFAULT (unixepoch()));
CREATE INDEX contact_created ON shipsite_contact_messages(created_at);
CREATE TABLE contact_rate_windows (window_start INTEGER NOT NULL, scope_key TEXT NOT NULL, attempts INTEGER NOT NULL CHECK(attempts >= 0), PRIMARY KEY(window_start,scope_key)) WITHOUT ROWID;
