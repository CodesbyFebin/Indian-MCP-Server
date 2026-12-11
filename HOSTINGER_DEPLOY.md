# Deploy to Hostinger (Node.js Web App on Business/Cloud, or VPS)

Needs a Hostinger plan with **Node.js Web Apps** or a VPS. Plain PHP shared hosting cannot run Next.js.

## hPanel (Node.js Web App)
1. hPanel -> Websites -> Add website -> **Node.js Apps** -> upload `mcpserver-in-final-hostinger.zip`.
2. Framework **Next.js**, Node **22.x** or newer.
3. Build: `npm ci && npm run build` | Start: `npm start`.
4. In hPanel set `NEXT_PUBLIC_URL` to the canonical origin. Configure unique `SESSION_SECRET`, `REVALIDATE_SECRET` and `MCP_DEMO_TOKEN` values as environment variables. The archive does not include production credentials.
5. Deploy, attach `www.mcpserver.in`, enable SSL.
6. Check `/api/v1/health` returns `{"status":"ok"...}`.

Use `npm ci` for reproducible installs. If the build reaches a memory limit, build in a target-compatible environment or use a plan with more memory.

## VPS
```bash
unzip mcpserver-in-final-hostinger.zip -d mcpserver && cd mcpserver
npm ci && npm run build
PORT=3000 npm start   # or: pm2 start npm --name mcpserver -- start
```
Put Nginx or Caddy in front for TLS.

## Data
No database needed: with `DATABASE_URL` unset the app serves its embedded repository (1,151 servers). Postgres is optional (`npm run db:push && npm run db:seed`).

## After launch
Check `/stdio-workspace`, `/sitemap.xml`, `/llms.txt` and `/llms.mdx/docs/stdio-workspace/content.md` on the canonical origin. The workspace exports code that users launch locally. Submit the sitemap to Google Search Console and Bing Webmaster Tools.


## MCP release checks

- Open `/ovse` and verify the signed and altered built-in samples. The app makes real SDK calls to `/api/ovse/mcp` on the same HTTPS origin. The browser receipt contains only the signature result. No files or identity data are accepted.
- Start a local STDIO connection with `node services/ovse/stdio.mjs` from this package. The local client can also use an absolute path to that file. Run `npm ci` in the extracted directory first.
- The directory gateway remains at `/api/mcp` with its existing bearer access. The browser OVSE service uses a separate, read-only endpoint and a demonstration signing key.
- Confirm `/docs`, `/sitemap.xml`, `/robots.txt`, `/llms.txt` and the linked `content.md` paths respond on the canonical URL. Submit the sitemap after verifying ownership in Search Console.

Keep the existing shared demo console isolated from production records. Provider credentials, DNS, domain verification and database migrations are deployment responsibilities.

## Search verification and public launch

Set `NEXT_PUBLIC_URL=https://www.mcpserver.in` before building. Configure HTTPS and redirect HTTP and the noncanonical host to that origin at the provider. Set `GOOGLE_SITE_VERIFICATION` to the content value of the HTML tag for a Search Console URL-prefix property, or add Google's DNS record for a Domain property. Submit `/sitemap.xml` after ownership verification.

Verify representative pages with URL Inspection, including a Docs Hub page, a guide, and a verified server detail. Check coverage and field Core Web Vitals after the site has traffic. Internal preview pages and unverified server details send noindex directives.

The shared demo console is disabled in production by default. Use `ENABLE_DEMO_CONSOLE=true` only in an isolated demo deployment with its own `SESSION_SECRET`. Production MCP bearer fallbacks require explicitly configured secrets. This release contains no transaction signer or chain runtime.

## Backlink strategy

Publish the tested STDIO and Streamable HTTP setup in the project repository. Link directly to the canonical Docs Hub, protocol reference and OVSE walkthrough. Submit independently verifiable integrations to relevant registries and offer maintainers documentation PRs that reproduce a real connection. Track referrals and indexing in Search Console. Use outreach only where the reference is relevant to an existing reader need.
