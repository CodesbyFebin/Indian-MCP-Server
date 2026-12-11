# mcpserver.in

An India-region **MCP server directory, evidence ledger and hosting control plane**, built on
Next.js 16 (App Router, Turbopack, Cache Components) with TypeScript strict mode.

Every listing in the directory is backed by an **append-only evidence ledger**: a claim, a source URL
a stranger can open, and a sha256 proof hash. Every tool call through the gateway is scope-checked,
residency-pinned, redacted for DPDP and written to an audit log that has no UPDATE or DELETE grant.

---

## Quick start

```bash
npm install
cp .env.example .env.local     # optional — every value has a safe default
npm run dev                    # http://localhost:3000
```

No database is required to run it. With `DATABASE_URL` unset, the app serves a **seeded local
repository** (21 servers, 61 tools, 51 evidence rows), so `npm run dev` works on a clean checkout.

Production build:

```bash
npm run build && npm start
```

Full verification (what CI runs):

```bash
npm run verify      # typecheck → lint → unit tests → production build
npm run e2e         # Playwright, desktop + mobile projects
```

---

## STDIO Workspace

Open `/stdio-workspace` to author MCP template tools, attach read-only HTTPS JSON connectors and install reusable JSON plugins. The editor saves the project in the browser. The test bench evaluates saved templates and previews the HTTP request for a connector.

Download the ZIP, unpack it, and run `npm install` in the exported folder using Node.js 22 or later. Copy the Claude Desktop or VS Code example, replace the absolute path and reload the MCP client. The exported server runs locally over STDIO. Supply connector credentials through the named local environment variable.

The public workspace is linked from `/sitemap.xml`, `/llms.txt` and `/llms-full.txt`. Retrieve its focused documentation at `/llms.mdx/docs/stdio-workspace/content.md`.

## OVSE signature verification

`/ovse` calls the dedicated MCP service over Streamable HTTP at `/api/ovse/mcp`.
Run `npm run start:ovse:stdio` to expose the same tool locally over STDIO. The tool accepts one selector for a built-in signed or altered sample and checks a real detached Ed25519 signature using the demo public key. The receipt contains only the result.

The searchable `/docs` hub links its public policy pages, guides, real catalog endpoints and raw Markdown. Verify the combined production build with `npm run verify`, then install Playwright Chromium and run `npm run e2e`.

## What is in the box

| Area | Routes |
|---|---|
| Marketing | `/`, `/protocol`, `/glossary`, `/methodology`, `/faq`, `/pricing`, `/report/india-mcp-2026` |
| Directory | `/servers`, `/servers/[slug]`, `/servers/[slug]/evidence`, `/servers/category/[category]` |
| Guides | `/guides`, `/guides/[track]`, `/guides/[track]/[slug]` (5 tracks, 16 guides) |
| Compliance | `/compliance/dpdp`, `/compliance/rbi-cyber` |
| Console | `/dashboard`, `/deploy`, `/credentials`, `/audit`, `/playground`, `/governance` |
| MCP endpoint | `POST /api/mcp` (stateless, spec 2026-07-28) |
| REST API | `/api/v1/servers`, `/api/v1/servers/[slug]`, `/api/v1/evidence/[serverId]`, `/api/v1/search` |
| Discovery | `/.well-known/oauth-protected-resource` (RFC 9728), `/.well-known/oauth-authorization-server` (RFC 8414) |
| SEO | `sitemap.ts`, `robots.ts`, `manifest.ts`, JSON-LD on every content page, static OG cards |

### The MCP endpoint

Stateless by design: no sessions, no SSE stream, per-request bearer auth.

```bash
curl -s http://localhost:3000/api/mcp \
  -H "Authorization: Bearer $MCP_DEMO_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"search_mcp_servers","arguments":{"query":"upi","verifiedOnly":true}}}'
```

Tools served by the directory itself: `search_mcp_servers`, `get_server_evidence`, `list_categories`,
`redact_text`, `check_residency`, and `get_dpdp_compliance_report` (gated behind `compliance:read`).

Behaviour that is deliberate:

- `GET /api/mcp` → **405** with `Allow: POST`. There is no session stream to open.
- No token → **401** with an RFC 9728 `WWW-Authenticate` challenge naming `resource_metadata`.
- Wrong scope → **403** with a challenge naming the required scope, and a `denied` audit row.
- `X-Region: us-east-1` on any API route → **451** with a reason. Residency is enforced, not declared.

---

## Architecture

```
app/
  (marketing)/        static, prerendered
  (app)/              console, request-time dynamic, Suspense-wrapped
  servers/            ISR (1h, tag "servers"); evidence route is never cached
  api/mcp/            mcp-handler 2.x + withMcpAuth
  .well-known/        RFC 9728 + RFC 8414 metadata
lib/
  db/                 drizzle schema (Postgres), repository interface, local seeded impl
  data/               seed directory, guides, glossary, FAQ
  auth/               signed bearer tokens, signed session cookie
  compliance/         DPDP redaction (Verhoeff + Luhn), residency gate
  features/           trace, changes, time machine, self-heal, breach, KYC, IndiaAI, shadow hunter
components/           design system, console lab
services/ovse/        Node.js STDIO MCP server for Ed25519 verification
migrations/           SQL schema + append-only grants and triggers
tests/                vitest unit suite, Playwright e2e suite
scripts/              Postgres seed, OG card generator
```

### Data layer

`lib/db/repository.ts` defines one `Repository` interface with two implementations:

- **`PostgresRepository`** — Drizzle + `postgres` driver, used when `DATABASE_URL` is set.
- **`LocalRepository`** — in-memory, seeded from `lib/data/servers.ts`, used otherwise.

Route handlers and RSC pages never branch on the backend. Migrate and seed Postgres with:

```bash
npm run db:generate          # or apply migrations/0001_init.sql directly
DATABASE_URL=… npm run db:migrate
DATABASE_URL=… npm run db:seed
DATABASE_URL=… psql $DATABASE_URL -f migrations/0002_append_only.sql
```

`0002_append_only.sql` revokes UPDATE/DELETE on `evidence` and `audit_log` from the application role
and installs a trigger that raises on any mutation. The ledger is append-only at the database level,
not by convention.

### Caching

| Surface | Strategy |
|---|---|
| Marketing pages | static, prerendered |
| Directory, server detail | `'use cache'` + `cacheTag("servers")` + `cacheLife("hours")` |
| Evidence ledger | never cached — reads `headers()` to opt out |
| Console | request-time, inside `<Suspense>` |
| `/api/*` | `no-store` |

Cache Components (`cacheComponents: true`) is on, so the clock is never read during render: the
session TTL check and the playground token minting both go through a cached `now` (`lib/auth/session.ts`).

---

## The seven governance controls

`/governance` runs the real modules, not illustrations:

1. **Shadow MCP hunter** — scores unregistered endpoints; no-auth + destructive tools is critical.
2. **Change review** — diffs a tool manifest; a removed field, scope escalation or destructive flip is
   breaking and needs approval.
3. **MCP Time Machine** — content-addressed manifest snapshots with a diff between any two.
4. **Self-healing** — diagnoses auth expiry, upstream outage, contract drift and latency regression;
   only reversible actions are auto-applied.
5. **Breach console** — DPDP Rules 2025 triage with the Board / Data Principal / CERT-In / RBI clocks
   computed separately from detection time.
6. **KYC tokeniser** — Aadhaar is Verhoeff-checked, then only an HMAC hash, a token ref and the last
   four digits survive. A failed check returns a DigiLocker or video-KYC fallback.
7. **IndiaAI voucher** — eligibility and the annual GPU-hour ceiling are checked before a request is
   filed.

## Security notes

- Bearer tokens are HMAC-signed claims (`mcps_<payload>.<sig>`), verified without a DB lookup; a
  tampered scope list fails the signature before any tool runs.
- Redaction runs **before** the model and **before** the audit row, with checksum validation so a
  random 12-digit id is not mangled into a fake Aadhaar match.
- Destructive tools carry `destructiveHint`; refunds and order placement are two-phase
  (intent → human approval → release).
- Security headers (CSP, HSTS, frame-deny, permissions policy) are set in `next.config.ts`.

## Environment

See `.env.example`. Nothing is mandatory; `DATABASE_URL` switches the repository to Postgres.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_URL` | `http://localhost:3000` | canonical URLs, RFC 9728 resource id |
| `DATABASE_URL` | — | Postgres; unset = local seeded repository |
| `AUTH_SERVER_URL` | `https://auth.mcpserver.in` | token issuer advertised in metadata |
| `MCP_DEMO_TOKEN` | unset | read-only token for the demo endpoint |
| `REGION_LOCK` | `asia-south1` | deployment region asserted at request time |
| `DATA_RESIDENCY_ENFORCED` | `true` | set `false` only for a non-Indian deployment |
| `SESSION_SECRET` | unset | signs session cookies and bearer tokens |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | `60000` / `120` | sliding-window limiter |

## Deliberate deviations from the build spec

Two, both documented rather than hidden:

1. **`proxy.ts` is a thin gate, not a middleware kitchen sink.** It adds a request id, enforces the
   residency pre-check and does a cheap cookie-presence check for the console. Signature verification
   stays in the pages so it can be unit-tested.
2. **OG images are pre-rendered PNGs** (`public/og/*.png`, generated by `npm run og`), not
   `next/og`. The wasm renderer behind `next/og` allocates per image and can take a small instance
   down; a static card cannot. `/api/og?slug=…` redirects to the right card.

## Scripts

```bash
npm run dev          # dev server
npm run build        # production build
npm start            # serve the build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run test         # vitest unit suite
npm run e2e          # playwright (desktop + mobile)
npm run og           # regenerate the OG cards (needs python3 + Pillow)
npm run preview:static  # snapshot 21 pages into a self-contained static preview
npm run db:seed      # seed Postgres from the fixtures
npm run verify       # typecheck + lint + unit + build
```

## STDIO verification

Run `npm run start:ovse:stdio` in an MCP client to connect to the verification service. Use the built-in signed and tampered fixtures to check both outcomes.

## Licence

Source provided as-is for the mcpserver.in build. Server metadata in `lib/data/servers.ts` is
illustrative fixture data — the claims and URLs describe the shape of a real listing, not audited
third-party repositories.
