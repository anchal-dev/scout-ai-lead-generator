
# Scout — AI Lead Generator Agent

Scout is an AI-powered lead generation and qualification platform built with **Next.js 16**, **TypeScript**, **PostgreSQL**, **Drizzle ORM**, **Kimi K3.1 Pro**, and **CloudHike** (Auth, Jobs, and Cloud Computer).

Given a business website, Scout analyzes the product, extracts an Ideal Customer Profile (ICP), searches public communities and the web for high-intent buyer signals, enriches leads with publicly available contact emails, and drafts personalized outreach (reply comments, DMs, and cold emails).

**Live Demo:** [Scout – AI Lead Generator](https://ai-lead-genertaor-platform-scout-ai.vercel.app/)

**GitHub Repository:** [anchal-dev/scout-ai-lead-generator](https://github.com/anchal-dev/scout-ai-lead-generator)

> **Setup walkthrough:** See [SETUP.md](https://github.com/anchal-dev/scout-ai-lead-generator/blob/main/SETUP.md) for step-by-step instructions on obtaining every external API key.

---

## Features

- **Automated Business Analysis (`POST /api/business`)**: Crawls a company's website and uses Kimi to extract tagline, summary, industry, product type, features, pricing, ICP, keywords, and competitors via Server-Sent Events (SSE).

- **AI Lead Discovery & Qualification (`quick` mode)**:
  1. Plans 8–12 buyer-intent search queries with Kimi.
  2. Searches public sources: **Reddit** (public JSON → optional app-only OAuth → web fallback), **Hacker News** (Algolia), **Bluesky**, **GitHub Issues**, and **Web Search** (`Tavily → DuckDuckGo HTML → SearXNG`).
  3. Scores each candidate on **intent** and **ICP fit** (`0–100`) and persists qualified leads to PostgreSQL.
  4. Searches for **public** email addresses only (post/bio → company `/contact`, `/about`, `/team` → optional Hunter.io; never guessed).
  5. Drafts a reply comment, a direct message, and (when an email is found) a cold email.

- **Deep Search (`deep` mode via CloudHike Cloud Computer)**:
  - Runs the public-web phase (~90 seconds), then continues on a per-user CloudHike Linux desktop with persistent Chrome sign-ins (X, LinkedIn, Instagram, Reddit, Facebook).
  - Read-only by design: clicks only allowlisted expansion controls (`Show more replies`, `Load more comments`, `…see more`) and never auto-posts, likes, follows, or bypasses CAPTCHAs.
  - Supports **human-in-the-loop** pause/resume when encountering a login wall, CAPTCHA, or 2FA.

- **Plans, Quotas & Scheduling**:
  - **Free**: 2 searches/day, up to 5 leads/search.
  - **Pro**: 10 searches/day, up to `PRO_MAX_LEADS_PER_RUN` (default `100`) leads/search, and up to 5 enabled schedules (daily, weekdays, or weekly in any IANA time zone).
  - Local development supports toggling plans in **Billing** and testing schedules immediately with **Run now**.

- **Live Run Tracking**: Floating progress card persists across dashboard navigation and auto-expires stale runs after 7 minutes.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19, Server Actions)
- **Language**: TypeScript 5
- **UI**: Tailwind CSS v4, shadcn/ui, Base UI, Lucide icons, Recharts
- **Database**: PostgreSQL (Neon or local Postgres) + Drizzle ORM & Drizzle Kit
- **AI & Crawling**: Kimi K3.1 Pro (`openai` SDK + Moonshot Formula API), Cheerio
- **Auth & Background Execution**: CloudHike Auth, Next.js `after()` (local dev), CloudHike Jobs & Cloud Computer (production / deep search)

---

## Architecture

```text
app/
  (auth)/                 # Sign-in and sign-up pages
  (app)/                  # Authenticated app: dashboard, leads, runs/[id], schedules, connect, billing
  auth/                   # Google OAuth redirect (/auth/google) and callback (/auth/callback)
  actions/                # Server Actions (auth, business, leads, plan, schedules)
  api/
    business/             # SSE business analysis endpoint
    leads/                # Lead generation trigger, run status, resume/stop controls
    computer/             # CloudHike Cloud Computer lifecycle & live preview endpoints
    jobs/                 # CloudHike Jobs webhook & scheduled-run endpoints (HMAC verified)

db/
  index.ts                # postgres-js + Drizzle client
  schema.ts               # Users, businesses, lead_runs, leads, lead_schedules, computers, social_connections

drizzle/                  # Versioned SQL migrations (0000_init .. 0004_plans_and_schedules)

lib/
  auth.ts                 # CloudHike Auth client, cookie session & user sync
  plans.ts                # Daily quota locking, usage tracking & stale run cleanup
  ai/
    kimi.ts               # Kimi API client & official Formula tools loader
    business-agent.ts     # Website crawler + structured business profiler
    lead-agent.ts         # Multi-source search, qualification, email finder & outreach drafter
    computer-agent.ts     # Deep-search Cloud Computer browser agent
    tools/                # Reddit, HN, Bluesky, GitHub, Web search, page fetcher, email finder
  computer/               # CloudHike Cloud Computer REST + CDP helper
  jobs/                   # Background runner (after() vs CloudHike Jobs) & recurring scheduler
```

### Background Runner Behavior

- **Local development**: `POST /api/leads/generate` creates a `lead_runs` row and executes `runLeadAgent()` in-process via Next.js `after()`. No public tunnel is needed.

- **Production**: When `NODE_ENV=production` and `JOBS_API_URL`, `JOBS_API_KEY`, and a public `APP_URL` are configured, runs are dispatched to [CloudHike Jobs](https://cloudhike.dev/docs/md/jobs) (`/api/jobs/lead-agent`, signed with `x-cloudhike-signature`, 300s timeout, no retries) with outcomes reported to `/api/jobs/webhook`. If CloudHike Jobs is unreachable, the app falls back to the local runner.

---

## Installation

### Prerequisites

- **Node.js 20+** (22+ recommended) and **npm**
- **PostgreSQL** database (e.g., [Neon](https://neon.com) or local Postgres 16+)
- **CloudHike Auth** project (`AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`)
- **Moonshot / Kimi API key** (`KIMI_API_KEY`)

### Setup Steps

```bash
git clone https://github.com/anchal-dev/scout-ai-lead-generator.git
cd scout-ai-lead-generator
npm install
```

Create your local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Configure the environment variables in `.env.local` before starting the application.

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials.

**Never commit `.env.local` or expose server-only keys in client code.**

### Required Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | Base URL of the app (e.g. `http://localhost:3000`) |
| `DATABASE_URL` | Pooled PostgreSQL connection string used by the application |
| `DIRECT_URL` | Direct (unpooled) PostgreSQL connection string used by Drizzle migrations |
| `AUTH_URL` | CloudHike Auth service base URL |
| `AUTH_PUBLISHABLE_KEY` | CloudHike Auth publishable API key |
| `AUTH_SECRET_KEY` | CloudHike Auth secret key |
| `KIMI_API_KEY` | Moonshot AI API key |
| `KIMI_BASE_URL` | Moonshot API base URL (`https://api.moonshot.ai/v1` or `.cn/v1`) |
| `KIMI_MODEL` | Model ID (default: `kimi-k3.1-pro`) |

### Optional Variables

| Variable | Default / Notes |
|----------|-----------------|
| `KIMI_REASONING_EFFORT` | `low` \| `high` \| `max` (default `low`) |
| `KIMI_OFFICIAL_TOOLS` | Comma-separated Kimi official tools (default `fetch`) |
| `KIMI_VISION` | `true` \| `false` — disables screenshot vision input if set to `false` |
| `TAVILY_API_KEY` | Optional Tavily search key (falls back to DuckDuckGo HTML if unset) |
| `SEARXNG_URL` | Optional self-hosted SearXNG base URL (last-resort search fallback) |
| `HUNTER_API_KEY` | Optional Hunter.io key for email lookup fallback |
| `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET` | Optional Reddit script-app OAuth for server IPs blocked by Reddit public JSON |
| `GITHUB_TOKEN` | Optional read-only GitHub PAT to raise issue search rate limits |
| `COMPUTERS_API_URL` / `COMPUTERS_API_KEY` | Optional CloudHike Cloud Computer credentials for **Deep search** |
| `JOBS_API_URL` / `JOBS_API_KEY` / `APP_URL` | Production-only CloudHike Jobs credentials and public app callback URL |
| `MOCK_LEADS` | `true` by default; set to `false` to disable sample fallback leads |
| `PRO_MAX_LEADS_PER_RUN` | Technical ceiling for Pro searches (default `100`) |
| `ALLOW_PLAN_TOGGLE` | `false` in production; `true` enables Free/Pro toggle on test deployments (always enabled in `dev`) |

---

## Database Setup & Migrations

Scout uses **Drizzle ORM** (`drizzle.config.ts`) with PostgreSQL.

### Option A: Neon PostgreSQL (Recommended)

1. Create or link a Neon project via the [Neon Console](https://console.neon.tech/).
2. Set `DATABASE_URL` (pooled) and `DIRECT_URL` (unpooled, e.g. `DATABASE_URL_UNPOOLED`) in `.env.local`.
3. Apply the schema migrations:

```bash
npm run db:migrate
```

### Option B: Local PostgreSQL

```bash
docker run -d --name scout-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16
docker exec -it scout-db createdb -U postgres scout
```

Set both `DATABASE_URL` and `DIRECT_URL` in `.env.local` to:

```text
postgresql://postgres:postgres@localhost:5432/scout
```

Then run:

```bash
npm run db:migrate
```

### Useful Database Scripts

- `npm run db:migrate` — Apply SQL migrations in `drizzle/`
- `npm run db:generate` — Generate new Drizzle migration files from `db/schema.ts`
- `npm run db:push` — Push schema directly during rapid prototyping
- `npm run db:studio` — Open Drizzle Studio to inspect tables and rows

---

## Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run ESLint:

```bash
npm run lint
```

Build for production:

```bash
npm run build
```

Start the production server after building:

```bash
npm run start
```

---

## Deep Search (Cloud Computer)

**Generate leads → Deep search** runs two phases in one run (shared counters, deduplication by post/profile URL, 5-minute budget):

1. **Public web** (~90 seconds): The standard public-web lead discovery workflow.
2. **Cloud computer** (remaining time, maximum 40 browser steps): A [CloudHike Cloud Computer](https://cloudhike.dev/docs/md/computers) — a Linux desktop with Chrome — where the user can sign in to their own X, LinkedIn, Instagram, Reddit, and Facebook accounts.

For each planned search, Scout:
- Opens search URLs and scrolls through results.
- Reads page text and available post/profile links.
- Opens promising posts and examines their content.
- Expands available comments using allowlisted controls.
- Identifies authors and commenters who show buying intent.
- Opens relevant profiles to inspect publicly available professional information.
- Searches for publicly available contact emails.

### Read-Only by Design

The browser only opens URLs, scrolls, navigates back, and clicks allowlisted expansion controls such as:

- `Show more replies`
- `Show probable spam`
- `Load more comments`
- `…see more`

It never clicks Follow, Like, Reply, Repost, Connect, Message, Share, sign-in or controls inside messaging and reply boxes.

It never types, submits forms, solves CAPTCHAs, or bypasses authentication.

### Human in the Loop

When Scout encounters a login wall, CAPTCHA, or 2FA requirement:

1. The run pauses and shows an indication that user action is needed.
2. The user opens the cloud computer.
3. The user completes the required authentication manually.
4. The user selects **Done, continue**.
5. Scout resumes the workflow.

If no user response is received within the configured waiting period, that site is skipped.

### Cloud Computer Setup

Deploy the Cloud Computer service through [CloudHike](https://cloudhike.dev/docs/md/computers).

Configure the following server-side environment variables:

- `COMPUTERS_API_URL`
- `COMPUTERS_API_KEY`

Then sign in through **Connect socials**.

Each user gets an individual computer associated with their user ID. Sign-ins persist in its Chrome profile. The application database stores connection status rather than external social account passwords.

---

## Plans, Quotas & Scheduling

New accounts start on the Free plan.

| Feature | Free | Pro |
|---------|------|-----|
| Searches per day | 2 | 10 |
| Leads per search | Up to 5 | Up to configured limit |
| Scheduled searches | Not available | Up to 5 |
| Search modes | Quick and Deep | Quick and Deep |

Additional details:

- `PRO_MAX_LEADS_PER_RUN` sets the technical ceiling for Pro searches and defaults to `100`.
- Daily usage resets at midnight UTC.
- Manual and scheduled searches share the same daily quota.
- Queued, running, and successful searches use quota.
- Failed searches release their quota slot.
- The sidebar displays remaining searches and the reset countdown.

In **Plans**, users can switch between Free and Pro during development.

For test deployments, `ALLOW_PLAN_TOGGLE=true` enables the same controls. Leave this unset on public production deployments.

**Payments are not integrated.**

### Scheduling

Pro users can configure:

- Daily searches.
- Weekday searches.
- Weekly searches.

Schedules use IANA time zones and account for daylight saving changes.

For production scheduling, configure:

- `JOBS_API_URL`
- `JOBS_API_KEY`
- `APP_URL`

CloudHike calls `POST /api/jobs/scheduled-run` with the Jobs signature.

On localhost, schedules can be tested using **Run now**.

See [CloudHike recurring schedules documentation](https://cloudhike.dev/docs/jobs#recurring-schedules).

---

## CloudHike Free Plan Limits

### Cloud Computer

- Idle auto-stop after 3 minutes without mouse, keyboard or API activity.
- Idle timeout can be configured from 1–10 minutes under Cloud Computer settings.
- Stopped computers retain their files and sign-ins without running charges.
- After a day, computers are archived and may take longer to restart.
- Basic usage is billed at $0.10/hour, calculated per second while running.
- The documented allowance is $1.00 per month per account for computers.
- Up to 3 computers can run simultaneously per account.
- Up to 10 computers are allowed per project.
- Maximum runtime is 30 minutes per run.

For higher limits, see [CloudHike Plans, Limits and Billing](https://cloudhike.dev/docs/md/plans-and-billing).

---

## Security Notes

- All AI, database, authentication, and CloudHike API keys are server-only and loaded from `.env.local`.
- Never commit `.env.local` or expose secret keys in client-side code.
- Scout uses publicly available information for lead discovery.
- Scout does not automatically post outreach messages.
- Users review and manually send generated outreach.
- Cloud Computer uses allowlisted browser interactions.
- CAPTCHA, login and 2FA challenges require manual user intervention.
- Background job endpoints verify signed requests.
- User-specific ownership checks protect lead and business data.

---

## Current Development Status

Scout supports configurable integrations and can operate in different modes depending on available API credentials.

- **Tavily:** Used for external web search when configured.
- **Kimi:** Integrated as the LLM provider for business analysis, lead qualification and outreach generation.
- **Neon PostgreSQL:** Stores application data and lead records.
- **CloudHike:** Provides authentication, background jobs and cloud computer capabilities.

Some AI features require valid Moonshot API credits. When Kimi is disabled, Scout can perform search-based lead discovery, but AI-based qualification and personalized message generation are unavailable.

Search-based discoveries, mock data and AI-qualified results should be treated as distinct result types.

---

## Project Links

- **Live Demo:** [Scout – AI Lead Generator](https://ai-lead-genertaor-platform-scout-ai.vercel.app/)
- **GitHub Repository:** [anchal-dev/scout-ai-lead-generator](https://github.com/anchal-dev/scout-ai-lead-generator)
- **Setup Guide:** [SETUP.md](https://github.com/anchal-dev/scout-ai-lead-generator/blob/main/SETUP.md)
- **CloudHike Documentation:** [cloudhike.dev](https://cloudhike.dev/)
- **Neon Documentation:** [neon.com/docs](https://neon.com/docs)
