import { STATIC_PAGES } from "@/lib/data/static-pages";
import { OVSE_DESCRIPTION, OVSE_DOC, OVSE_PATH, OVSE_TITLE } from "@/lib/ovse/page-content";

export const DOCS_OVERVIEW = [
  "Browse the public guides, trust pages and live MCP references by topic. Every entry has a raw Markdown version.",
  "Use [How-To Guides](/docs/how-to) for task-oriented steps, [Tutorials](/docs/tutorials) for end-to-end examples, and [Crawler Indexing](/docs/crawlers-and-llms) for sitemap, robots and LLM discovery.",
  "The [STDIO Workspace](/stdio-workspace) exports runnable local MCP projects. The [OVSE verification page](/ovse) uses the separate synthetic MCP service over Streamable HTTP.",
].join("\n\n");

const hubPages = [
  {"slug": "home", "path": "/", "title": "MCPServer.in", "summary": "Browse the MCP directory, guides and STDIO Workspace.", "body": "Open the [Docs Hub](/docs), [India directory](/servers), [global directory](/global), [STDIO Workspace](/stdio-workspace) or [OVSE verification](/ovse)."},
  {"slug": "seo", "path": "/seo", "title": "Search and AI discovery", "summary": "Canonical URLs, crawler policy, public metadata and machine-readable discovery.", "body": "Use the [sitemap](/sitemap.xml), [robots.txt](/robots.txt), [curated index](/llms.txt), and [full text corpus](/llms-full.txt). Submit the sitemap after verifying your domain in Search Console."},
  {"slug": "servers", "path": "/servers", "title": "India MCP directory", "summary": "Search India-region listings by category, transport and evidence status.", "body": "The [directory](/servers) offers filters and paginated results. For machine retrieval use the [directory API](/api/v1/servers) or the [servers catalog](/catalog/servers.json)."},
  {"slug": "global", "path": "/global", "title": "Global MCP Directory", "summary": "Browse records from the global catalog and filter by verification status.", "body": "Use the [global directory](/global) and [global API](/api/v1/global-servers). Registry records and generated examples can differ in provenance. Verify a repository and package before relying on a listing."},
  {"slug": "guides", "path": "/guides", "title": "MCP Server Guides", "summary": "Implementation guides covering clients, SDKs, hosting and security.", "body": "Browse [MCP guides](/guides) by topic and region. Each guide includes its own raw Markdown."},
  {"slug": "pricing", "path": "/pricing", "title": "Pricing", "summary": "Published pricing information for MCPServer.in.", "body": "Review the [pricing page](/pricing) for the current plan display and the [contact page](/contact) for questions."},
  {"slug": "report-india-mcp-2026", "path": "/report/india-mcp-2026", "title": "India MCP Report 2026", "summary": "Research context and methodology for the India MCP directory.", "body": "Read the [India report](/report/india-mcp-2026) alongside the [methodology](/methodology) and the [India directory](/servers)."},
  {"slug": "submit-thank-you", "path": "/submit/thank-you", "title": "Submission status", "summary": "How to submit a listing for review.", "body": "Use the instructions on [Submit an MCP server](/submit) to provide repository and package evidence."},
  {"slug": "status-incident-drafts", "path": "/status/incident-drafts", "title": "Incident draft workspace", "summary": "Public availability resources.", "body": "See the [public status page](/status)."},
  {"slug": "api-docs-preview", "path": "/api-docs/preview", "title": "API documentation preview", "summary": "Canonical published API references.", "body": "Use the [API documentation](/api-docs) for the published references."},

  {
    slug: "docs",
    path: "/docs",
    title: "Docs Hub",
    summary: "Searchable implementation guides, live API references, public policy and crawler discovery.",
    body: DOCS_OVERVIEW,
  },
  {
    slug: "docs-how-to",
    path: "/docs/how-to",
    title: "MCP How-To Guides",
    summary: "Configure clients, review registry evidence and expose Markdown for discovery.",
    body: [
      "## Connect an MCP client",
      "Start with the [client setup guide](/guides/clients/claude-desktop). Use the [STDIO Workspace](/stdio-workspace) for local launch configurations and [OVSE](/ovse) for the synthetic HTTP verification tool.",
      "## Publish a retrievable catalog",
      "Review the [evidence methodology](/methodology). Link source records from canonical detail pages and expose stable schemas through the catalog.",
      "## Check crawler access",
      "Review the [crawler guide](/docs/crawlers-and-llms) and confirm that sitemap URLs and raw Markdown return successful responses on the public domain.",
    ].join("\n\n"),
  },
  {
    slug: "docs-tutorials",
    path: "/docs/tutorials",
    title: "MCP Tutorials",
    summary: "Build a server, connect a client and test a synthetic verification workflow.",
    body: [
      "## Build a local STDIO server",
      "Configure a tool in the [STDIO Workspace](/stdio-workspace), run its preview and export a Node.js project.",
      "## Verify the synthetic service",
      "Open [OVSE](/ovse), verify the original signed sample, then choose the altered sample and verify again. The results should differ. The [Markdown reference](/llms.mdx/docs/ovse/content.md) covers both transports.",
      "## Browse existing integrations",
      "See the [build guides](/guides/build) and [global directory](/global) for integration examples.",
    ].join("\n\n"),
  },
  {
    slug: "docs-crawlers-and-llms",
    path: "/docs/crawlers-and-llms",
    title: "Search and LLM Crawler Indexing",
    summary: "Canonical URLs, crawler policy, curated Markdown and the full text corpus.",
    body: [
      "Use [robots.txt](/robots.txt) for crawler access and the [sitemap](/sitemap.xml) for public canonical URLs.",
      "Use the [curated index](/llms.txt) to find raw Markdown or search the [full corpus](/llms-full.txt) locally.",
      "Use the [reads catalog](/catalog/reads.json) for MCP tool schemas and the [error catalog](/catalog/errors.json) for remediation.",
      "The [Bittensor agent documentation](https://preview.bittensor.com/docs/agents) covers the upstream CLI command `btcli tools`, Python expression `bt.intents.list_tools()`, and Rust chain source. The MCPServer.in [source index](/code/index.json) contains this application’s JavaScript and TypeScript.",
    ].join("\n\n"),
  },
  { slug: "learn-mcp-server", path: "/learn/mcp-server", title: "What is an MCP server?", summary: "Core protocol concepts and transport choices.", body: "An MCP server exposes tools, resources or prompts to clients. Use [STDIO Workspace](/stdio-workspace) to author a local subprocess, or [OVSE](/ovse) to try a real Streamable HTTP connection." },
  { slug: "urls", path: "/urls", title: "Public route index", summary: "Find canonical documentation and discovery files.", body: "See the canonical [sitemap](/sitemap.xml), searchable [Docs Hub](/docs), and curated [LLM index](/llms.txt)." },
  { slug: "code", path: "/code", title: "MCP Source Search", summary: "Search the included JavaScript and TypeScript verification service.", body: "Browse the [source index](/code/index.json), query [/code/search.json](/code/search.json?q=verify), or open a raw file from the [code page](/code)." },
  { slug: "ovse", path: OVSE_PATH, title: OVSE_TITLE, summary: OVSE_DESCRIPTION, body: OVSE_DOC },
];

export const HUB_DOCS = [
  ...hubPages,
  ...STATIC_PAGES.map((page) => ({
    slug: page.slug,
    path: "/" + page.slug,
    title: page.title,
    summary: page.description,
    body: page.sections.flatMap((section) => ["## " + section.heading, ...section.body]).join("\n\n"),
  })),
];

export const DOCS_DISCOVERY = [
  { name: "Reads catalog", href: "/catalog/reads.json", description: "Input schemas for live directory and synthetic OVSE tools." },
  { name: "Intents catalog", href: "/catalog/intents.json", description: "Transaction intents for the OVSE service. It exposes no transaction tools." },
  { name: "Errors catalog", href: "/catalog/errors.json", description: "Gateway and OVSE error codes with remediation." },
  { name: "Source index", href: "/code/index.json", description: "Included JavaScript and TypeScript sources for verification and both MCP transports." },
  { name: "Tools catalog", href: "/catalog/tools.json", description: "Registered directory tool descriptions and arguments." },
  { name: "llms.txt", href: "/llms.txt", description: "Curated raw Markdown references." },
  { name: "llms-full.txt", href: "/llms-full.txt", description: "Full corpus for local text search." },
  { name: "Sitemap", href: "/sitemap.xml", description: "Public canonical URLs." },
  { name: "Robots", href: "/robots.txt", description: "Crawler access rules." },
];
