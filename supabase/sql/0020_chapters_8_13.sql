-- Chapters 8 to 13: every table that limited a chapter number to 1-7 now allows 1-13.
-- Run after 0011_checkin_vault.sql. Safe to run more than once. No rows are changed.

DO $$
DECLARE
  names text[] := ARRAY[
    'chapter_scores', 'chapter_content', 'chapter_videos', 'chapter_video_completions',
    'video_completions', 'homework', 'chapter_self_checks', 'mistakes'
  ];
  n text;
  tbl regclass;
  c record;
BEGIN
  FOREACH n IN ARRAY names LOOP
    tbl := to_regclass('public.' || n);
    CONTINUE WHEN tbl IS NULL;

    -- Drop the old checks, whatever they were named: "chapter <= 7" and "ch[1-7]-".
    FOR c IN
      SELECT conname FROM pg_constraint
      WHERE conrelid = tbl AND contype = 'c'
        AND (pg_get_constraintdef(oid) ~ 'chapter <= 7'
          OR pg_get_constraintdef(oid) LIKE '%ch[1-7]-%')
    LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', tbl, c.conname);
    END LOOP;

    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = n AND column_name = 'chapter') THEN
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', tbl, n || '_chapter_range');
      EXECUTE format(
        'ALTER TABLE %s ADD CONSTRAINT %I CHECK (chapter IS NULL OR chapter BETWEEN 1 AND 13)',
        tbl, n || '_chapter_range');
    END IF;
  END LOOP;
END $$;

ALTER TABLE public.chapter_self_checks
  DROP CONSTRAINT IF EXISTS chapter_self_checks_objective_id_format;
ALTER TABLE public.chapter_self_checks
  ADD CONSTRAINT chapter_self_checks_objective_id_format
  CHECK (objective_id ~ '^ch([1-9]|1[0-3])-[a-z0-9-]{1,40}$');

NOTIFY pgrst, 'reload schema';
