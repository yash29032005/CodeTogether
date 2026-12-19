# CodeTogether

CodeTogether is a DSA practice workspace that keeps the problem, data-structure
visualizer, sketchpad, code editor, AI coach, study room, notes, and revision
progress together in one signed-in flow.

## Product flow

1. Sign in with Google, GitHub, or a verified email/password account.
2. Click **Start Coding**.
3. Open the unified `/editor` workspace.
4. Choose a problem, visualize its data structure, sketch the idea, code,
   run tests, write a note in your own words, and track revision stages.

There is no separate Practice product. Legacy `/practice` links redirect into
the same workspace.

## Features

- **NeetCode 75 / 150 / 250 lists**: switch between the three roadmaps in the
  workspace (Blind 75 ⊂ NeetCode 150 ⊂ NeetCode 250, 250 unique problems
  across 18 patterns). Every problem has a detailed original description,
  three input/output examples, hints, starter code, list badges, and a link
  to the matching LeetCode problem. Selection persists in the URL
  (`?list=75|150|250`) and local storage; default is NeetCode 150.
- **Problem-specific visualizer**: the original 25 problems have bespoke
  visualizers (array + hash map, sets, pointers, windows, stacks, linked
  lists, trees, DP tables); every other catalog problem gets a pattern
  walkthrough built from its hints. Inputs are editable and steps can be
  played or scrubbed manually.
- **Custom sketchpad**: themed drawing canvas with colours, eraser, undo/redo,
  planning guide, PNG export, per-problem saving, and room sync. Excalidraw is
  no longer used.
- **Code editor and real tests**: Monaco JavaScript editor with sandboxed
  in-browser test execution for the original 25 problems. Other catalog
  problems say clearly that built-in tests are not available yet and point
  at the examples / LeetCode sync instead of pretending to run tests.
- **AI coach**: hint-first Gemini coaching with built-in hint fallback.
- **Study rooms**: room codes, presence (who is editing/drawing), chat with
  typing indicator, live code + sketch sync over Socket.IO.
- **Revision tracking**: Not started → In progress → Completed → Revision 1 →
  Revision 2 → Revision 3 → Mastered.
- **Own-words notes**: one persistent note per problem, with prompts for the
  key trick, mistakes to avoid, and what to remember next time.
- **LeetCode sync**: syncs recent accepted problems from a public LeetCode
  profile and marks matching roadmap problems Completed without downgrading
  manual revision stages. A solved-list import backfills older completions.

## Authentication and persistence

- Google OAuth, GitHub OAuth, and email/password accounts.
- Password signup validates the email format/domain and requires clicking a
  verification link before sign-in.
- Sessions are server-side and slide forward on use. Redis is the primary
  session store when `REDIS_URL` is configured; MongoDB is the automatic
  fallback.
- MongoDB stores durable learning memory: status, notes, code, sketch strokes,
  visualizer inputs, bookmarks, hints, and LeetCode completion source.
- Guests see a normal signed-out state. Opening the site does not show a
  “token has expired” alert.

## Tech stack

- React, Vite, Tailwind CSS, Monaco Editor
- Node.js, Express, Socket.IO
- MongoDB with Mongoose
- Redis for persistent sessions
- Google Gemini for the AI coach
- Brevo HTTPS API / SMTP / Resend for verification email

## Local setup

### Client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

`client/.env`:

```env
VITE_API_URL=http://localhost:9000
```

### Server

```bash
cd server
npm install
cp .env.example .env
npm start
```

See [`server/.env.example`](server/.env.example) for every variable.

Required for the core app:

```env
PORT=9000
MONGO_URL=mongodb://127.0.0.1:27017/codetogether
WEB_URL=http://localhost:5173
API_BASE_URL=http://localhost:9000
SECRETKEY=<existing legacy secret for old-cookie migration>
```

Recommended for persistent sessions:

```env
REDIS_URL=redis://127.0.0.1:6379
SESSION_TTL_DAYS=30
```

OAuth callback URLs to register:

```text
Google: <API_BASE_URL>/api/auth/google/callback
GitHub: <API_BASE_URL>/api/auth/github/callback
```

Email verification supports the Brevo HTTPS API (recommended — works with a
verified sender email, no owned domain needed, and no SMTP port, so it works
on hosts like Render's free tier that block outbound SMTP), SMTP (Brevo,
Gmail app password, or any SMTP provider), or the Resend API (needs a
verified sending domain). Providers are checked in that order:

```env
# Brevo API example (key from Brevo Settings -> SMTP & API -> API Keys;
# this is not the SMTP key)
BREVO_API_KEY=
EMAIL_FROM=CodeTogether <your-verified-email@example.com>
```

Or SMTP, where outbound SMTP ports are open:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=<SMTP login from Brevo Settings -> SMTP & API>
SMTP_PASS=<Brevo SMTP key>
EMAIL_FROM=CodeTogether <your-verified-email@example.com>
```

Or, with Resend:

```env
RESEND_API_KEY=
EMAIL_FROM=CodeTogether <verify@your-domain.example>
```

The AI coach is optional:

```env
AI_API_KEY=
```

Without `AI_API_KEY`, the coach returns built-in progressive hints.

## LeetCode sync note

LeetCode's public profile data exposes recent accepted submissions, not a
complete solved-history list. CodeTogether syncs the latest accepted
submissions it can access and provides a one-time solved-list import for older
completions. It never asks for a LeetCode password or session cookie.

## Deployment checklist

- Set `VITE_API_URL` before building the client.
- Set `WEB_URL` to the exact deployed client origin.
- Set `API_BASE_URL` to the exact deployed API origin.
- Provision Redis and set `REDIS_URL`.
- Configure Google/GitHub OAuth credentials and callback URLs.
- Configure email: Brevo API key + verified sender (no domain needed; required on Render free tier, which blocks SMTP ports), SMTP, or Resend with a verified sending domain.
- Set `AI_API_KEY` if live Gemini coaching is required.
- Redeploy both client and server after merging.

## Blog, SEO, and analytics

- **Blog** (`/blog`, `/blog/:slug`): 12 original DSA/coding-interview articles
  targeting searches like "NeetCode 150 roadmap", "Blind 75 vs NeetCode 250",
  and "LeetCode patterns cheat sheet", with per-page title/meta/Open Graph/
  canonical tags and Article JSON-LD structured data. Content lives in
  `client/src/data/blogPosts.js`.
- **Sitemap action required:** `client/public/sitemap.xml` and
  `client/public/robots.txt` contain the placeholder `codetogether-ls34.onrender.com`.
  Replace it with the real deployed frontend domain (no trailing slash),
  redeploy the client, then submit `https://<your-domain>/sitemap.xml` in
  Google Search Console.
- **Analytics** (`/analytics`): a public dashboard (total views, unique
  visitors per day, 30-day growth, registered users, problems completed,
  total/average time on site) backed by first-party events.
  - `POST /api/analytics/collect` records a pageview/heartbeat.
  - `GET /api/analytics/summary` returns public aggregates only.
  - Privacy: visitor/session ids are random client values stored only as
    salted SHA-256 hashes; no raw IP addresses, no query strings, referrer
    hostname only, Do Not Track honored. Analytics counts from the day this
    feature is deployed; there is no historical backfill.


## License

Apache License 2.0. See [LICENSE](./LICENSE).
