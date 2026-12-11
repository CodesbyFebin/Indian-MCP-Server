import { expect, test } from "@playwright/test";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { HUB_DOCS } from "../../lib/docs-hub";

const toolName = "verify_synthetic_ovse";
const ovseUri = "mcpserver://docs/ovse.md";

test("MCP SDK discovers the OVSE tool and verifies actual fixtures over both transports", async ({ baseURL }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "Protocol checks are independent of viewport.");
  for (const transport of [
    new StreamableHTTPClientTransport(new URL("/api/ovse/mcp", baseURL)),
    new StdioClientTransport({ command: process.execPath, args: [resolve("services/ovse/stdio.mjs")] }),
  ]) {
    const client = new Client({ name: "release-check", version: "1.0.0" });
    try {
      await client.connect(transport);
      const { tools } = await client.listTools();
      expect(tools.map((tool) => tool.name)).toContain(toolName);
      for (const [sample, expected] of [["signed", true], ["altered", false]] as const) {
        const result = await client.callTool({ name: toolName, arguments: { sample } });
        expect(result.structuredContent).toMatchObject({ sample, signatureValid: expected });
      }
      await expect((async () => {
        const result = await client.callTool({ name: toolName, arguments: { sample: "signed", xml: "<unexpected />" } });
        if (result.isError) throw new Error("Rejected unexpected input");
      })()).rejects.toThrow();
      expect((await client.listResources()).resources.some((item) => item.uri === ovseUri)).toBe(true);
      expect((await client.readResource({ uri: ovseUri })).contents[0]).toMatchObject({ uri: ovseUri });
    } finally {
      await client.close();
    }
  }
});

test("browser verifies both outcomes, exports only the verdict and clears it on failure", async ({ page }) => {
  await page.goto("/ovse");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("OVSE signature verification demo");
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  let requests = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/ovse/mcp") requests++;
  });
  await page.getByRole("button", { name: "Verify over MCP" }).click();
  await expect(page.getByText("The synthetic signature is valid.")).toBeVisible();
  expect(requests).toBeGreaterThan(1);
  await page.getByLabel("Built-in sample").selectOption("altered");
  await page.getByRole("button", { name: "Verify over MCP" }).click();
  await expect(page.getByText("The signature does not match the altered synthetic sample.")).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download result" }).click(),
  ]);
  const file = await download.path();
  expect(JSON.parse(await readFile(file, "utf8"))).toEqual({ result: "signature_invalid" });
  await page.route("**/api/ovse/mcp", (route) => route.abort());
  await page.getByRole("button", { name: "Verify over MCP" }).click();
  await expect(page.getByText(/No verification result received/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Download result" })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Docs Hub filters the page index and discovery exposes raw documents", async ({ page, request, baseURL }, testInfo) => {
  await page.goto("/docs");
  await page.getByRole("searchbox", { name: "Search documentation" }).fill("synthetic sample");
  await expect(page.getByRole("heading", { level: 3, name: "OVSE signature verification demo" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search documentation" }).fill("nonexistent release phrase");
  await expect(page.getByText("0 documents found.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (testInfo.project.name === "mobile") return;
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/ovse</loc>");
  expect(await (await request.get("/robots.txt")).text()).toMatch(/^Allow: \/$/m);
  expect(await (await request.get("/llms-full.txt")).text()).toContain("Ed25519");
  const index = await (await request.get("/llms.txt")).text();
  for (const doc of HUB_DOCS.filter((item) => !["/submit", "/submit/thank-you", "/status/incident-drafts", "/api-docs/preview"].includes(item.path))) {
    const raw = `/llms.mdx/docs/${doc.slug}/content.md`;
    expect(index).toContain(raw);
    const response = await request.get(raw);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
  }
  expect((await request.post("/api/ovse/mcp", { headers: { Origin: "https://wrong.example" } })).status()).toBe(403);
  expect((await request.post("/api/ovse/mcp", { headers: { Origin: new URL(baseURL!).origin }, data: "a".repeat(8500) })).status()).toBe(413);
  expect((await request.get("/api/ovse/mcp")).status()).toBe(405);
  expect((await (await request.get("/code/search.json?q=verify")).json()).matches.length).toBeGreaterThan(0);
  expect((await request.get("/code/raw/services/ovse/stdio.mjs")).status()).toBe(200);
  expect((await request.get("/code/raw/lib/ovse/fixture.json")).status()).toBe(404);
  expect((await (await request.get("/catalog/reads.json")).json()).reads).toEqual(expect.arrayContaining([expect.objectContaining({ name: toolName })]));
  expect((await (await request.get("/catalog/intents.json")).json()).intents).toEqual([]);
});
