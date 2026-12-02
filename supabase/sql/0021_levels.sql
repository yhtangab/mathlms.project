-- Levels: profile pictures can now be unlocked by level, not only bought.
-- This file replaces equip_cosmetics() from 0018_shop_avatars.sql with one extra rule: an avatar
-- listed under "avatars" in the student's published unlocks may be equipped.
-- Run after 0018. Safe to run more than once.
-- If 0018 is ever run again, run this file again straight after it.

CREATE OR REPLACE FUNCTION public.equip_cosmetics(
  _avatar text, _frame text, _title text, _title2 text
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  sid uuid;
  unlocked jsonb;
  owned text[];
  current_avatar text;
BEGIN
  SELECT id INTO sid FROM public.students WHERE user_id = auth.uid();
  IF sid IS NULL THEN
    RAISE EXCEPTION 'Your account is not linked to a student record';
  END IF;
  IF _avatar IS NULL OR _avatar !~ '^avatar-[a-z0-9-]{1,40}$' THEN
    RAISE EXCEPTION 'Choose an avatar';
  END IF;
  IF _title IS NOT NULL AND _title = _title2 THEN
    RAISE EXCEPTION 'Choose two different titles';
  END IF;
  SELECT payload -> 'unlocks' INTO unlocked FROM public.game_snapshots WHERE student_id = sid;
  SELECT avatar_id INTO current_avatar FROM public.student_cosmetics WHERE student_id = sid;
  SELECT coalesce(array_agg(g), ARRAY[]::text[]) INTO owned
  FROM public.shop_purchases p
  JOIN public.shop_items i ON i.id = p.item_id
  CROSS JOIN LATERAL unnest(i.grants) AS g
  WHERE p.student_id = sid;
  IF _avatar NOT IN ('avatar-owl', 'avatar-shiba', 'avatar-fox', 'avatar-cat')
     AND NOT (_avatar = ANY (owned))
     AND NOT coalesce((unlocked -> 'avatars') ? _avatar, false)
     AND _avatar IS DISTINCT FROM current_avatar THEN
    RAISE EXCEPTION 'That profile picture is still locked';
  END IF;
  IF _frame IS NOT NULL AND _frame <> 'frame-default'
     AND NOT coalesce((unlocked -> 'frames') ? _frame, false)
     AND NOT (_frame = ANY (owned)) THEN
    RAISE EXCEPTION 'That frame is still locked';
  END IF;
  IF _title IS NOT NULL
     AND NOT coalesce((unlocked -> 'titles') ? _title, false)
     AND NOT (_title = ANY (owned)) THEN
    RAISE EXCEPTION 'That title is still locked';
  END IF;
  IF _title2 IS NOT NULL
     AND NOT coalesce((unlocked -> 'titles') ? _title2, false)
     AND NOT (_title2 = ANY (owned)) THEN
    RAISE EXCEPTION 'That title is still locked';
  END IF;
  INSERT INTO public.student_cosmetics (
    student_id, avatar_id, frame_id, title_id, title_id_2, updated_at
  )
  VALUES (sid, _avatar, nullif(_frame, 'frame-default'), _title, _title2, now())
  ON CONFLICT (student_id) DO UPDATE SET
    avatar_id = EXCLUDED.avatar_id,
    frame_id = EXCLUDED.frame_id,
    title_id = EXCLUDED.title_id,
    title_id_2 = EXCLUDED.title_id_2,
    updated_at = now();
END $$;
REVOKE ALL ON FUNCTION public.equip_cosmetics(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.equip_cosmetics(text, text, text, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
