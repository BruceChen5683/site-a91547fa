-- Keep legacy insert columns available while the old Worker serves traffic.
CREATE TABLE contact_inbox (
  id TEXT PRIMARY KEY, path TEXT NOT NULL DEFAULT '/contact/', payload TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL,
  topic TEXT, message TEXT
);
INSERT INTO contact_inbox(id,payload,created_at)
SELECT printf('msg_%016x',id),json_object('name','','email','','topic',topic,'message',message),strftime('%Y-%m-%dT%H:%M:%fZ',created_at,'unixepoch') FROM shipsite_contact_messages;
DROP TABLE shipsite_contact_messages;
ALTER TABLE contact_inbox RENAME TO shipsite_contact_messages;
CREATE INDEX contact_created ON shipsite_contact_messages(created_at);
CREATE TRIGGER legacy_contact AFTER INSERT ON shipsite_contact_messages WHEN NEW.payload='{}'
BEGIN
 UPDATE shipsite_contact_messages SET payload=json_object('name','','email','','topic',NEW.topic,'message',NEW.message), created_at=strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at,'unixepoch') WHERE id=NEW.id;
END;
