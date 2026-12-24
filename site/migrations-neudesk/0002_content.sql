-- Live collections (@neudesk-app/content): the items Neudesk published, as the site's pages read them. In the database
-- bound as NEUDESK_DB, after @neudesk-app/worker's 0003_neudesk.sql. Only a signed release writes here.
CREATE TABLE IF NOT EXISTS nd_items (
  collection TEXT NOT NULL CHECK (length(collection) BETWEEN 1 AND 80),
  id         TEXT NOT NULL CHECK (length(id) BETWEEN 1 AND 200),
  slug       TEXT CHECK (length(slug) BETWEEN 1 AND 400),                -- its part of the address; none when it has no page
  title      TEXT NOT NULL DEFAULT '',
  day        TEXT NOT NULL DEFAULT '',                                   -- its date, year first; empty when it has none
  type       TEXT,                                                       -- the one field its lists are narrowed by most
  place      REAL,                                                       -- where a person put it, in a list arranged by hand
  data       TEXT NOT NULL CHECK (json_type(data) = 'object'),           -- every value, as the item's file would have it
  release    INTEGER NOT NULL,
  PRIMARY KEY (collection, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS nd_items_slug ON nd_items (collection, slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS nd_items_day ON nd_items (collection, day DESC, id DESC);
CREATE INDEX IF NOT EXISTS nd_items_type ON nd_items (collection, type, day DESC, id DESC) WHERE type IS NOT NULL;
CREATE INDEX IF NOT EXISTS nd_items_place ON nd_items (collection, place, id) WHERE place IS NOT NULL;

-- The addresses items had before, so an old link leads to where the item is now. The database keeps them as items change or
-- are taken off the site. The last item to have had an address keeps it, and an item that has it now always comes first.
CREATE TABLE IF NOT EXISTS nd_moved (collection TEXT NOT NULL, slug TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (collection, slug)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS nd_items_moved AFTER UPDATE OF slug ON nd_items WHEN old.slug IS NOT NULL AND new.slug IS NOT old.slug
BEGIN
  INSERT OR REPLACE INTO nd_moved (collection, slug, item) VALUES (old.collection, old.slug, old.id);
END;
CREATE TRIGGER IF NOT EXISTS nd_items_left AFTER DELETE ON nd_items WHEN old.slug IS NOT NULL
BEGIN
  INSERT OR REPLACE INTO nd_moved (collection, slug, item) VALUES (old.collection, old.slug, old.id);
END;

-- Each release, once. `hash` is what was sent, so Neudesk can tell its own release from another after an answer was lost.
CREATE TABLE IF NOT EXISTS nd_releases (n INTEGER PRIMARY KEY, at INTEGER NOT NULL, hash TEXT NOT NULL);

-- One row. `writing` is 1 only inside a release's own transaction. `forgotten` is the last release whose cached pages the
-- site let go of.
CREATE TABLE IF NOT EXISTS nd_state (one INTEGER PRIMARY KEY CHECK (one = 1), writing INTEGER NOT NULL DEFAULT 0, forgotten INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO nd_state (one) VALUES (1);

-- Items changed here by anything but a release. The next release stops until Neudesk has shown them to a person.
CREATE TABLE IF NOT EXISTS nd_by_hand (n INTEGER PRIMARY KEY, collection TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS nd_items_added AFTER INSERT ON nd_items WHEN (SELECT writing FROM nd_state) IS NOT 1
BEGIN
  INSERT INTO nd_by_hand (collection, id, at) VALUES (new.collection, new.id, unixepoch() * 1000);
END;
CREATE TRIGGER IF NOT EXISTS nd_items_changed AFTER UPDATE ON nd_items WHEN (SELECT writing FROM nd_state) IS NOT 1
BEGIN
  INSERT INTO nd_by_hand (collection, id, at) VALUES (old.collection, old.id, unixepoch() * 1000);
END;
CREATE TRIGGER IF NOT EXISTS nd_items_removed AFTER DELETE ON nd_items WHEN (SELECT writing FROM nd_state) IS NOT 1
BEGIN
  INSERT INTO nd_by_hand (collection, id, at) VALUES (old.collection, old.id, unixepoch() * 1000);
END;
