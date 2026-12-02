-- Card gacha: the 30 album cards, every draw, and the function that draws.
-- New feature, so it has its own file. Run after 0018_shop_avatars.sql.
-- Safe to run more than once. A price the teacher has changed is left alone.
--
-- IMPORTANT: this file replaces coin_balance() and the student_coin_totals view from
-- 0018_shop_avatars.sql so that draws cost Math Coins. If 0018 is ever run again, run this
-- file again straight after it, or draws become free.

-- 1. Settings: one switch and one price, on the existing one-row settings table.
ALTER TABLE public.system_config
  ADD COLUMN IF NOT EXISTS gacha_open boolean NOT NULL DEFAULT true;
ALTER TABLE public.system_config
  ADD COLUMN IF NOT EXISTS gacha_price integer NOT NULL DEFAULT 2;
ALTER TABLE public.system_config DROP CONSTRAINT IF EXISTS system_config_gacha_price_check;
ALTER TABLE public.system_config
  ADD CONSTRAINT system_config_gacha_price_check CHECK (gacha_price BETWEEN 1 AND 100);

-- 2. The cards. Names, stories and drawings live in the app (src/lib/gamification/cards.ts);
--    the database only needs to know which ids exist and how rare each one is.
CREATE TABLE IF NOT EXISTS public.gacha_cards (
  id text PRIMARY KEY CHECK (id ~ '^card-[a-z0-9-]{1,40}$'),
  rarity text NOT NULL CHECK (rarity IN ('R', 'SR', 'SSR')),
  position integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
GRANT SELECT, UPDATE ON public.gacha_cards TO authenticated;
GRANT ALL ON public.gacha_cards TO service_role;
ALTER TABLE public.gacha_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS gacha_cards_read ON public.gacha_cards;
CREATE POLICY gacha_cards_read ON public.gacha_cards FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS gacha_cards_teacher_update ON public.gacha_cards;
CREATE POLICY gacha_cards_teacher_update ON public.gacha_cards FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'teacher')) WITH CHECK (public.has_role(auth.uid(), 'teacher'));

INSERT INTO public.gacha_cards (id, rarity, position) VALUES
  ('card-euclid', 'SSR', 1),
  ('card-archimedes', 'SSR', 2),
  ('card-gauss', 'SSR', 3),
  ('card-f-pythagoras', 'SSR', 4),
  ('card-f-difference-of-squares', 'SSR', 5),
  ('card-pythagoras', 'SR', 6),
  ('card-al-khwarizmi', 'SR', 7),
  ('card-descartes', 'SR', 8),
  ('card-euler', 'SR', 9),
  ('card-liu-hui', 'SR', 10),
  ('card-f-perfect-square', 'SR', 11),
  ('card-f-triangle-sum', 'SR', 12),
  ('card-f-polygon-sum', 'SR', 13),
  ('card-f-trig', 'SR', 14),
  ('card-f-percentage-error', 'SR', 15),
  ('card-thales', 'R', 16),
  ('card-eratosthenes', 'R', 17),
  ('card-zu-chongzhi', 'R', 18),
  ('card-fibonacci', 'R', 19),
  ('card-pascal', 'R', 20),
  ('card-hypatia', 'R', 21),
  ('card-nightingale', 'R', 22),
  ('card-ramanujan', 'R', 23),
  ('card-f-distributive', 'R', 24),
  ('card-f-similar', 'R', 25),
  ('card-f-circle-area', 'R', 26),
  ('card-f-parallel', 'R', 27),
  ('card-f-exterior', 'R', 28),
  ('card-f-simultaneous', 'R', 29),
  ('card-f-ratio', 'R', 30)
ON CONFLICT (id) DO NOTHING;

-- 3. Every draw. Students cannot insert here; only draw_gacha() can.
CREATE TABLE IF NOT EXISTS public.gacha_draws (
  seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  card_id text NOT NULL REFERENCES public.gacha_cards(id) ON DELETE RESTRICT,
  rarity text NOT NULL CHECK (rarity IN ('R', 'SR', 'SSR')),
  price integer NOT NULL CHECK (price >= 0),
  batch_id uuid NOT NULL,
  drawn_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gacha_draws_student_idx ON public.gacha_draws (student_id, seq);
GRANT SELECT ON public.gacha_draws TO authenticated;
GRANT ALL ON public.gacha_draws TO service_role;
ALTER TABLE public.gacha_draws ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS gacha_draws_read ON public.gacha_draws;
CREATE POLICY gacha_draws_read ON public.gacha_draws FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id
    AND (s.user_id = auth.uid() OR public.has_role(auth.uid(), 'teacher'))));

-- 4. Coin totals: the same as 0018, plus what was spent on draws (new last column).
CREATE OR REPLACE VIEW public.student_coin_totals WITH (security_invoker = true) AS
SELECT
  s.id AS student_id,
  coalesce((SELECT sum(m.marks) FROM public.daily_marks m WHERE m.student_id = s.id), 0)::integer AS daily_earned,
  (SELECT count(*) FROM public.chapter_video_completions v WHERE v.student_id = s.id)::integer AS video_earned,
  coalesce((SELECT sum(r.cost) FROM public.reward_redemptions r WHERE r.student_id = s.id AND r.status <> 'rejected'), 0)::integer AS spent,
  coalesce((SELECT sum(g.mc) FROM public.game_rewards g WHERE g.student_id = s.id), 0)::integer AS reward_earned,
  ((SELECT count(*) FROM public.daily_checkins c WHERE c.student_id = s.id) / 5)::integer AS checkin_earned,
  coalesce((SELECT sum(p.price) FROM public.shop_purchases p WHERE p.student_id = s.id), 0)::integer AS shop_spent,
  coalesce((SELECT sum(d.price) FROM public.gacha_draws d WHERE d.student_id = s.id), 0)::integer AS gacha_spent
FROM public.students s;
GRANT SELECT ON public.student_coin_totals TO authenticated;

CREATE OR REPLACE FUNCTION public.coin_balance(_student_id uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (
    coalesce((SELECT sum(marks) FROM public.daily_marks WHERE student_id = _student_id), 0)
    + (SELECT count(*) FROM public.chapter_video_completions WHERE student_id = _student_id)
    + coalesce((SELECT sum(mc) FROM public.game_rewards WHERE student_id = _student_id), 0)
    + (SELECT count(*) FROM public.daily_checkins WHERE student_id = _student_id) / 5
    - coalesce((SELECT sum(cost) FROM public.reward_redemptions WHERE student_id = _student_id AND status <> 'rejected'), 0)
    - coalesce((SELECT sum(price) FROM public.shop_purchases WHERE student_id = _student_id), 0)
    - coalesce((SELECT sum(price) FROM public.gacha_draws WHERE student_id = _student_id), 0)
  )::integer
$$;
REVOKE ALL ON FUNCTION public.coin_balance(uuid) FROM PUBLIC, anon, authenticated;

-- 5. The draw. The numbers match GACHA_RULES and RARITY_INFO in src/lib/gamification/cards.ts:
--    SSR 3 in 100, SR 17 in 100, R 80 in 100; SR or better after 9 plain draws in a row; SSR
--    after 39 draws without one; the fifth card of a 5-draw is SR or better if the first four
--    were all R.
CREATE OR REPLACE FUNCTION public.draw_gacha(_count integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  sid uuid;
  is_open boolean;
  unit_price integer;
  balance integer;
  since_sr integer;
  since_ssr integer;
  roll double precision;
  rar text;
  picked text;
  fresh boolean;
  got_sr boolean := false;
  batch uuid := gen_random_uuid();
  result jsonb := '[]'::jsonb;
BEGIN
  IF _count IS NULL OR _count NOT IN (1, 5) THEN
    RAISE EXCEPTION 'Draw 1 or 5 cards at a time';
  END IF;
  -- Locking the student row makes two draws at the same moment wait for each other.
  SELECT id INTO sid FROM public.students WHERE user_id = auth.uid() FOR UPDATE;
  IF sid IS NULL THEN
    RAISE EXCEPTION 'Your account is not linked to a student record yet';
  END IF;
  SELECT gacha_open, gacha_price INTO is_open, unit_price FROM public.system_config WHERE id;
  IF unit_price IS NULL THEN
    RAISE EXCEPTION 'Card draws are not set up yet';
  END IF;
  IF NOT is_open THEN
    RAISE EXCEPTION 'The card deck is closed right now';
  END IF;
  balance := public.coin_balance(sid);
  IF balance < unit_price * _count THEN
    RAISE EXCEPTION 'Not enough Math Coins: you have %, this draw costs %', balance, unit_price * _count;
  END IF;

  SELECT count(*) INTO since_ssr FROM public.gacha_draws d
  WHERE d.student_id = sid
    AND d.seq > coalesce((SELECT max(x.seq) FROM public.gacha_draws x
                          WHERE x.student_id = sid AND x.rarity = 'SSR'), 0);
  SELECT count(*) INTO since_sr FROM public.gacha_draws d
  WHERE d.student_id = sid
    AND d.seq > coalesce((SELECT max(x.seq) FROM public.gacha_draws x
                          WHERE x.student_id = sid AND x.rarity IN ('SR', 'SSR')), 0);

  FOR i IN 1.._count LOOP
    roll := random();
    IF since_ssr >= 39 OR roll < 0.03 THEN
      rar := 'SSR';
    ELSIF since_sr >= 9 OR roll < 0.20 OR (_count = 5 AND i = 5 AND NOT got_sr) THEN
      rar := 'SR';
    ELSE
      rar := 'R';
    END IF;
    SELECT c.id INTO picked FROM public.gacha_cards c
    WHERE c.rarity = rar AND c.active ORDER BY random() LIMIT 1;
    IF picked IS NULL THEN
      RAISE EXCEPTION 'No % cards are available right now', rar;
    END IF;
    fresh := NOT EXISTS (
      SELECT 1 FROM public.gacha_draws d WHERE d.student_id = sid AND d.card_id = picked
    );
    INSERT INTO public.gacha_draws (student_id, card_id, rarity, price, batch_id)
    VALUES (sid, picked, rar, unit_price, batch);
    since_ssr := CASE WHEN rar = 'SSR' THEN 0 ELSE since_ssr + 1 END;
    since_sr := CASE WHEN rar = 'R' THEN since_sr + 1 ELSE 0 END;
    IF rar <> 'R' THEN
      got_sr := true;
    END IF;
    result := result || jsonb_build_object('card_id', picked, 'rarity', rar, 'is_new', fresh);
  END LOOP;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.draw_gacha(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.draw_gacha(integer) TO authenticated;

NOTIFY pgrst, 'reload schema';
