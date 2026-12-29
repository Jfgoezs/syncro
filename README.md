# Syncro

Personal organizer that brings daily tasks, a calendar and gym routines together in one full-stack web app.

**[Live demo](https://syncro.jfgoezs.online/)** · Next.js 16 · React 19 · Prisma · PostgreSQL

![Syncro home screen](docs/screenshot.png)

> 🇪🇸 Organizador personal que reúne tareas diarias, agenda y rutinas de ejercicio en una sola aplicación web full-stack.

## Features

**Accounts**
- One-click demo: every visitor gets a private copy of the sample data, deleted after 24 hours
- Sign up and sign in with email and password; each person only sees their own data

**Daily tasks**
- Create and delete recurring tasks, and mark them as done for each day
- Seven-day grid to mark habits, 30-day consistency per task and a monthly bar chart

**Calendar**
- Day, week and month views, with a live current-time line and side-by-side overlapping events
- Work, personal and study calendars that can be shown or hidden, plus event search
- Click an empty slot to create an event at that time
- Email reminders for events in the next 24 hours, sent by a protected cron endpoint (disabled on the public site)

**Workouts**
- Create routines and add exercises to them
- Log repetitions, weight and notes, with progress bars and the full history of each exercise

The interface is in Spanish and adapts to mobile and desktop.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js (App Router), React, Ant Design, CSS |
| Backend | Next.js Route Handlers, Zod, Nodemailer |
| Database | PostgreSQL (Neon), Prisma ORM |
| Quality | Vitest, ESLint, GitHub Actions |
| Deployment | Vercel |

## Security

- Passwords are hashed with scrypt and a random salt
- Sessions live in the database as SHA-256 hashes; the token only travels in an `HttpOnly`, `SameSite=Lax` cookie
- Every query is filtered by owner, so another person's record answers 404
- All input is validated on the server with Zod, and errors never expose internal details
- Sign-in, sign-up and demo creation are rate limited

## Project structure

```
app/
  api/          REST endpoints: auth, tasks, events, workouts, cron
  login/        Sign in, sign up and demo access
  (privada)/    Pages that require a session: home, tasks, calendar, workouts
  components/   Shared components
lib/            Sessions, passwords, validation, rate limits, demo data, email
prisma/         Database schema and migrations
tests/          Unit and API tests
```

## Getting started

You need Node.js 20.9 or later and a PostgreSQL database.

```bash
git clone https://github.com/Jfgoezs/syncro.git
cd syncro
npm install
cp .env.example .env    # then fill in your own values
npx prisma generate
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account, or use the demo button to load sample data.

### Tests

The tests run the real API handlers against PostgreSQL and **empty the database they use**, so they only accept one whose name ends in `_test`:

```bash
TEST_DATABASE_URL="postgresql://postgres@localhost:5432/syncro_test" npm test
```

GitHub Actions runs lint, tests and build on every push.

### Upgrading a database created before accounts existed

```bash
npx prisma migrate resolve --applied 0_init
npm run db:migrate
npm run db:reclamar -- you@example.com   # after signing up with that email
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail account and app password used for reminders |
| `CRON_SECRET` | Bearer token required by the `/api/cron` endpoints |
| `DEMO_MODE` | `true` on the public site: turns off email reminders, because sign-up emails are not verified |

## Demo data

The demo button creates a temporary user with fictional data from `lib/demo.mjs`, dated relative to today. A daily Vercel cron calls `/api/cron/limpiar` (protected by `CRON_SECRET`) to delete expired demos and sessions. Real accounts are never touched.

## Author

**Felipe Goez** · [Portfolio](https://jfgoezs.online/) · [LinkedIn](https://www.linkedin.com/in/jfgoezs/)
