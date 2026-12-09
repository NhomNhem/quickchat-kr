# Maple Planet Companion — React migration

React + Vite + TypeScript frontend and Supabase backend foundation.

## Local development

1. Install Node.js 20.19+.
2. Open a terminal in this folder (\`web/\`).
3. Copy \`.env.example\` to \`.env.local\`.
4. Run \`npm install\`.
5. Run \`npm run dev\`.
6. Before committing, run \`npm run typecheck\` and \`npm run build\`.

The checked-in \`.env.example\` is pre-filled with this project's Supabase URL and **publishable** key. It is safe for browser use. The local \`.env.local\` file is ignored by Git and must not be committed.

## Supabase project

- Project ref: \`khpvzsdgvkcpsvawuauk\`
- API URL: \`https://khpvzsdgvkcpsvawuauk.supabase.co\`
- Region: Singapore (\`ap-southeast-1\`)

The frontend uses \`VITE_SUPABASE_PUBLISHABLE_KEY\`. Never put a secret key (\`sb_secret_...\`) or legacy \`service_role\` key in any Vite environment variable, browser bundle, or Git commit. Access control is enforced by database grants and RLS, not by hiding the publishable key.

## Applied database migrations

These migrations have already been applied to the connected Supabase project:

- \`supabase/migrations/0001_team_workspace.sql\` — tables, RLS policies and attendance/payroll functions.
- \`supabase/migrations/0002_harden_function_execute.sql\` — removes default public/anonymous execution grants from privileged functions.

When setting up another Supabase project, apply both migrations in filename order.

## First owner and employee onboarding

1. Copy \`.env.example\` to \`.env.local\`, then run the app and open the Team / Chấm công tab.
2. Create the first account with an email you control. If Supabase email confirmation is enabled, confirm the email and then sign in.
3. Open the Supabase SQL Editor. In \`supabase/onboarding/first_owner.sql\`, replace \`OWNER_EMAIL_HERE\` and \`OWNER_NAME_HERE\` with the email and display name used in step 2, then run the script once. It promotes that account to \`owner\` and creates the matching employee record.
4. Sign out and sign in again so the app reloads the updated role. The account can now manage employees, attendance and payroll.
5. For each staff member, let them create an account (or invite them from Supabase Auth), then create/link their employee record. A manager can do this in Supabase Table Editor for now; a dedicated employee-management screen is a later slice.
6. Set each employee's pay basis and rate in the Payroll tab. Enter verified hours, shifts or output, calculate a preview, save a draft and approve it only after reviewing the figures.

New public signups always receive the \`player\` role by default. Never let a public signup form select \`manager\` or \`owner\`.

## Migrated first

- Quick Chat: original Korean phrase records and Vietnamese meanings from the current static website.
- Shared CopyButton: reusable by phrases, map names, monster names, tickets and item cards.
- Pin phrase prototype: browser-local for now; repository boundary is ready to switch to a user-scoped Supabase table.
- Map Guide: Low Castle Wall 3, Wolha Bamboo Forest 1 and Boogie route.
- Item Book: retains the old \`mp-companion-items\` localStorage key, including custom data and base64 images.
- Team Workspace: sign-in/sign-up, attendance form and employee payroll view scaffold.

## Important boundaries

- Attendance events are inserted only through the \`record_attendance\` database function. It uses the authenticated identity and server timestamp and validates event order.
- Employees can only read their own employee profile, attendance events, pay rates and released payroll entries under RLS.
- Managers can see and manage team records.
- Payroll calculation is server-side through \`calculate_pay_amount\` and uses configurable hourly, per-shift, per-unit, fixed-period or mixed rates.
- The browser never stores official attendance or salary data as the source of truth.

## Migration safety

The existing root \`index.html\` and \`assets/\` are untouched. GitHub Pages still serves the legacy website from \`master\`. This React workspace lives under \`web/\` on \`refactor/react-vite\` until the remaining features are migrated and verified.

Next slices: manager review dashboard, correction-request workflow, employee management UI, shift assignment, Farm Guides, Mage Gear Lab, image tools and maple navigation.


## GitHub Actions: CI and deploy

The workflow at `.github/workflows/ci-cd.yml` is also installed on the default branch so pull-request checks and manual dispatch are discoverable by GitHub. It runs automatically when code is pushed to `refactor/react-vite`, when a pull request targets `master`, and when relevant files change. It runs:

1. `npm install`
2. `npm test` (attendance state-transition unit tests)
3. `npm run typecheck`
4. `npm run build`

The existing live website is protected during migration: pushes to `refactor/react-vite` and pull requests only run checks. The Pages artifact is deployed automatically **only after changes reach `master`** and all checks pass. This intentionally makes merging the React migration the production cutover.

One-time repository setup: open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. The workflow uses the built files in `web/dist` and the existing Vite base path `/quickchat-kr/`.

You can also run the workflow manually from the Actions tab. Choose the `master` branch to perform a production deploy; running it from another branch only validates the code.
