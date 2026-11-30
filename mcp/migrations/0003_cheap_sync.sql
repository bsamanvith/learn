-- Make the search-index sync cheap in D1 rows read.
-- content_fts has no index on `chapter`, so "DELETE FROM content_fts WHERE chapter = ?" scanned the whole
-- search index for every chapter re-indexed. content_rows maps each chapter to its FTS rowids, so a
-- re-index deletes by rowid instead. The index is rebuilt once after this migration.
CREATE TABLE content_rows (
  id      INTEGER PRIMARY KEY,   -- also the rowid of the matching content_fts row
  chapter TEXT NOT NULL
);
CREATE INDEX content_rows_chapter ON content_rows (chapter);
ALTER TABLE content_meta ADD COLUMN content_hash TEXT;
DELETE FROM content_fts;
DELETE FROM content_meta;
DELETE FROM graph_sync;
