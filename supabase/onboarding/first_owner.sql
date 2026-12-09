-- Bootstrap the first owner after that person has signed up in Supabase Auth.
-- Replace both placeholders before running this script in the Supabase SQL Editor.
-- The script is idempotent for the same account and refuses to overwrite another owner.

do $bootstrap$
declare
  v_owner_email text := lower(trim('OWNER_EMAIL_HERE'));
  v_owner_name text := trim('OWNER_NAME_HERE');
  v_user_id uuid;
begin
  if v_owner_email = '' or v_owner_email = 'owner_email_here'
     or v_owner_name = '' or v_owner_name = 'owner_name_here' then
    raise exception 'Replace OWNER_EMAIL_HERE and OWNER_NAME_HERE before running this script';
  end if;

  select id into v_user_id
  from auth.users
  where lower(email) = v_owner_email;

  if v_user_id is null then
    raise exception 'No Supabase Auth user found for email %; sign up first', v_owner_email;
  end if;

  if exists (
    select 1 from public.profiles
    where role in ('owner','manager') and id <> v_user_id
  ) then
    raise exception 'A manager or owner already exists; do not bootstrap another first owner with this script';
  end if;

  insert into public.profiles (id, display_name, role)
  values (v_user_id, v_owner_name, 'owner')
  on conflict (id) do update
  set display_name = excluded.display_name,
      role = 'owner';

  insert into public.employees (user_id, display_name, status)
  values (v_user_id, v_owner_name, 'active')
  on conflict (user_id) do update
  set display_name = excluded.display_name,
      status = 'active';
end;
$bootstrap$;
