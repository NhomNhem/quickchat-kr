-- Harden SECURITY DEFINER function grants.
-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default.
-- Remove anonymous access and grant only the signed-in RPC/helper functions
-- that the app intentionally calls.

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_team_manager() from public, anon;
revoke all on function public.record_attendance(text, text) from public, anon;
revoke all on function public.calculate_pay_amount(uuid, integer, integer, numeric, numeric, numeric, numeric, date) from public, anon;
revoke all on function public.approve_payroll_entry(uuid) from public, anon;

grant execute on function public.is_team_manager() to authenticated;
grant execute on function public.record_attendance(text, text) to authenticated;
grant execute on function public.calculate_pay_amount(uuid, integer, integer, numeric, numeric, numeric, numeric, date) to authenticated;
grant execute on function public.approve_payroll_entry(uuid) to authenticated;
