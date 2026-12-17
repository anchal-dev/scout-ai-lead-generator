# Setup Guide: All APIs, Step by Step

This guide takes you from a fresh clone to a running app, with every API key it uses.
Plan on about 15 minutes for the required setup. Everything marked **optional** can wait.

| # | Service | Env vars | Required? | What breaks without it |
|---|---------|----------|-----------|------------------------|
| 1 | PostgreSQL | `DATABASE_URL`, `DIRECT_URL` | **Yes** | The app can't store users, businesses or leads |
| 2 | CloudHike Auth | `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY` | **Yes** | Nobody can sign up or sign in |
| 3 | Kimi (Moonshot AI) | `KIMI_API_KEY` (+ `KIMI_*` options) | **Yes** | Business analysis and lead generation fail |
| 4 | Tavily | `TAVILY_API_KEY` | Optional | Web search falls back to DuckDuckGo |
| 5 | SearXNG | `SEARXNG_URL` | Optional | No last-resort search fallback |
| 6 | Hunter.io | `HUNTER_API_KEY` | Optional | Fewer emails found for leads |
| 7 | Reddit app | `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` | Optional | Reddit search can fail if Reddit blocks your server's IP |
| 8 | GitHub token | `GITHUB_TOKEN` | Optional | GitHub issue search hits rate limits sooner |
| 9 | CloudHike Cloud Computer | `COMPUTERS_API_URL`, `COMPUTERS_API_KEY` | Optional | **Deep search** only runs the public-web phase |
| 10 | CloudHike Jobs | `JOBS_API_URL`, `JOBS_API_KEY`, `APP_URL` | Production only | Schedules don't run on their own; runs stay in-process |

> **Security:** every key below is server-only. Put them in `.env.local` (already git-ignored).
> Never prefix them with `NEXT_PUBLIC_`, never commit them, never paste them into client code.

---

## Step 0: Prerequisites

- **Node.js 20+** (`node -v`)
- **npm** (ships with Node)
- **Git**
- A **CloudHike.dev** account (free): <https://cloudhike.dev>. It provides auth, and can also host your database, cloud computer and jobs.

## Step 1: Install and create your env file

```bash
git clone <your-repo-url>
cd leads-generator-agent-starter-project
npm install
cp .env.example .env.local
```

From here on, every value goes into **`.env.local`**.

---

## Step 2: PostgreSQL database (required)

The app uses Drizzle ORM with Postgres. Pick **one** option.

### Option A: CloudHike Postgres (easiest)

1. Sign in at <https://cloudhike.dev> and create a project (or open an existing one).
2. Deploy the **Database (Postgres)** service.
3. Open the project's environment/connection details and copy the connection string.
4. In `.env.local`:
   ```env
   DATABASE_URL=postgresql://...   # pooled connection, used by the app
   DIRECT_URL=postgresql://...     # direct connection, used by migrations
   ```
   If you're given only one URL, use it for both.

### Option B: Local Postgres

1. Install Postgres (`brew install postgresql@16 && brew services start postgresql@16` on macOS, or use Docker:
   `docker run -d --name scout-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16`).
2. Create a database: `createdb scout` (or `docker exec -it scout-db createdb -U postgres scout`).
3. In `.env.local`:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/scout
   DIRECT_URL=postgresql://postgres:postgres@localhost:5432/scout
   ```

### Apply the schema

```bash
npm run db:migrate
```

This applies every migration in [drizzle/](drizzle/). To browse your data: `npm run db:studio`.

---

## Step 3: CloudHike Auth (required)

Handles email/password and Google sign-in. See [lib/auth.ts](lib/auth.ts).

1. In your CloudHike project, deploy the **Auth** service.
2. Copy its values from the project's environment page:
   ```env
   AUTH_URL=https://...              # the Auth service base URL
   AUTH_PUBLISHABLE_KEY=...
   AUTH_SECRET_KEY=...
   ```
3. **Google sign-in (optional):** turn on the Google provider in the Auth service settings.
   The app sends users back to `<your-origin>/auth/callback`. If CloudHike asks for allowed redirect URLs, add:
   - `http://localhost:3000/auth/callback` (local)
   - `https://your-domain.com/auth/callback` (production)

Also set:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 4: Kimi / Moonshot AI (required)

Kimi plans searches, qualifies leads, drafts messages and analyzes businesses. See [lib/ai/kimi.ts](lib/ai/kimi.ts).

1. Go to <https://platform.moonshot.ai> and sign up.
2. Add credit under **Billing**. The API won't answer without a balance.
3. Open **API Keys** → **Create API Key**, then copy it (it's shown only once).
4. In `.env.local`:
   ```env
   KIMI_API_KEY=sk-...
   KIMI_BASE_URL=https://api.moonshot.ai/v1
   KIMI_MODEL=kimi-k3.1-pro
   KIMI_REASONING_EFFORT=low        # low | high | max  (low is fastest and cheapest)
   KIMI_OFFICIAL_TOOLS=fetch        # add ",web-search" for competitor research (billed per call)
   KIMI_VISION=true                 # set false if your model rejects image input
   ```

> If your account is on the China platform (<https://platform.moonshot.cn>), set `KIMI_BASE_URL=https://api.moonshot.cn/v1`.

**Checkpoint:** you can now run the app.

```bash
npm run dev
```

Open <http://localhost:3000>, sign up, add a business and click **Generate leads**.
Steps 5–11 are optional upgrades.

---

## Step 5: Tavily web search (optional, free tier)

Better web results than the DuckDuckGo fallback. See [lib/ai/tools/web-search.ts](lib/ai/tools/web-search.ts).

1. Sign up at <https://app.tavily.com>.
2. Copy the API key from the dashboard (starts with `tvly-`).
3. `TAVILY_API_KEY=tvly-...`

Search order: Tavily → DuckDuckGo HTML → SearXNG.

## Step 6: SearXNG (optional, self-hosted)

A last-resort search fallback you run yourself.

1. Run it with Docker:
   ```bash
   docker run -d --name searxng -p 8080:8080 searxng/searxng
   ```
2. Enable JSON output: in the container's `settings.yml`, add `json` under `search.formats`, then restart the container.
3. `SEARXNG_URL=http://localhost:8080`

## Step 7: Hunter.io email finder (optional)

Used only when no public email turns up on the post, bio or company site. See [lib/ai/tools/find-email.ts](lib/ai/tools/find-email.ts).

1. Sign up at <https://hunter.io> (the free plan includes monthly searches).
2. Go to **API** (<https://hunter.io/api-keys>) and copy your key.
3. `HUNTER_API_KEY=...`

## Step 8: Reddit app (optional)

Needed only if Reddit blocks the public JSON search from your server's IP (common on cloud hosts). It's app-only, read-only OAuth: no user login, nothing is posted.

1. Sign in to Reddit and open <https://www.reddit.com/prefs/apps>.
2. Click **create another app…**
3. Fill in:
   - **name:** anything, e.g. `scout-lead-finder`
   - **type:** select **script**
   - **redirect uri:** `http://localhost:3000` (required by the form, not used)
4. Click **create app**.
5. Copy the values:
   - The string under the app name (below "personal use script") → `REDDIT_CLIENT_ID`
   - **secret** → `REDDIT_CLIENT_SECRET`

## Step 9: GitHub token (optional)

Raises GitHub search rate limits. No scopes are needed.

1. Open <https://github.com/settings/tokens?type=beta> → **Generate new token**.
2. Name it, set an expiry, choose **Public repositories (read-only)** and leave every permission at its default.
3. Generate and copy it.
4. `GITHUB_TOKEN=github_pat_...`

---

## Step 10: CloudHike Cloud Computer for Deep search (optional)

**Deep search** drives a Linux desktop with Chrome, where each user signs in to their own X / LinkedIn / Instagram / Reddit / Facebook. See [lib/computer/client.ts](lib/computer/client.ts) and the [README](README.md#deep-search-cloud-computer).

1. In your CloudHike project, deploy the **Cloud Computer** service.
2. Copy its values:
   ```env
   COMPUTERS_API_URL=https://...
   COMPUTERS_API_KEY=...
   ```
3. Restart `npm run dev`, open **Connect socials** in the app, start the computer and sign in to the networks you want searched.

Free-plan limits: $1.00/month of computer time, a 3-minute idle auto-stop and 3 computers running at once.
Docs: <https://cloudhike.dev/docs/md/computers>

---

## Step 11: CloudHike Jobs for production and schedules (production only)

In local dev the agent runs in-process and **ignores these values**. They're used only when **all** of these hold:
`NODE_ENV=production`, all three vars are set, and `APP_URL` is a public URL (not `localhost`).

1. In your CloudHike project, deploy the **Jobs** service.
2. Copy its values and set your public URL:
   ```env
   JOBS_API_URL=https://...
   JOBS_API_KEY=...
   APP_URL=https://your-domain.com
   ```
3. CloudHike calls back these routes, signed with `x-cloudhike-signature`:
   - `POST /api/jobs/lead-agent` runs a lead search
   - `POST /api/jobs/scheduled-run` runs a scheduled search
   - `POST /api/jobs/webhook` reports a run's outcome

Without Jobs you can still create schedules on localhost and test them with **Run now**.
Docs: <https://cloudhike.dev/docs/md/jobs>

---

## Other settings

```env
MOCK_LEADS=true               # shows sample leads when none are found; set false for real use
PRO_MAX_LEADS_PER_RUN=100     # upper limit on leads per Pro search
ALLOW_PLAN_TOGGLE=false       # true lets you switch Free/Pro on a test deployment (always on in dev)
DEBUG_DEEP=                   # set to 1 to log Deep search decisions to the server console
```

---

## Minimal `.env.local` to get started

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/scout
DIRECT_URL=postgresql://postgres:postgres@localhost:5432/scout

AUTH_URL=https://...
AUTH_PUBLISHABLE_KEY=...
AUTH_SECRET_KEY=...

KIMI_API_KEY=sk-...
KIMI_BASE_URL=https://api.moonshot.ai/v1
KIMI_MODEL=kimi-k3.1-pro
```

---

## Troubleshooting

| Error / symptom | Fix |
|-----------------|-----|
| `AUTH_URL is not set` | Fill in Step 3, then restart `npm run dev` |
| `KIMI_API_KEY is not set` | Fill in Step 4, then restart the dev server |
| Kimi returns 401 | Wrong key, or a `.ai` key used against `.cn` (or the reverse). Check `KIMI_BASE_URL` |
| Kimi returns 429 or "insufficient balance" | Add credit on the Moonshot platform |
| Kimi image/vision error | Set `KIMI_VISION=false` |
| `db:migrate` fails to connect | Check that Postgres is running and `DIRECT_URL` is correct. Special characters in the password must be URL-encoded |
| Google sign-in returns an error | Enable Google in CloudHike Auth and allow the `/auth/callback` redirect URL |
| Deep search only returns web results | `COMPUTERS_*` missing, no social connected, or computer credits used up |
| "The cloud computer service rejected the API key" | Check `COMPUTERS_API_KEY` |
| Schedules never fire on their own | Expected on localhost. Use **Run now**, or set up Step 11 in production |
| Reddit returns nothing on a server | Add the Reddit app from Step 8 |
| Changed `.env.local` but nothing changed | Restart `npm run dev`. Env vars load only at startup |
