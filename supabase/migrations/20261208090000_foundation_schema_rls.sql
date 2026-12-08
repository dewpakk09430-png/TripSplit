-- TripSplit foundational schema + RLS. Safe to apply once to a fresh Supabase project.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 100),
  description text,
  origin text not null,
  destination text not null,
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  base_currency text not null default 'INR' check (base_currency = 'INR'),
  cover_image_url text,
  admin_id uuid not null references public.profiles(id),
  invite_code text not null unique,
  status text not null default 'planning' check (status in ('planning','active','completed')),
  budget_paise bigint check (budget_paise is null or budget_paise >= 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('admin','member')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  status text not null default 'active' check (status in ('active','left','removed')),
  unique (trip_id,user_id),
  check ((status = 'active' and left_at is null) or (status <> 'active' and left_at is not null))
);

create table public.stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  address text,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  arrival_time timestamptz,
  departure_time timestamptz,
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  notes text,
  position integer not null check (position >= 0),
  updated_at timestamptz not null default now(),
  unique (trip_id,position),
  unique (id,trip_id)
);

create table public.route_segments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_stop_id uuid not null,
  to_stop_id uuid not null,
  transport_mode text not null default 'car' check (transport_mode in ('car','bus','train','flight','bike','walking')),
  distance_km numeric(8,2) check (distance_km is null or distance_km >= 0),
  estimated_duration_minutes integer check (estimated_duration_minutes is null or estimated_duration_minutes >= 0),
  notes text,
  updated_at timestamptz not null default now(),
  check (from_stop_id <> to_stop_id),
  unique (trip_id,from_stop_id,to_stop_id),
  foreign key (from_stop_id,trip_id) references public.stops(id,trip_id) on delete cascade,
  foreign key (to_stop_id,trip_id) references public.stops(id,trip_id) on delete cascade
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 160),
  amount_paise bigint not null check (amount_paise > 0),
  category text not null check (category in ('stay','food','transport','activities','shopping','other')),
  expense_time timestamptz not null,
  paid_by uuid not null references public.profiles(id),
  split_type text not null check (split_type in ('equal','exact')),
  is_fixed boolean not null default false,
  payment_status text not null default 'paid' check (payment_status in ('paid','pending')),
  receipt_url text,
  notes text,
  version integer not null default 1 check (version > 0),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  share_paise bigint not null check (share_paise >= 0),
  unique (expense_id,user_id)
);

create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_user_id uuid not null references public.profiles(id),
  to_user_id uuid not null references public.profiles(id),
  amount_paise bigint not null check (amount_paise > 0),
  status text not null default 'pending' check (status in ('pending','marked_paid','confirmed')),
  marked_paid_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  check (from_user_id <> to_user_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index trip_members_user_idx on public.trip_members(user_id,status);
create index trip_members_trip_idx on public.trip_members(trip_id,status);
create index stops_trip_position_idx on public.stops(trip_id,position);
create index route_segments_trip_idx on public.route_segments(trip_id);
create index expenses_trip_time_idx on public.expenses(trip_id,expense_time desc);
create index expense_splits_expense_idx on public.expense_splits(expense_id);
create index expense_splits_user_idx on public.expense_splits(user_id);
create index settlements_trip_idx on public.settlements(trip_id);
create index notifications_user_read_idx on public.notifications(user_id,is_read,created_at desc);

create trigger trips_updated_at before update on public.trips for each row execute function public.set_updated_at();
create trigger stops_updated_at before update on public.stops for each row execute function public.set_updated_at();
create trigger route_segments_updated_at before update on public.route_segments for each row execute function public.set_updated_at();
create trigger expenses_updated_at before update on public.expenses for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,full_name,email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name',''), coalesce(new.email,''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles for auth accounts that existed before this migration.
insert into public.profiles(id,full_name,email)
select id, coalesce(raw_user_meta_data ->> 'full_name',''), coalesce(email,'')
from auth.users
on conflict (id) do nothing;

-- SECURITY DEFINER membership predicates avoid recursive RLS policies.
create or replace function public.is_trip_member(p_trip_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members tm
    where tm.trip_id = p_trip_id and tm.user_id = auth.uid()
      and tm.status in ('active','left')
  );
$$;

create or replace function public.is_active_trip_member(p_trip_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members tm
    where tm.trip_id = p_trip_id and tm.user_id = auth.uid() and tm.status = 'active'
  );
$$;

create or replace function public.is_trip_admin(p_trip_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members tm
    where tm.trip_id = p_trip_id and tm.user_id = auth.uid()
      and tm.role = 'admin' and tm.status = 'active'
  );
$$;

create or replace function public.is_expense_trip_member(p_expense_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.expenses e
    where e.id = p_expense_id and public.is_trip_member(e.trip_id)
  );
$$;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.stops enable row level security;
alter table public.route_segments enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.settlements enable row level security;
alter table public.notifications enable row level security;

create policy profiles_select_self_or_tripmate on public.profiles for select to authenticated
using (
  id = auth.uid() or exists (
    select 1 from public.trip_members mine
    join public.trip_members theirs on theirs.trip_id = mine.trip_id
    where mine.user_id = auth.uid() and mine.status in ('active','left')
      and theirs.user_id = profiles.id and theirs.status in ('active','left')
  )
);
create policy profiles_insert_self on public.profiles for insert to authenticated with check (id = auth.uid());
create policy profiles_update_self on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

create policy trips_select_members_or_demo on public.trips for select to authenticated
using (public.is_trip_member(id) or is_demo = true);
create policy trips_insert_owner on public.trips for insert to authenticated
with check (admin_id = auth.uid());
create policy trips_update_admin on public.trips for update to authenticated
using (public.is_trip_admin(id)) with check (public.is_trip_admin(id));
create policy trips_delete_admin on public.trips for delete to authenticated
using (public.is_trip_admin(id));

create policy trip_members_select_members on public.trip_members for select to authenticated
using (public.is_trip_member(trip_id));
create policy trip_members_admin_update on public.trip_members for update to authenticated
using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));
create policy trip_members_admin_delete on public.trip_members for delete to authenticated
using (public.is_trip_admin(trip_id));

create policy stops_select_members on public.stops for select to authenticated
using (public.is_trip_member(trip_id));
create policy stops_insert_active_members on public.stops for insert to authenticated
with check (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));
create policy stops_update_active_members on public.stops for update to authenticated
using (public.is_active_trip_member(trip_id)) with check (public.is_active_trip_member(trip_id));
create policy stops_delete_active_members on public.stops for delete to authenticated
using (public.is_active_trip_member(trip_id));

create policy route_segments_select_members on public.route_segments for select to authenticated
using (public.is_trip_member(trip_id));
create policy route_segments_insert_active_members on public.route_segments for insert to authenticated
with check (public.is_active_trip_member(trip_id));
create policy route_segments_update_active_members on public.route_segments for update to authenticated
using (public.is_active_trip_member(trip_id)) with check (public.is_active_trip_member(trip_id));
create policy route_segments_delete_active_members on public.route_segments for delete to authenticated
using (public.is_active_trip_member(trip_id));

create policy expenses_select_members on public.expenses for select to authenticated
using (public.is_trip_member(trip_id));
create policy expenses_insert_active_members on public.expenses for insert to authenticated
with check (public.is_active_trip_member(trip_id) and created_by = auth.uid());
create policy expenses_update_creator_or_admin on public.expenses for update to authenticated
using (created_by = auth.uid() or public.is_trip_admin(trip_id))
with check (created_by = auth.uid() or public.is_trip_admin(trip_id));
create policy expenses_delete_creator_or_admin on public.expenses for delete to authenticated
using (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy expense_splits_select_members on public.expense_splits for select to authenticated
using (public.is_expense_trip_member(expense_id));
create policy expense_splits_insert_active_members on public.expense_splits for insert to authenticated
with check (exists (
  select 1 from public.expenses e where e.id=expense_id and public.is_active_trip_member(e.trip_id)
));
create policy expense_splits_update_active_members on public.expense_splits for update to authenticated
using (exists (select 1 from public.expenses e where e.id=expense_id and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))))
with check (exists (select 1 from public.expenses e where e.id=expense_id and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))));
create policy expense_splits_delete_creator_or_admin on public.expense_splits for delete to authenticated
using (exists (select 1 from public.expenses e where e.id=expense_id and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))));

create policy settlements_select_members on public.settlements for select to authenticated
using (public.is_trip_member(trip_id));
create policy settlements_update_participants on public.settlements for update to authenticated
using (from_user_id=auth.uid() or to_user_id=auth.uid() or public.is_trip_admin(trip_id))
with check (from_user_id=auth.uid() or to_user_id=auth.uid() or public.is_trip_admin(trip_id));

create policy notifications_select_own on public.notifications for select to authenticated
using (user_id=auth.uid());
create policy notifications_update_own on public.notifications for update to authenticated
using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Atomic trip creation: trip, owner membership, endpoints, and initial segment are one transaction.
create or replace function public.create_trip_with_stops(
  p_name text, p_origin text, p_destination text, p_start_date date, p_end_date date,
  p_description text default null, p_budget_paise bigint default null
)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_trip_id uuid;
  v_origin_id uuid;
  v_destination_id uuid;
  v_invite_code text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if trim(coalesce(p_name,'')) = '' or trim(coalesce(p_origin,'')) = '' or trim(coalesce(p_destination,'')) = '' then
    raise exception 'Trip name, origin, and destination are required';
  end if;
  if p_end_date < p_start_date then raise exception 'End date must be on or after start date'; end if;
  if p_budget_paise is not null and p_budget_paise < 0 then raise exception 'Budget cannot be negative'; end if;
  v_invite_code := upper(substr(encode(gen_random_bytes(8),'hex'),1,10));
  insert into public.trips(name,origin,destination,start_date,end_date,description,budget_paise,admin_id,invite_code)
  values (trim(p_name),trim(p_origin),trim(p_destination),p_start_date,p_end_date,p_description,p_budget_paise,auth.uid(),v_invite_code)
  returning id into v_trip_id;
  insert into public.trip_members(trip_id,user_id,role) values (v_trip_id,auth.uid(),'admin');
  insert into public.stops(trip_id,name,position) values (v_trip_id,trim(p_origin),0) returning id into v_origin_id;
  insert into public.stops(trip_id,name,position) values (v_trip_id,trim(p_destination),1) returning id into v_destination_id;
  insert into public.route_segments(trip_id,from_stop_id,to_stop_id,transport_mode)
  values (v_trip_id,v_origin_id,v_destination_id,'car');
  return v_trip_id;
end;
$$;

create or replace function public.join_trip_by_invite_code(p_code text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_trip_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select id into v_trip_id from public.trips
  where invite_code = upper(trim(p_code)) and status <> 'completed'
  limit 1;
  if v_trip_id is null then raise exception 'Invalid or expired invitation code'; end if;
  insert into public.trip_members(trip_id,user_id,role,status,joined_at,left_at)
  values (v_trip_id,auth.uid(),'member','active',now(),null)
  on conflict (trip_id,user_id) do update
    set status='active', joined_at=now(), left_at=null
    where public.trip_members.status='left';
  if not exists (select 1 from public.trip_members where trip_id=v_trip_id and user_id=auth.uid() and status='active') then
    raise exception 'You are already a member or cannot rejoin this trip';
  end if;
  insert into public.notifications(user_id,trip_id,title,message,type)
  select tm.user_id,v_trip_id,'New trip member',
    (select p.full_name from public.profiles p where p.id=auth.uid()) || ' joined the trip','member_joined'
  from public.trip_members tm where tm.trip_id=v_trip_id and tm.user_id <> auth.uid() and tm.status='active';
  return v_trip_id;
end;
$$;

revoke all on function public.create_trip_with_stops(text,text,text,date,date,text,bigint) from public;
revoke all on function public.join_trip_by_invite_code(text) from public;
grant execute on function public.create_trip_with_stops(text,text,text,date,date,text,bigint) to authenticated;
grant execute on function public.join_trip_by_invite_code(text) to authenticated;
grant execute on function public.is_trip_member(uuid), public.is_active_trip_member(uuid), public.is_trip_admin(uuid), public.is_expense_trip_member(uuid) to authenticated;

-- Do not grant direct membership insertion; joining is validated by the RPC above.
revoke insert on public.trip_members from anon, authenticated;
