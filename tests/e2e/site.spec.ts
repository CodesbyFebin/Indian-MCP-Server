import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

const DEMO_TOKEN = process.env.E2E_READ_TOKEN!;
const E2E_SECRET = process.env.E2E_SESSION_KEY!;

/**
 * A signed demo session, so console tests exercise the console rather than the
 * sign-in stub. The payload must match lib/auth/session.ts exactly.
 */
function sessionCookie(): string {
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
  const sig = createHmac("sha256", E2E_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

test.describe("public directory", () => {
  test("home renders the hero, stats and featured servers", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("FORGE YOUR AI STACK");
    await expect(page.getByRole("link", { name: /Explore [\d,]+ India servers/ })).toBeVisible();
    await expect(page.getByText("evidence rows", { exact: false }).first()).toBeVisible();
  });

  test("directory filters by category", async ({ page }) => {
    await page.goto("/servers");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("evidence attached");
    await page.getByRole("link", { name: /Payments & UPI/ }).first().click();
    await expect(page).toHaveURL(/category=payments/);
    await expect(page.getByText("UPI Sandbox (NPCI simulator)")).toBeVisible();
  });

  test("search narrows the directory", async ({ page }) => {
    await page.goto("/servers");
    await page.getByPlaceholder(/Search \d+ servers/).fill("mandi");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/q=mandi/);
    await expect(page.getByRole("link", { name: "Agmarknet Mandi Prices — 3 tools", exact: true }).first()).toBeVisible();
  });

  test("server detail shows the manifest and connect snippet", async ({ page }) => {
    await page.goto("/servers/upi-sandbox-mcp");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("UPI Sandbox");
    await expect(page.getByText("create_collect_request", { exact: true })).toBeVisible();
    await expect(page.getByText(/streamable-http/).first()).toBeVisible();
  });

  test("evidence ledger lists append-only rows with hashes", async ({ page }) => {
    await page.goto("/servers/upi-sandbox-mcp/evidence");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Evidence ledger");
    await expect(page.getByText(/append-only/).first()).toBeVisible();
    await expect(page.getByText("ledger-bot@mcpserver.in").first()).toBeVisible();
  });

  test("guides and glossary render", async ({ page }) => {
    await page.goto("/guides");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("MCP Server Guides");
    await page.goto("/glossary");
    await expect(page.getByText("Model Context Protocol").first()).toBeVisible();
  });

  test("404 page is branded", async ({ page }) => {
    const response = await page.goto("/this-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("not in the ledger")).toBeVisible();
  });
});

test.describe("API", () => {
  test("rejects an unauthenticated MCP call with an RFC 9728 challenge", async ({ request }) => {
    const response = await request.post("/api/mcp", {
      data: { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
    });
    expect(response.status()).toBe(401);
    expect(response.headers()["www-authenticate"]).toContain("resource_metadata");
  });

  test("serves tools/list with a bearer token", async ({ request }) => {
    const response = await request.post("/api/mcp", {
      headers: { Authorization: `Bearer ${DEMO_TOKEN}`, Accept: "application/json, text/event-stream" },
      data: { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
    });
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain("search_mcp_servers");
    expect(body).toContain("get_server_evidence");
  });

  test("answers 405 on GET because the endpoint is stateless", async ({ request }) => {
    const response = await request.get("/api/mcp");
    expect(response.status()).toBe(405);
  });

  test("refuses a foreign region with 451", async ({ request }) => {
    const response = await request.get("/api/v1/servers", { headers: { "X-Region": "us-east-1" } });
    expect(response.status()).toBe(451);
    const body = await response.json();
    expect(body.error).toBe("unavailable_for_legal_reasons");
  });

  test("publishes RFC 9728 metadata", async ({ request }) => {
    const response = await request.get("/.well-known/oauth-protected-resource");
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.resource).toContain("/api/mcp");
    expect(body.scopes_supported).toContain("mcp:read");
  });

  test("sitemap and robots are served", async ({ request }) => {
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap:");
  });
});

test.describe("console", () => {
  test("asks for sign-in without a session", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Console access/ })).toBeVisible();
  });

  test("governance tabs switch panels", async ({ page, context }) => {
    await context.addCookies([
      { name: "mcps_session", value: sessionCookie(), url: "http://127.0.0.1:3210", httpOnly: true },
    ]);
    await page.goto("/governance");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Seven controls");
    await page.getByRole("tab", { name: /Breach console/ }).click();
    await expect(page.getByText("Data Protection Board").first()).toBeVisible();
    await page.getByRole("tab", { name: /Time machine/ }).click();
    await expect(page.getByText("Snapshots")).toBeVisible();
  });

  test("redaction demo masks an Aadhaar number live", async ({ page }) => {
    await page.goto("/compliance/dpdp");
    const output = page.locator("pre").first();
    await expect(output).toContainText("XXXX XXXX 0111");
  });
});
