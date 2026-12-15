-- GitGud: more games, skills and coaches.
-- Supabase -> SQL Editor -> New query -> paste ALL of this -> Run.
-- Run it AFTER admin-setup-all.sql. It is safe to run more than once.
-- When it works, the last line shows:  71 coach prices are set up

-- 1. Bookings can now be for any game key (letters and digits, 2-12 characters).
--    This finds and replaces the old "only Valorant, CS2 or LoL" rule.
do $$
declare
  c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.bookings'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%game%'
  loop
    execute format('alter table public.bookings drop constraint %I', c.conname);
  end loop;
end
$$;

alter table public.bookings add constraint bookings_game_check
  check (game ~ '^[A-Za-z0-9]{2,12}$');

-- 2. The database learns the price of every coach (prices you already set are kept).
--    The activity-log trigger is switched off for this, so the log is not flooded.
alter table public.trainer_prices disable trigger user;

insert into public.trainer_prices (trainer_id, price) values
  ('a1', 500),
  ('a2', 450),
  ('a3', 400),
  ('m1', 450),
  ('m2', 500),
  ('m3', 400),
  ('g1', 600),
  ('g2', 500),
  ('g3', 450),
  ('vu1', 450),
  ('vu2', 500),
  ('vp1', 450),
  ('vp2', 400),
  ('vt1', 550),
  ('vt2', 450),
  ('ln1', 500),
  ('ln2', 450),
  ('mc1', 500),
  ('mc2', 400),
  ('tf1', 450),
  ('tf2', 500),
  ('lm1', 450),
  ('lm2', 450),
  ('lv1', 400),
  ('lv2', 450),
  ('lj1', 500),
  ('lj2', 500),
  ('ca1', 450),
  ('ca2', 500),
  ('cm1', 400),
  ('cm2', 450),
  ('cg1', 600),
  ('cg2', 500),
  ('cu1', 450),
  ('cu2', 500),
  ('cp1', 450),
  ('cp2', 500),
  ('ct1', 550),
  ('ct2', 450),
  ('dl1', 400),
  ('dl2', 450),
  ('df1', 450),
  ('df2', 450),
  ('dt1', 500),
  ('dt2', 450),
  ('dd1', 500),
  ('dd2', 450),
  ('xa1', 400),
  ('xa2', 400),
  ('xm1', 450),
  ('xm2', 450),
  ('xp1', 400),
  ('xp2', 450),
  ('xt1', 500),
  ('xt2', 450),
  ('fb1', 400),
  ('fb2', 450),
  ('fa1', 400),
  ('fa2', 450),
  ('fe1', 450),
  ('fe2', 400),
  ('fr1', 450),
  ('fr2', 400),
  ('bm1', 350),
  ('bm2', 350),
  ('br1', 400),
  ('br2', 400),
  ('bt1', 400),
  ('bt2', 350),
  ('bi1', 350),
  ('bi2', 350)
on conflict (trainer_id) do nothing;

alter table public.trainer_prices enable trigger user;

-- 3. Tell Supabase to refresh, then show a clear result.
notify pgrst, 'reload schema';

select count(*) || ' coach prices are set up' as result from public.trainer_prices;
