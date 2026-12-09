# Maple Planet Companion — React migration

React + Vite + TypeScript frontend and Supabase backend foundation.

## Local development

1. Install Node.js 20.19+.
2. Run npm install inside this folder.
3. Copy .env.example to .env.local and set the Supabase URL and publishable/anon key when a project exists.
4. Run npm run dev.
5. Run npm run typecheck and npm run build before committing.

## Migrated first

- Quick Chat: original Korean phrase records and Vietnamese meanings from the current static website.
- Shared CopyButton: reusable by phrases, map names, monster names, tickets and item cards.
- Pin phrase prototype: browser-local for now; repository boundary is ready to switch to a user-scoped Supabase table.
- Map Guide: Low Castle Wall 3, Wolha Bamboo Forest 1 and Boogie route.
- Item Book: retains the old mp-companion-items localStorage key, including custom data and base64 images.
- Team Workspace: sign-in form, attendance form and employee payroll view scaffold.

## Supabase setup

Apply the migration at supabase/migrations/0001_team_workspace.sql in the Supabase SQL Editor or via Supabase CLI. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY locally. Use the publishable key (sb_publishable_...) in browser code. Never place a secret key (sb_secret_...) or legacy service_role key in a Vite environment variable.

New signups receive the player role by default. A manager must create an employee row and link its user_id to the auth user before that account can record attendance. Promote trusted managers manually through the Supabase dashboard or a restricted admin workflow; never allow public signup to choose manager/owner roles.

## Important boundaries

- Attendance events are inserted only through the record_attendance database function. It uses the authenticated identity and server timestamp and validates event order.
- Employees can only read their own employee profile, attendance events, pay rates and released payroll entries under RLS.
- Managers can see and manage team records.
- Payroll calculation is server-side through calculate_pay_amount and uses configurable hourly, per-shift, per-unit, fixed-period or mixed rates.
- The browser never stores official attendance or salary data as the source of truth.

## Migration safety

The existing root index.html and assets are untouched. GitHub Pages still serves the legacy website from master. This React workspace lives under web/ on refactor/react-vite until the remaining features are migrated and verified.

Next slices: manager review dashboard, correction-request workflow, shift assignment, Farm Guides, Mage Gear Lab, image tools and maple navigation.


## First owner and employee onboarding

1. Use the Team Workspace signup form to create the first account.
2. In Supabase SQL Editor, promote that account to owner by replacing the email below and running:
   
   update public.profiles
   set role = 'owner'
   where id = (select id from auth.users where email = 'owner@example.com');

3. Each staff member creates an account or receives an invited account. In the Supabase Table Editor, create an employees row and set user_id to that Auth user's UUID. Set display_name, employee_code and status = active.
4. Sign in again as the owner. The employee will now be able to submit attendance. Open the Payroll tab to set a pay basis and rate for that employee.
5. Enter verified hours, shifts or output in the payroll calculator, calculate a preview, save a draft and approve it only after reviewing the figures.

For the first pilot, payroll inputs are entered by the manager after checking attendance events. Automatic aggregation from clock events, shift assignment, correction approvals and pay-out recording are later milestones.
