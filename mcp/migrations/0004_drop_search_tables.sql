-- Lesson search moved out of the database: the site publishes graph/search/<subject>.json and the
-- Worker searches it in memory. The copy of lesson text and its sync bookkeeping go away, so D1 holds
-- only learner data.
DROP TABLE IF EXISTS content_fts;
DROP TABLE IF EXISTS content_rows;
DROP TABLE IF EXISTS content_meta;
DROP TABLE IF EXISTS graph_sync;
