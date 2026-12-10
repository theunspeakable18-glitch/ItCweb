-- GitGud admin setup, part 3: transactions, booking tools and an activity log.
-- Run this AFTER admin-setup.sql and admin-setup-2.sql.
-- SQL Editor -> New query -> paste all -> Run. It is safe to run more than once.

-- =====================================================================
-- 1. The database knows every coach's price
--    (these are the same default prices as booking.js; prices you already saved are kept)
-- =====================================================================
insert into public.trainer_prices (trainer_id, price) values
  ('a1', 500), ('a2', 450), ('a3', 400),
  ('m1', 450), ('m2', 500), ('m3', 400),
  ('g1', 600), ('g2', 450), ('g3', 450),
  ('ca1', 450), ('ca2', 500),
  ('cm1', 400), ('cm2', 450),
  ('cg1', 600), ('cg2', 500),
  ('ln1', 500), ('ln2', 450),
  ('mc1', 500), ('mc2', 400),
  ('tf1', 450), ('tf2', 500)
on conflict (trainer_id) do nothing;

-- =====================================================================
-- 2. Transactions: one row for every booking, kept even after a cancel
-- =====================================================================
create table if not exists public.transactions (
  id            bigint generated always as identity primary key,
  booking_id    bigint,                                   -- no link, so the row stays when the booking is deleted
  user_id       uuid references auth.users (id) on delete set null,
  username      text,                                     -- the name at the time of booking
  game          text not null,
  skill         text not null,
  trainer_id    text not null,
  session_date  date not null,
  session_hour  smallint not null,
  amount        integer not null check (amount between 0 and 1000000),
  status        text not null default 'confirmed' check (status in ('confirmed', 'cancelled', 'refunded')),
  created_at    timestamptz not null default now()
);

create index if not exists transactions_user_idx on public.transactions (user_id);
create index if not exists transactions_booking_idx on public.transactions (booking_id);

alter table public.transactions enable row level security;

-- People can read only their own transactions. Nobody can write to the table directly:
-- the triggers below and the admin functions do all the writing.
drop policy if exists "transactions: read your own" on public.transactions;
create policy "transactions: read your own"
  on public.transactions for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.transactions from anon, authenticated;
grant select on public.transactions to authenticated;

-- Fill in the bookings that already exist (uses today's prices, the old prices are not known)
insert into public.transactions (booking_id, user_id, username, game, skill, trainer_id, session_date, session_hour, amount, created_at)
select b.id, b.user_id, p.username, b.game, b.skill, b.trainer_id, b.date, b.hour,
       coalesce(tp.price, 0), b.created_at
from public.bookings b
left join public.profiles p on p.id = b.user_id
left join public.trainer_prices tp on tp.trainer_id = b.trainer_id
where not exists (select 1 from public.transactions t where t.booking_id = b.id);

-- A new booking writes its transaction, with the coach's price at that moment
create or replace function public.record_transaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.transactions
    (booking_id, user_id, username, game, skill, trainer_id, session_date, session_hour, amount)
  values (
    new.id,
    new.user_id,
    (select p.username from public.profiles p where p.id = new.user_id),
    new.game, new.skill, new.trainer_id, new.date, new.hour,
    coalesce((select tp.price from public.trainer_prices tp where tp.trainer_id = new.trainer_id), 0)
  );
  return new;
end;
$$;

drop trigger if exists bookings_record_transaction on public.bookings;
create trigger bookings_record_transaction
  after insert on public.bookings
  for each row execute function public.record_transaction();

-- A cancelled booking marks its transaction as cancelled (the row stays)
create or replace function public.close_transaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.transactions
    set status = 'cancelled'
    where booking_id = old.id and status = 'confirmed';
  return old;
end;
$$;

drop trigger if exists bookings_close_transaction on public.bookings;
create trigger bookings_close_transaction
  after delete on public.bookings
  for each row execute function public.close_transaction();

-- =====================================================================
-- 3. Admin activity log: who changed what. Nobody can read or write it directly.
-- =====================================================================
create table if not exists public.admin_log (
  id          bigint generated always as identity primary key,
  admin_id    uuid references auth.users (id) on delete set null,
  admin_name  text,
  action      text not null,
  detail      text,
  created_at  timestamptz not null default now()
);

alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;

-- Used only by the admin functions below
create or replace function public.log_admin(action text, detail text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.admin_log (admin_id, admin_name, action, detail)
  values (
    (select auth.uid()),
    (select p.username from public.profiles p where p.id = (select auth.uid())),
    action,
    detail
  );
$$;

revoke all on function public.log_admin(text, text) from public, anon, authenticated;

-- Price and on/off changes made on the Coaches tab are logged too
create or replace function public.log_price_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.log_admin('price', new.trainer_id || ' set to ' || new.price);
  elsif new.price is distinct from old.price or new.active is distinct from old.active then
    perform public.log_admin('price',
      new.trainer_id || ': price ' || old.price || ' to ' || new.price ||
      case when new.active then ', taking bookings' else ', switched off' end);
  end if;
  return new;
end;
$$;

drop trigger if exists trainer_prices_log on public.trainer_prices;
create trigger trainer_prices_log
  after insert or update on public.trainer_prices
  for each row execute function public.log_price_change();

-- =====================================================================
-- 4. Admin functions. Each one checks is_admin() itself, on the server.
-- =====================================================================

-- Every transaction
create or replace function public.admin_list_transactions()
returns table (id bigint, booking_id bigint, username text, game text, skill text, trainer_id text,
               session_date date, session_hour smallint, amount integer, status text,
               created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;

  return query
    select t.id, t.booking_id, t.username, t.game, t.skill, t.trainer_id,
           t.session_date, t.session_hour, t.amount, t.status, t.created_at
    from public.transactions t
    order by t.created_at desc, t.id desc;
end;
$$;

-- Correct an amount, or mark a transaction as confirmed or refunded
-- (a cancelled transaction keeps its cancelled status)
create or replace function public.admin_set_transaction(tx_id bigint, new_amount integer, new_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;
  if new_amount is null or new_amount < 0 or new_amount > 1000000 then
    raise exception 'The amount must be between 0 and 1000000.';
  end if;
  if new_status not in ('confirmed', 'refunded') then
    raise exception 'The status must be confirmed or refunded.';
  end if;

  update public.transactions
    set amount = new_amount,
        status = case when status = 'cancelled' then status else new_status end
    where id = tx_id;

  perform public.log_admin('transaction',
    'Transaction ' || tx_id || ' set to ' || new_amount || ' (' || new_status || ')');
end;
$$;

-- Move a session to another day, time or coach
create or replace function public.admin_update_booking(target_booking bigint, new_date date, new_hour smallint, new_trainer text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;
  if new_hour < 0 or new_hour > 23 then
    raise exception 'The hour must be between 0 and 23.';
  end if;
  if not exists (select 1 from public.bookings where id = target_booking) then
    raise exception 'Booking not found.';
  end if;

  -- the database refuses this if that coach already has a session at that time
  update public.bookings
    set date = new_date, hour = new_hour, trainer_id = new_trainer
    where id = target_booking;

  update public.transactions
    set session_date = new_date, session_hour = new_hour, trainer_id = new_trainer
    where booking_id = target_booking;

  perform public.log_admin('move booking',
    'Booking ' || target_booking || ' moved to ' || new_date || ' at ' || new_hour || ':00 with ' || new_trainer);
end;
$$;

-- Add a booking for someone (for example a walk-in)
create or replace function public.admin_create_booking(target_user uuid, new_game text, new_skill text,
                                                       new_trainer text, new_date date, new_hour smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;
  if not exists (select 1 from public.profiles where id = target_user) then
    raise exception 'User not found.';
  end if;

  -- the normal booking rules still apply (not in the past, coach must be on, 10 sessions)
  insert into public.bookings (user_id, game, skill, trainer_id, date, hour)
  values (target_user, new_game, new_skill, new_trainer, new_date, new_hour);

  perform public.log_admin('add booking',
    coalesce((select p.username from public.profiles p where p.id = target_user), 'unknown') ||
    ': ' || new_skill || ' with ' || new_trainer || ' on ' || new_date || ' at ' || new_hour || ':00');
end;
$$;

-- Cancel anybody's booking (now also logged)
create or replace function public.admin_cancel_booking(booking_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  who text;
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;

  select p.username into who
    from public.bookings b
    left join public.profiles p on p.id = b.user_id
    where b.id = booking_id;

  delete from public.bookings where id = booking_id;

  perform public.log_admin('cancel booking',
    'Booking ' || booking_id || ' (' || coalesce(who, 'unknown user') || ')');
end;
$$;

-- Make someone an admin, or take it away (now also logged; never your own role)
create or replace function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;
  if new_role not in ('visitor', 'admin') then
    raise exception 'Role must be visitor or admin.';
  end if;
  if target = (select auth.uid()) then
    raise exception 'You cannot change your own role.';
  end if;

  update public.profiles set role = new_role where id = target;

  perform public.log_admin('role',
    coalesce((select p.username from public.profiles p where p.id = target), 'unknown') ||
    ' set to ' || new_role);
end;
$$;

-- The latest admin actions
create or replace function public.admin_list_log()
returns table (admin_name text, action text, detail text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.';
  end if;

  return query
    select l.admin_name, l.action, l.detail, l.created_at
    from public.admin_log l
    order by l.id desc
    limit 30;
end;
$$;

revoke all on function public.admin_list_transactions() from public, anon;
revoke all on function public.admin_set_transaction(bigint, integer, text) from public, anon;
revoke all on function public.admin_update_booking(bigint, date, smallint, text) from public, anon;
revoke all on function public.admin_create_booking(uuid, text, text, text, date, smallint) from public, anon;
revoke all on function public.admin_cancel_booking(bigint) from public, anon;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
revoke all on function public.admin_list_log() from public, anon;

grant execute on function public.admin_list_transactions() to authenticated;
grant execute on function public.admin_set_transaction(bigint, integer, text) to authenticated;
grant execute on function public.admin_update_booking(bigint, date, smallint, text) to authenticated;
grant execute on function public.admin_create_booking(uuid, text, text, text, date, smallint) to authenticated;
grant execute on function public.admin_cancel_booking(bigint) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
grant execute on function public.admin_list_log() to authenticated;
