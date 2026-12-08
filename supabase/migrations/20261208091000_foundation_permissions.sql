-- Tighten column-level permissions and validate cross-row membership rules.
-- RLS controls which rows; column grants prevent changing ownership/identity columns.

revoke update on public.profiles from authenticated;
grant update(full_name,avatar_url) on public.profiles to authenticated;

revoke update on public.trips from authenticated;
grant update(name,description,origin,destination,start_date,end_date,base_currency,cover_image_url,status,budget_paise,updated_at)
on public.trips to authenticated;

revoke update on public.trip_members from authenticated;
grant update(role,left_at,status) on public.trip_members to authenticated;

revoke update on public.stops from authenticated;
grant update(name,address,latitude,longitude,arrival_time,departure_time,duration_minutes,notes,position,updated_at)
on public.stops to authenticated;

revoke update on public.route_segments from authenticated;
grant update(from_stop_id,to_stop_id,transport_mode,distance_km,estimated_duration_minutes,notes,updated_at)
on public.route_segments to authenticated;

revoke update on public.expenses from authenticated;
grant update(title,amount_paise,category,expense_time,paid_by,split_type,is_fixed,payment_status,receipt_url,notes,version,updated_at)
on public.expenses to authenticated;

revoke update on public.expense_splits from authenticated;
grant update(share_paise) on public.expense_splits to authenticated;

revoke update on public.settlements from authenticated;
grant update(status,marked_paid_at,confirmed_at) on public.settlements to authenticated;

revoke update on public.notifications from authenticated;
grant update(is_read) on public.notifications to authenticated;

drop policy if exists expenses_insert_active_members on public.expenses;
create policy expenses_insert_active_members on public.expenses for insert to authenticated
with check (
  public.is_active_trip_member(trip_id)
  and created_by = auth.uid()
  and exists (
    select 1 from public.trip_members tm
    where tm.trip_id = expenses.trip_id and tm.user_id = expenses.paid_by
      and tm.status in ('active','left')
  )
  and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed')
);

drop policy if exists expense_splits_insert_active_members on public.expense_splits;
create policy expense_splits_insert_active_members on public.expense_splits for insert to authenticated
with check (
  exists (
    select 1 from public.expenses e
    join public.trip_members tm on tm.trip_id=e.trip_id
    where e.id=expense_id and public.is_active_trip_member(e.trip_id)
      and tm.user_id=expense_splits.user_id and tm.status in ('active','left')
      and exists (select 1 from public.trips t where t.id=e.trip_id and t.status <> 'completed')
  )
);

create or replace function public.enforce_settlement_transition()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if (new.trip_id,new.from_user_id,new.to_user_id,new.amount_paise)
     is distinct from
     (old.trip_id,old.from_user_id,old.to_user_id,old.amount_paise) then
    raise exception 'Settlement parties, trip, and amount are immutable';
  end if;
  if old.status = new.status then return new; end if;
  if old.status = 'pending' and new.status = 'marked_paid'
     and (auth.uid() = old.from_user_id or public.is_trip_admin(old.trip_id)) then
    new.marked_paid_at := coalesce(new.marked_paid_at,now());
    return new;
  end if;
  if old.status = 'marked_paid' and new.status = 'confirmed'
     and (auth.uid() = old.to_user_id or public.is_trip_admin(old.trip_id)) then
    new.confirmed_at := coalesce(new.confirmed_at,now());
    return new;
  end if;
  raise exception 'Invalid settlement status transition or unauthorized actor';
end;
$$;
create trigger settlements_validate_transition before update on public.settlements
for each row execute function public.enforce_settlement_transition();
