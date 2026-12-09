-- Maple Planet Companion: employee attendance and payroll foundation.
-- Apply in Supabase SQL Editor or with Supabase CLI migrations.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'player' check (role in ('player','employee','manager','owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 'player')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  employee_code text unique,
  display_name text not null,
  team_name text,
  status text not null default 'active' check (status in ('active','paused','inactive')),
  joined_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance_events (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete restrict,
  event_type text not null check (event_type in ('clock_in','break_start','break_end','clock_out')),
  server_recorded_at timestamptz not null default now(),
  note text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists attendance_events_employee_time_idx
  on public.attendance_events (employee_id, server_recorded_at desc);

create table if not exists public.attendance_corrections (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete restrict,
  target_event_id uuid references public.attendance_events(id) on delete set null,
  requested_event_type text not null check (requested_event_type in ('clock_in','break_start','break_end','clock_out')),
  requested_at timestamptz not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  manager_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.employee_pay_rates (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  pay_basis text not null check (pay_basis in ('hourly','per_shift','per_unit','fixed_period','mixed')),
  currency text not null default 'VND',
  hourly_rate numeric(14,2) not null default 0,
  shift_rate numeric(14,2) not null default 0,
  unit_rate numeric(14,2) not null default 0,
  fixed_period_amount numeric(14,2) not null default 0,
  overtime_multiplier numeric(6,3) not null default 1.5,
  effective_from date not null default current_date,
  effective_to date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (hourly_rate >= 0 and shift_rate >= 0 and unit_rate >= 0 and fixed_period_amount >= 0),
  check (overtime_multiplier >= 1)
);
create index if not exists employee_pay_rates_employee_effective_idx
  on public.employee_pay_rates (employee_id, effective_from desc);

create table if not exists public.payroll_periods (
  id uuid primary key default gen_random_uuid(),
  period_name text not null,
  period_start date not null,
  period_end date not null,
  status text not null default 'draft' check (status in ('draft','review','approved','paid')),
  created_by uuid references auth.users(id),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (period_end >= period_start)
);
create unique index if not exists payroll_periods_dates_unique
  on public.payroll_periods (period_start, period_end);

create table if not exists public.payroll_entries (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.payroll_periods(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  regular_minutes integer not null default 0 check (regular_minutes >= 0),
  overtime_minutes integer not null default 0 check (overtime_minutes >= 0),
  shifts_completed numeric(10,2) not null default 0 check (shifts_completed >= 0),
  units_completed numeric(12,2) not null default 0 check (units_completed >= 0),
  bonus_amount numeric(14,2) not null default 0,
  deductions numeric(14,2) not null default 0,
  gross_amount numeric(14,2) not null default 0,
  net_amount numeric(14,2) not null default 0,
  currency text not null default 'VND',
  calculation_snapshot jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','review','approved','paid')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (period_id, employee_id),
  check (period_end >= period_start)
);

create or replace function public.is_team_manager()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('manager','owner')
  );
$$;

create or replace function public.record_attendance(p_event_type text, p_note text default null)
returns public.attendance_events
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_employee_id uuid;
  v_last_event text;
  v_event public.attendance_events;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_event_type not in ('clock_in','break_start','break_end','clock_out') then
    raise exception 'Unsupported attendance event';
  end if;

  select id into v_employee_id
  from public.employees
  where user_id = v_user_id and status = 'active'
  for update;

  if v_employee_id is null then
    raise exception 'No active employee profile is linked to this account';
  end if;

  select event_type into v_last_event
  from public.attendance_events
  where employee_id = v_employee_id
  order by server_recorded_at desc, created_at desc
  limit 1;

  if p_event_type = 'clock_in' and v_last_event is not null and v_last_event <> 'clock_out' then
    raise exception 'An attendance session is already open';
  elsif p_event_type = 'break_start' and v_last_event not in ('clock_in','break_end') then
    raise exception 'Break can only start during an active shift';
  elsif p_event_type = 'break_end' and v_last_event <> 'break_start' then
    raise exception 'There is no active break to end';
  elsif p_event_type = 'clock_out' and v_last_event not in ('clock_in','break_end') then
    raise exception 'Start a shift and end any break before clocking out';
  end if;

  if v_last_event is null and p_event_type <> 'clock_in' then
    raise exception 'Start the shift before recording other events';
  end if;

  insert into public.attendance_events (employee_id, event_type, note, created_by)
  values (v_employee_id, p_event_type, nullif(trim(p_note), ''), v_user_id)
  returning * into v_event;

  return v_event;
end;
$$;

create or replace function public.calculate_pay_amount(
  p_employee_id uuid,
  p_regular_minutes integer,
  p_overtime_minutes integer,
  p_shifts numeric,
  p_units numeric,
  p_bonus numeric default 0,
  p_deductions numeric default 0,
  p_for_date date default current_date
)
returns table (gross_amount numeric, net_amount numeric, currency text, calculation_snapshot jsonb)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_rate public.employee_pay_rates;
  v_base numeric(14,2) := 0;
begin
  if not public.is_team_manager() then
    raise exception 'Manager permission required';
  end if;

  if p_regular_minutes < 0 or p_overtime_minutes < 0 or p_shifts < 0 or p_units < 0
     or coalesce(p_bonus,0) < 0 or coalesce(p_deductions,0) < 0 then
    raise exception 'Work quantities cannot be negative';
  end if;

  select * into v_rate
  from public.employee_pay_rates
  where employee_id = p_employee_id
    and effective_from <= p_for_date
    and (effective_to is null or effective_to >= p_for_date)
  order by effective_from desc
  limit 1;

  if not found then
    raise exception 'No active pay rate found for employee';
  end if;

  if v_rate.pay_basis in ('hourly','mixed') then
    v_base := v_base + (p_regular_minutes / 60.0) * v_rate.hourly_rate;
    v_base := v_base + (p_overtime_minutes / 60.0) * v_rate.hourly_rate * v_rate.overtime_multiplier;
  end if;
  if v_rate.pay_basis in ('per_shift','mixed') then
    v_base := v_base + p_shifts * v_rate.shift_rate;
  end if;
  if v_rate.pay_basis in ('per_unit','mixed') then
    v_base := v_base + p_units * v_rate.unit_rate;
  end if;
  if v_rate.pay_basis = 'fixed_period' then
    v_base := v_rate.fixed_period_amount;
  end if;

  return query select
    round(v_base + coalesce(p_bonus,0),2),
    round(v_base + coalesce(p_bonus,0) - coalesce(p_deductions,0),2),
    v_rate.currency,
    jsonb_build_object(
      'pay_basis', v_rate.pay_basis,
      'regular_minutes', p_regular_minutes,
      'overtime_minutes', p_overtime_minutes,
      'shifts', p_shifts,
      'units', p_units,
      'hourly_rate', v_rate.hourly_rate,
      'shift_rate', v_rate.shift_rate,
      'unit_rate', v_rate.unit_rate,
      'fixed_period_amount', v_rate.fixed_period_amount,
      'overtime_multiplier', v_rate.overtime_multiplier,
      'bonus', coalesce(p_bonus,0),
      'deductions', coalesce(p_deductions,0),
      'calculated_at', now()
    );
end;
$$;



create or replace function public.approve_payroll_entry(p_entry_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $approve$
declare
  v_period_id uuid;
begin
  if not public.is_team_manager() then
    raise exception 'Manager permission required';
  end if;

  update public.payroll_entries
  set status = 'approved', approved_by = auth.uid(), approved_at = now()
  where id = p_entry_id and status in ('draft','review')
  returning period_id into v_period_id;

  if v_period_id is null then
    raise exception 'Draft payroll entry not found or already approved';
  end if;

  update public.payroll_periods p
  set status = case
        when not exists (
          select 1 from public.payroll_entries e
          where e.period_id = v_period_id and e.status not in ('approved','paid')
        ) then 'approved'
        else 'review'
      end,
      approved_by = auth.uid(),
      approved_at = now()
  where p.id = v_period_id;
end;
$approve$;

alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.attendance_events enable row level security;
alter table public.attendance_corrections enable row level security;
alter table public.employee_pay_rates enable row level security;
alter table public.payroll_periods enable row level security;
alter table public.payroll_entries enable row level security;

drop policy if exists "profile self or manager read" on public.profiles;
create policy "profile self or manager read" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_team_manager());

drop policy if exists "manager manages employees" on public.employees;
create policy "manager manages employees" on public.employees
for all to authenticated using (public.is_team_manager()) with check (public.is_team_manager());

drop policy if exists "employee reads own employee record" on public.employees;
create policy "employee reads own employee record" on public.employees
for select to authenticated using (user_id = auth.uid());

drop policy if exists "employee reads own attendance" on public.attendance_events;
create policy "employee reads own attendance" on public.attendance_events
for select to authenticated using (
  exists (select 1 from public.employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.is_team_manager()
);

drop policy if exists "employee reads own correction requests" on public.attendance_corrections;
create policy "employee reads own correction requests" on public.attendance_corrections
for select to authenticated using (
  exists (select 1 from public.employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.is_team_manager()
);

drop policy if exists "employee requests own attendance correction" on public.attendance_corrections;
create policy "employee requests own attendance correction" on public.attendance_corrections
for insert to authenticated with check (
  exists (select 1 from public.employees e where e.id = employee_id and e.user_id = auth.uid())
  and status = 'pending' and reviewed_by is null and reviewed_at is null
);

drop policy if exists "manager reviews attendance corrections" on public.attendance_corrections;
create policy "manager reviews attendance corrections" on public.attendance_corrections
for update to authenticated using (public.is_team_manager()) with check (public.is_team_manager());

drop policy if exists "employee reads own pay rate" on public.employee_pay_rates;
create policy "employee reads own pay rate" on public.employee_pay_rates
for select to authenticated using (
  exists (select 1 from public.employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.is_team_manager()
);

drop policy if exists "manager manages pay rates" on public.employee_pay_rates;
create policy "manager manages pay rates" on public.employee_pay_rates
for all to authenticated using (public.is_team_manager()) with check (public.is_team_manager());

drop policy if exists "manager manages payroll periods" on public.payroll_periods;
create policy "manager manages payroll periods" on public.payroll_periods
for all to authenticated using (public.is_team_manager()) with check (public.is_team_manager());

drop policy if exists "employee reads approved own payroll" on public.payroll_entries;
create policy "employee reads approved own payroll" on public.payroll_entries
for select to authenticated using (
  status in ('approved','paid')
  and exists (select 1 from public.employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.is_team_manager()
);

drop policy if exists "manager manages payroll entries" on public.payroll_entries;
create policy "manager manages payroll entries" on public.payroll_entries
for all to authenticated using (public.is_team_manager()) with check (public.is_team_manager());

revoke all on public.attendance_events from anon, authenticated;
grant select on public.attendance_events to authenticated;
grant execute on function public.record_attendance(text,text) to authenticated;
grant execute on function public.calculate_pay_amount(uuid,integer,integer,numeric,numeric,numeric,numeric,date) to authenticated;
grant execute on function public.is_team_manager() to authenticated;
grant execute on function public.approve_payroll_entry(uuid) to authenticated;


create table if not exists public.pinned_phrases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  phrase_key text not null,
  phrase_text text not null,
  meaning text not null default '',
  category text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, phrase_key)
);
alter table public.pinned_phrases enable row level security;
drop policy if exists "users manage own pinned phrases" on public.pinned_phrases;
create policy "users manage own pinned phrases" on public.pinned_phrases
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
