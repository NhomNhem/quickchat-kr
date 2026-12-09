# Product and data roadmap

## Product split

1. Public Player Companion: Korean Quick Chat, map/monster lookup, Item Book, farm guides, Mage Gear Lab and copy-first interactions.
2. Private Team Workspace: accounts, staff records, shifts, attendance, approvals, pay rules, payroll and audit history.

The public player tools should not require employee credentials.

## Attendance form

Employee form actions:
- Clock in.
- Start break.
- End break.
- Clock out.
- Add a short note to an event.
- View personal attendance history.
- Submit a correction request if a recorded event is wrong.

Every attendance event is timestamped by Postgres. The browser does not submit the authoritative time. An event is immutable; corrections are separate requests that a manager reviews.

## Payroll model

Do not hard-code one compensation method. The team may use:
- Hourly rate.
- Per-shift rate.
- Per-unit or per-order production rate.
- Fixed pay per period.
- Mixed hourly, shift and production components.

For each payroll period keep regular minutes, overtime minutes, completed shifts, completed units, bonuses, deductions, gross, net, currency, calculation snapshot, approver and payment state. The calculation function runs on the database side.

Before finalizing pay rules, define the actual rate, overtime policy, break policy, how incomplete shifts are handled, whether farm output is measured per account or per team, and the pay period.

## Access control

- Player: public tools and their own pinned phrases.
- Employee: personal attendance, correction requests, own released pay records.
- Manager: team roster, attendance review, payroll drafts and approval.
- Owner: manager assignment and sensitive configuration.

Enable RLS on all tables. A public registration must never let users choose privileged roles. Keep salary and attendance records out of browser local storage.

## Delivery order

1. Finish the player tool migration and check parity with the legacy site.
2. Configure Supabase project, auth and RLS.
3. Onboard one test employee and verify the attendance state machine.
4. Add manager dashboard, correction approvals and shift assignment.
5. Add configurable pay rules and payroll review.
6. Pilot with a small team, reconcile sample shifts by hand, then enable live usage.
