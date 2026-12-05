# Hold Card

Hold Card is a personal desk for a bank alert you already received. You record the merchant, the amount in cents, and the channel the bank used. A checklist then tracks three follow-ups you handle with the bank: called the bank, card frozen, and dispute opened.

It does not call the bank, freeze a card, or file a dispute. It does not store a full card number. It does not explain how to commit fraud, take a card, or bypass a bank.

Website: https://imrandev.bd

## Features

- **Write the alert you already have.** Merchant, amount in cents, channel, bank name, a card nickname, and the reference the bank printed. Last four digits are optional. A full card number is refused.
- **ALERT_OPEN writes three rows.** Saving an alert queues a job named ALERT_OPEN. When checklistEnabled is on, that job creates Called the bank, Card frozen, and Dispute opened. It does not perform those steps.
- **Mark what you finished with the bank.** Each row is a checkbox you control. When all three are done, the alert status becomes closed and an in-app note is written if notices are on.
- **Export the log.** CSV downloads cover alerts, checklist rows, and people. Formula-looking cells are prefixed so a spreadsheet does not treat them as commands.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite, bcryptjs passwords, and jose session cookies (`httpOnly`, `SameSite=Lax`). Permissions live in the database. Middleware checks the session cookie. Pages and server actions load the current role permissions from SQLite before they change anything.

## Setup

```bash
cd apps/fraud-alert-agent
npm install
npx prisma db push
npm run seed
npm run jobs
npm run build
npm run dev
```

`npm run jobs` processes due rows in the `Job` table. `ALERT_OPEN` writes the three checklist rows for the `alertId` in the payload when `checklistEnabled` is on. The same sweep is available in the admin console under Jobs. Saving a new alert queues that job and runs due jobs immediately.

Copy `.env.example` to `.env` if you clone this elsewhere. `DATABASE_URL` points at `prisma/dev.db`. `AUTH_SECRET` must be at least 16 characters.

## Accounts

| Email | Password | Role |
| --- | --- | --- |
| admin@holdcard.test | Admin12345! | ADMIN |
| staff@holdcard.test | Staff12345! | STAFF |
| user@holdcard.test | User12345! | USER |

Seed replaces demo data. Mira Calder (Bend) has two alerts at Cedar and Pine Bank: Harbor Market, 8640 cents, text, checklist fully done and closed; Northline Transit, 21400 cents, email, checklist present and still open.

Staff can use the console. Staff cannot edit roles or delete users. Those actions check `roles.write` and `users.delete`, which only ADMIN has. A role change takes effect in the console after the person signs in again, because the session cookie caches admin access while every mutation still re-reads permissions from the database.

## Feature flag

`checklistEnabled` is a `Setting` row. Admins and staff with `settings.write` toggle it under Settings. When it is off, `ALERT_OPEN` fails instead of writing rows, and checklist toggles are refused. Rows already stored stay visible.

## Alert job

`ALERT_OPEN` does one thing, in the app:

1. If `checklistEnabled` is on and the payload has an `alertId`, it upserts checklist rows with codes `CALLED_BANK`, `CARD_FROZEN`, and `DISPUTE_OPENED`. Existing done flags are left as they are.
2. If the flag is off, the job fails with a message you can retry after the flag is turned on.

Queue a run from an alert in Admin, or run `npm run jobs`.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/forbidden`, `/server-error`, `/channels`, `/steps`, `/faq`.

Desk (signed in): `/dashboard`, `/alerts`, `/alerts/new`, `/alerts/[id]`, `/alerts/[id]/edit`, `/checklist`, `/notifications`, `/activity`, `/profile`, `/settings`.

Admin: `/admin`, `/admin/alerts`, `/admin/checklist`, `/admin/users`, `/admin/roles`, `/admin/blog`, `/admin/testimonials`, `/admin/pricing`, `/admin/contacts`, `/admin/media`, `/admin/notifications`, `/admin/settings`, `/admin/audit`, `/admin/jobs`, `/admin/export`.

CSV: `/api/export/alerts`, `/api/export/checklist`, `/api/export/users`.

Unexpected render errors use `src/app/error.tsx`. `/server-error` is the designed stop for that state. There is no `/500` route.

## Models

`User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `Alert` (merchant, amountCents, channel), `ChecklistItem` (code, done), `Notification`, `AuditLog`, `MediaAsset`, `Setting`, `BlogPost`, `ContactMessage`, `Testimonial`, `PricingPlan`, `Job`.

## Theme

Light and dark follow the system until you use the toggle. The choice is stored in `localStorage` under `holdcard-theme`. The palette is black type with a red rule.

## Contact

Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
