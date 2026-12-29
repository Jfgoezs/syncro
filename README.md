# Syncro

Personal organizer that brings daily tasks, a calendar and gym routines together in one full-stack web app.

**[Live demo](https://syncro.jfgoezs.online/)** · Next.js 16 · React 19 · Prisma · PostgreSQL

![Syncro home screen](docs/screenshot.png)

> 🇪🇸 Organizador personal que reúne tareas diarias, agenda y rutinas de ejercicio en una sola aplicación web full-stack.

## Features

**Daily tasks**
- Create and delete recurring tasks, and mark them as done for each day
- Daily progress bar and a monthly completion chart

**Calendar**
- Create, edit and delete events
- Month and week views
- Email reminders for events in the next 24 hours, sent through an API endpoint

**Workouts**
- Create routines and add exercises to them
- Log repetitions, weight and notes, and review the history of each exercise

The interface is in Spanish and adapts to mobile and desktop.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js (App Router), React, Ant Design, Framer Motion, Recharts |
| Backend | Next.js Route Handlers, Nodemailer |
| Database | PostgreSQL (Neon), Prisma ORM |
| Deployment | Vercel |

## Project structure

```
app/
  api/          REST endpoints: tasks, events, workouts, reminders
  calendar/     Calendar module
  tasks/        Daily tasks module
  workouts/     Workout routines module
  components/   Shared components
lib/            Email service
prisma/         Database schema and seed data
```

## Getting started

You need Node.js 20.9 or later and a PostgreSQL database.

```bash
git clone https://github.com/Jfgoezs/syncro.git
cd syncro
npm install
cp .env.example .env    # then fill in your own values
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To load sample data, run `node prisma/seed.js`.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail account and app password used for reminders |
| `CRON_SECRET` | Bearer token required by the `/api/cron` endpoints |
| `DEMO_MODE` | `true` only on the public demo; enables the daily data reset |
| `NEXT_PUBLIC_BASE_URL` | Public URL of the app |

## Demo data

The live demo runs on its own database with `DEMO_MODE=true`. A daily Vercel cron calls `/api/cron/restore-demo` (protected by `CRON_SECRET`), which **deletes everything** and reloads fictional data from `lib/demo.mjs`, with dates relative to today. Locally, `npm run db:seed:demo` does the same. Without `DEMO_MODE=true` neither one touches the database.

## Author

**Felipe Goez** · [Portfolio](https://jfgoezs.online/) · [LinkedIn](https://www.linkedin.com/in/jfgoezs/)
