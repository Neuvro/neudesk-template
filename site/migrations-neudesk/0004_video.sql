-- Videos of live items (@neudesk-app/media), after 0001_media.sql. One arrives in parts, so an upload that broke off
-- carries on where it was. Once every part is here the video is a row of nd_media, shown by the same rule as a picture.
CREATE TABLE IF NOT EXISTS nd_media_upload (
  id     TEXT PRIMARY KEY CHECK (length(id) = 20 AND id NOT GLOB '*[^a-z0-9]*'),
  upload TEXT NOT NULL,                       -- the bucket's own name for it
  name   TEXT NOT NULL,
  hash   TEXT NOT NULL,                       -- what tells this file from another: its size, its start and its end
  bytes  INTEGER NOT NULL,
  at     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nd_media_upload_at ON nd_media_upload (at);
CREATE TABLE IF NOT EXISTS nd_media_part (id TEXT NOT NULL, n INTEGER NOT NULL, etag TEXT NOT NULL, PRIMARY KEY (id, n)) WITHOUT ROWID;
