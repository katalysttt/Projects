# Alliance

AI-powered workflow automation for remote teams. Alliance connects to the
tools your team already uses (Slack, Asana, Google Drive), learns your task
patterns, and automatically builds and runs workflows — chasing overdue
tasks, assigning work, and keeping everyone visible in one dashboard.

> Do the work. Alliance handles the rest.

This is a real, working MVP: actual OAuth integrations, a Postgres-backed
data model, and an AI workflow builder powered by Claude — not a mockup.
It ships with no credentials configured, so every integration fails with a
clear, actionable error message until you add your own API keys (see
below). No functionality is faked.

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack) + **Tailwind CSS v4**
- **Postgres** via **Prisma**
- **NextAuth v5** (credentials login, JWT sessions)
- **Claude (Anthropic API)** for AI workflow generation
- Real OAuth clients for **Slack**, **Asana**, and **Google Drive**

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Postgres

Any Postgres works — local, [Neon](https://neon.tech), [Supabase](https://supabase.com),
or [Vercel Postgres](https://vercel.com/storage/postgres). Locally:

```bash
createdb alliance
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`. At minimum, set `DATABASE_URL`, `NEXTAUTH_URL`,
`NEXTAUTH_SECRET`, and `TOKEN_ENCRYPTION_KEY` to run the app and use
email/password auth. Each integration (Slack, Asana, Google Drive) and the
AI workflow builder (Anthropic) work independently — connect only the ones
you have credentials for; the rest show a clear "not configured" message
in the UI instead of crashing. Setup instructions for each provider are
inline in `.env.example`.

### 4. Run the database migration

```bash
npx prisma migrate dev
```

### 5. Start the app

```bash
npm run dev
```

Visit `http://localhost:3000`, sign up, and you'll land in a workspace
dashboard.

## How it works

- **Auth & workspaces** — every signup creates a `User` and a `Workspace`
  (`prisma/schema.prisma`). All data (integrations, tasks, workflows) is
  scoped to a workspace.
- **Integrations** (`src/lib/integrations/`) — real OAuth flows for Slack,
  Asana, and Google Drive. Tokens are AES-256-GCM encrypted at rest
  (`src/lib/crypto.ts`) before being stored.
- **Task sync** (`/api/tasks/sync`) — pulls tasks assigned to the connected
  Asana account into a unified `Task` table, which powers the dashboard and
  the overdue-detection logic.
- **AI Workflow Builder** (`src/lib/ai/workflowBuilder.ts`) — calls Claude
  with the workspace's connected tools and a sample of its tasks, and gets
  back a structured workflow (trigger + steps) via tool use. Generated
  workflows start as `DRAFT` and must be activated.
- **Automated follow-ups** (`src/lib/workflow-engine.ts`,
  `/api/cron/follow-ups`) — on each cron tick, `ACTIVE` workflows with an
  `task_overdue` trigger are evaluated against the workspace's overdue
  tasks, and a Slack reminder is posted for each one that hasn't been
  nudged recently.

## Setting up the follow-up cron

`/api/cron/follow-ups` needs to be hit periodically by an external
scheduler, authenticated with `Authorization: Bearer <CRON_SECRET>`.

- **Vercel**: add a `vercel.json` cron entry pointing at this route, or use
  the Vercel Cron dashboard.
- **Anywhere else**: any scheduler that can make an authenticated HTTP
  request works — GitHub Actions, cron-job.org, a simple `cron` entry
  calling `curl`.

## Deployment notes

- Deploys cleanly to Vercel: connect the repo, set the environment
  variables from `.env.example`, and point `DATABASE_URL` at a managed
  Postgres instance.
- Remember to add each OAuth app's redirect URI once `NEXTAUTH_URL` is your
  production domain (Slack, Asana, and Google Console redirect URIs are all
  keyed off it).

## What's intentionally out of scope for this MVP

Matching the deck's Phase 1 scope — task auto-*reassignment* and
auto-*creation* steps are defined in the workflow schema but not yet wired
to Asana's write API (only the `slack_message` follow-up step is live). A
bug tracker, mobile app, and enterprise API are explicitly Year 2 per the
roadmap.
