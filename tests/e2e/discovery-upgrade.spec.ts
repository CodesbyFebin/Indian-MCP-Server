import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { expect, test } from "@playwright/test";

const pages = ["/", "/seo", "/ovse", "/stdio-workspace", "/servers", "/global", "/guides", "/about", "/contact", "/privacy", "/terms",
  "/cookies", "/security", "/status", "/changelog", "/submit", "/editorial-policy", "/dpa", "/sla", "/cert-in-policy", "/open-source",
  "/partners", "/press", "/careers", "/api-docs", "/learn/mcp-server", "/urls", "/docs", "/docs/how-to", "/docs/tutorials", "/docs/crawlers-and-llms"];
const noindex = ["/submit", "/submit/thank-you", "/status/incident-drafts", "/api-docs/preview"];

test("public pages have one heading, canonical discovery metadata and working Markdown", async ({ request }, info) => {
  test.skip(info.project.name === "mobile", "Response metadata is independent of viewport.");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  expect(new Set(urls).size).toBe(urls.length);
  const robots = await (await request.get("/robots.txt")).text();
  for (const bot of ["Googlebot","Bingbot","GPTBot","OAI-SearchBot","ClaudeBot","PerplexityBot","Google-Extended"]) {
    expect(robots).toContain("User-Agent: " + bot);
  }
  for (const path of pages) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect((html.match(/<h1(?:\s|>)/g) ?? []).length, path).toBe(1);
    expect(html, path).toMatch(/<title>.+?<\/title>/);
    expect(html, path).toMatch(/name="description" content="[^"]+"/);
    expect(html, path).toMatch(/property="og:image"/);
    expect(html, path).toMatch(/property="og:image:alt" content="[^"]+"/);
    expect(html, path).toContain('type="application/ld+json"');
    const headings = [...html.matchAll(/<h([1-6])(?: | >|>)/g)].map((match) => Number(match[1]));
    expect(headings[0], path).toBe(1);
    for (let index = 1; index < headings.length; index++) {
      expect(headings[index] - headings[index - 1], path).toBeLessThanOrEqual(1);
    }
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    expect(canonical && new URL(canonical).pathname, path).toBe(path);
    if (!noindex.includes(path)) expect(urls, path).toContain(path);
    const raw = "/llms.mdx/docs/" + (path === "/" ? "home" : path.slice(1).replaceAll("/", "-")) + "/content.md";
    const markdown = await request.get(raw);
    expect(markdown.status(), raw).toBe(200);
    expect(markdown.headers()["content-type"]).toContain("text/markdown");
    expect(html, path).toContain(raw);
  }
  for (const path of noindex) {
    expect(urls).not.toContain(path);
    expect(await (await request.get(path)).text()).toMatch(/name="robots" content="noindex/);
  }
});

test("catalog contracts match live directory tools and remain read-only", async ({ request, baseURL }, info) => {
  test.skip(info.project.name === "mobile", "Protocol discovery is independent of viewport.");
  const reads = await (await request.get("/catalog/reads.json")).json();
  const client = new Client({ name: "catalog-release-test", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL("/api/mcp", baseURL), {
    requestInit: { headers: { Authorization: `Bearer ${process.env.E2E_READ_TOKEN}` } },
  }));
  try {
    const actual = (await client.listTools()).tools;
    expect(actual.map((item) => item.name).sort()).toEqual(
      reads.reads.filter((item: { endpoint: string }) => item.endpoint === "/api/mcp").map((item: { name: string }) => item.name).sort(),
    );
    const resource = await client.readResource({ uri: "mcpserver://catalog/reads.json" });
    const contents = resource.contents[0];
    expect("text" in contents ? JSON.parse(contents.text) : null).toEqual(reads);
    expect((await (await request.get("/catalog/intents.json")).json()).intents).toEqual([]);
  } finally {
    await client.close();
  }
});

test("directory and guide pagination stays small and usable on mobile", async ({ page, request }) => {
  for (const [path, label, value] of [
    ["/global", "Search global servers", "github"],
    ["/guides", "Search guides", "client"],
  ] as const) {
    const response = await request.get(path);
    expect((await response.body()).length).toBeLessThan(300_000);
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Pagination" })).toBeVisible();
    await page.getByRole("searchbox", { name: label }).fill(value);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(new RegExp("[?&]q=" + value));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("public demo sign-in is disabled unless enabled for that deployment", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Continue as Example workspace tenant" }).click();
  await expect(page.getByRole("status")).toContainText("shared demo console is disabled");
});

test("generated directory links open their canonical server profiles", async ({ page, request }) => {
  for (const directory of ["/servers", "/global"]) {
    await page.goto(directory);
    const listing = page.locator(`main a[href^="${directory}/"]:has(h3), main h2 a[href^="${directory}/"]`).first();
    await expect(listing).toBeVisible();
    const path = await listing.getAttribute("href");
    if (!path) throw new Error("Expected a directory detail path");
    await listing.click();
    await expect(page).toHaveURL(new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const slug = path.split("/").at(-1);
    const namespace = directory === "/global" ? "global" : "server";
    const raw = await request.get(`/llms.mdx/docs/${namespace}-${slug}/content.md`);
    expect(raw.status()).toBe(200);
  }
});
