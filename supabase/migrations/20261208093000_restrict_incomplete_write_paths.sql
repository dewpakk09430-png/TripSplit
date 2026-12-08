-- Until atomic expense RPCs are implemented, prevent partial direct writes.
-- create_trip_with_stops and join_trip_by_invite_code remain the only membership-creation paths.
revoke insert on public.trips from authenticated;
revoke insert on public.expenses from authenticated;
revoke insert on public.expense_splits from authenticated;
revoke insert on public.profiles from authenticated;
drop policy if exists profiles_insert_self on public.profiles;

-- The payer is immutable after an expense is created; changing it would rewrite who funded it.
revoke update(paid_by) on public.expenses from authenticated;
