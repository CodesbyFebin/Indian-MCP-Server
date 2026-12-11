/**
 * Builds a self-contained static preview of the key pages.
 *
 * Renders each page in Chromium (so streamed/PPR content is present in the DOM),
 * then snapshots the markup with the client JS stripped, the CSS inlined locally
 * and internal links rewritten to sibling .html files. The result opens from the
 * filesystem with no server.
 *
 *   node scripts/make-preview.cjs <out_dir>
 */
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PREVIEW_PORT ?? 3215);
const BASE = `http://127.0.0.1:${PORT}`;
const SECRET = crypto.randomBytes(32).toString("hex");
const OUT = process.argv[2] ?? "preview";

const PAGES = [
  ["index", "/", "Home"],
  ["servers", "/servers", "Directory"],
  ["server-detail", "/servers/upi-sandbox-mcp", "Server detail"],
  ["evidence", "/servers/upi-sandbox-mcp/evidence", "Evidence ledger"],
  ["category", "/servers/category/payments", "Category"],
  ["protocol", "/protocol", "Protocol"],
  ["guides", "/guides", "Guides"],
  ["guide-client", "/guides/clients/claude-desktop", "Guide"],
  ["methodology", "/methodology", "Methodology"],
  ["glossary", "/glossary", "Glossary"],
  ["faq", "/faq", "FAQ"],
  ["pricing", "/pricing", "Pricing"],
  ["report", "/report/india-mcp-2026", "Report"],
  ["dpdp", "/compliance/dpdp", "DPDP"],
  ["rbi", "/compliance/rbi-cyber", "RBI cyber"],
  ["dashboard", "/dashboard", "Console overview"],
  ["deploy", "/deploy", "Deploy"],
  ["credentials", "/credentials", "Credentials"],
  ["audit", "/audit", "Audit log"],
  ["playground", "/playground", "Playground"],
  ["governance", "/governance", "Governance"],
];

function sessionCookie() {
  const payload = Buffer.from(
    JSON.stringify({
      userId: "example_owner",
      tenantId: "11111111-1111-4111-8111-111111111111",
      name: "Example workspace",
      email: "owner@example.invalid",
      role: "owner",
      issuedAt: Date.now(),
    }),
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    env: {
      ...process.env,
      NODE_ENV: "production",
      NEXT_PUBLIC_URL: BASE,
      SESSION_SECRET: SECRET,
    },
    stdio: "ignore",
  });

  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(BASE + "/");
      if (res.ok) break;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.addCookies([
    { name: "mcps_session", value: sessionCookie(), domain: "127.0.0.1", path: "/" },
  ]);
  const page = await context.newPage();

  const pageMap = Object.fromEntries(PAGES.map(([name, p]) => [p, `${name}.html`]));
  const assets = new Map();

  async function localize(url) {
    const clean = url.split("?")[0];
    if (!clean.startsWith("/")) return null;
    const ok =
      clean.startsWith("/_next/static") ||
      clean.startsWith("/og/") ||
      /\.(png|svg|css|jpg|woff2)$/.test(clean);
    if (!ok) return null;
    if (assets.has(clean)) return assets.get(clean);
    try {
      const res = await fetch(BASE + clean);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      const target = path.join(OUT, clean.replace(/^\//, ""));
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, buf);
      const rel = clean.replace(/^\//, "");
      assets.set(clean, rel);
      return rel;
    } catch {
      return null;
    }
  }

  for (const [name, p, label] of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(300);
    let html = await page.evaluate(() => document.documentElement.outerHTML);

    // no hydration state in a snapshot
    html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    html = html.replace(/<script\b[^>]*\/>/g, "");
    html = html.replace(/<link[^>]+rel="preload"[^>]*>/g, "");

    for (const match of new Set([...html.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]))) {
      const local = await localize(match);
      if (local) html = html.split(`href="${match}"`).join(`href="${local}"`);
    }
    for (const match of new Set([...html.matchAll(/(?:src|href)="(\/og\/[^"]+|\/icon\.svg)"/g)].map((m) => m[1]))) {
      const local = await localize(match);
      if (local) html = html.split(`"${match}"`).join(`"${local}"`);
    }

    html = html.replace(/href="(\/[^"]*)"/g, (_all, href) => {
      const clean = href.split("?")[0].split("#")[0];
      const anchor = href.includes("#") ? `#${href.split("#")[1]}` : "";
      if (pageMap[clean]) return `href="${pageMap[clean]}${anchor}"`;
      return 'href="index.html"';
    });

    const banner = `
<div style="position:sticky;top:0;z-index:999;display:flex;gap:12px;align-items:center;padding:8px 16px;background:#14110c;color:#f5f1e8;font:12px/1.4 ui-sans-serif,system-ui,sans-serif;border-bottom:1px solid #2b2620;overflow-x:auto;white-space:nowrap">
  <strong style="color:#f0a742">STATIC PREVIEW</strong>
  <span style="color:#a29a89">snapshot of mcpserver.in &middot; ${label}</span>
  <span style="color:#3a332a">|</span>
  <a href="index.html" style="color:#f5f1e8;text-decoration:none">All pages</a>
</div>`;
    html = html.replace(/(<body[^>]*>)/, `$1${banner}`);

    fs.writeFileSync(path.join(OUT, `${name}.html`), html);
    console.log(`  ${name}.html  <- ${p}`);
  }

  const links = PAGES.map(
    ([name, p, label]) =>
      `<li><a href="${name}.html"><span class="n">${label}</span><span class="p">${p}</span></a></li>`,
  ).join("\n");

  fs.writeFileSync(
    path.join(OUT, "index.html"),
    `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>mcpserver.in — static preview</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; background:#0b0a08; color:#f5f1e8; font:15px/1.6 ui-sans-serif,system-ui,-apple-system,sans-serif; }
  .wrap { max-width:960px; margin:0 auto; padding:56px 24px 80px; }
  .badge { display:inline-block; font:11px/1 ui-monospace,monospace; letter-spacing:.16em; text-transform:uppercase;
    color:#f0a742; border:1px solid #3a332a; border-radius:999px; padding:6px 12px; }
  h1 { font-size:34px; letter-spacing:-.03em; margin:18px 0 8px; }
  p.lede { color:#a29a89; max-width:64ch; margin:0 0 28px; }
  ul { list-style:none; padding:0; display:grid; gap:8px; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); }
  li a { display:flex; flex-direction:column; gap:2px; padding:12px 14px; border-radius:12px; border:1px solid #2b2620;
    background:#14120e; text-decoration:none; color:#f5f1e8; }
  li a:hover { border-color:#b45309; }
  .n { font-weight:500; }
  .p { font:11px/1.4 ui-monospace,monospace; color:#6b6558; }
  footer { margin-top:36px; color:#6b6558; font:12px/1.6 ui-monospace,monospace; }
</style></head>
<body><div class="wrap">
  <span class="badge">static preview</span>
  <h1>mcpserver.in</h1>
  <p class="lede">A snapshot of ${PAGES.length} pages rendered from the production build, with CSS
  localised and client JavaScript removed. Interactive panels (the playground, the governance lab,
  the redaction demo) need the running app — this preview shows their layout and initial state.</p>
  <ul>${links}</ul>
  <footer>MCP spec 2026-07-28 &middot; asia-south1 &middot; append-only evidence ledger<br>
  Run the real thing: <code>npm install &amp;&amp; npm run dev</code></footer>
</div></body></html>`,
  );

  await browser.close();
  server.kill("SIGTERM");
  console.log(`\nwrote ${PAGES.length} pages + index.html to ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
