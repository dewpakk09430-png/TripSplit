-- Additional guardrails: remove public execution from internal predicates and freeze completed trips.
revoke all on function public.is_trip_member(uuid) from public, anon;
revoke all on function public.is_active_trip_member(uuid) from public, anon;
revoke all on function public.is_trip_admin(uuid) from public, anon;
revoke all on function public.is_expense_trip_member(uuid) from public, anon;
grant execute on function public.is_trip_member(uuid), public.is_active_trip_member(uuid), public.is_trip_admin(uuid), public.is_expense_trip_member(uuid) to authenticated;

drop policy if exists stops_update_active_members on public.stops;
create policy stops_update_active_members on public.stops for update to authenticated
using (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'))
with check (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));
drop policy if exists stops_delete_active_members on public.stops;
create policy stops_delete_active_members on public.stops for delete to authenticated
using (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));

drop policy if exists route_segments_insert_active_members on public.route_segments;
create policy route_segments_insert_active_members on public.route_segments for insert to authenticated
with check (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));
drop policy if exists route_segments_update_active_members on public.route_segments;
create policy route_segments_update_active_members on public.route_segments for update to authenticated
using (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'))
with check (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));
drop policy if exists route_segments_delete_active_members on public.route_segments;
create policy route_segments_delete_active_members on public.route_segments for delete to authenticated
using (public.is_active_trip_member(trip_id) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));

drop policy if exists expenses_update_creator_or_admin on public.expenses;
create policy expenses_update_creator_or_admin on public.expenses for update to authenticated
using ((created_by = auth.uid() or public.is_trip_admin(trip_id)) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'))
with check ((created_by = auth.uid() or public.is_trip_admin(trip_id)) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));
drop policy if exists expenses_delete_creator_or_admin on public.expenses;
create policy expenses_delete_creator_or_admin on public.expenses for delete to authenticated
using ((created_by = auth.uid() or public.is_trip_admin(trip_id)) and exists (select 1 from public.trips t where t.id=trip_id and t.status <> 'completed'));

drop policy if exists expense_splits_update_active_members on public.expense_splits;
create policy expense_splits_update_active_members on public.expense_splits for update to authenticated
using (exists (select 1 from public.expenses e join public.trips t on t.id=e.trip_id where e.id=expense_id and t.status <> 'completed' and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))))
with check (exists (select 1 from public.expenses e join public.trips t on t.id=e.trip_id where e.id=expense_id and t.status <> 'completed' and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))));
drop policy if exists expense_splits_delete_creator_or_admin on public.expense_splits;
create policy expense_splits_delete_creator_or_admin on public.expense_splits for delete to authenticated
using (exists (select 1 from public.expenses e join public.trips t on t.id=e.trip_id where e.id=expense_id and t.status <> 'completed' and (e.created_by=auth.uid() or public.is_trip_admin(e.trip_id))));
