-- 0010_batch_c.sql — add the "done" lead status.
-- Must be its own migration: a new enum value can't be USED in the same
-- transaction that adds it, and the runner wraps each file in one transaction.
alter type lead_status add value if not exists 'done';
