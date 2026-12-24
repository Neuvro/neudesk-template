-- Pictures of live items (@neudesk-app/media), in the database bound as NEUDESK_DB, after @neudesk-app/content's
-- 0001_content.sql. The files are in the bucket bound as NEUDESK_MEDIA, under the picture's id.
CREATE TABLE IF NOT EXISTS nd_media (
  id     TEXT PRIMARY KEY CHECK (length(id) = 20 AND id NOT GLOB '*[^a-z0-9]*'),
  name   TEXT NOT NULL,
  hash   TEXT NOT NULL,                       -- of the file as it was sent
  bytes  INTEGER NOT NULL,
  width  INTEGER NOT NULL DEFAULT 0,          -- of its largest size
  height INTEGER NOT NULL DEFAULT 0,
  at     INTEGER NOT NULL,
  ready  INTEGER NOT NULL DEFAULT 0           -- 1 once every size is kept; 0 while it's made, and when it's to be removed
);
CREATE INDEX IF NOT EXISTS nd_media_unready ON nd_media (at) WHERE ready = 0;

-- Which published items name which picture. The database keeps it as items change, in the same transaction, so a picture
-- shows from the moment its item does and never before.
CREATE TABLE IF NOT EXISTS nd_media_shown (media TEXT NOT NULL, collection TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (media, collection, item)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS nd_media_shown_item ON nd_media_shown (collection, item);
CREATE TRIGGER IF NOT EXISTS nd_media_item_added AFTER INSERT ON nd_items
BEGIN
  INSERT OR IGNORE INTO nd_media_shown SELECT substr(value, 7, 20), new.collection, new.id FROM json_tree(new.data) WHERE type = 'text' AND value GLOB 'store:*';
END;
CREATE TRIGGER IF NOT EXISTS nd_media_item_changed AFTER UPDATE OF collection, id, data ON nd_items
BEGIN
  DELETE FROM nd_media_shown WHERE collection = old.collection AND item = old.id;
  INSERT OR IGNORE INTO nd_media_shown SELECT substr(value, 7, 20), new.collection, new.id FROM json_tree(new.data) WHERE type = 'text' AND value GLOB 'store:*';
END;
CREATE TRIGGER IF NOT EXISTS nd_media_item_removed AFTER DELETE ON nd_items
BEGIN
  DELETE FROM nd_media_shown WHERE collection = old.collection AND item = old.id;
END;
INSERT OR IGNORE INTO nd_media_shown SELECT substr(j.value, 7, 20), i.collection, i.id FROM nd_items AS i, json_tree(i.data) AS j WHERE j.type = 'text' AND j.value GLOB 'store:*';
