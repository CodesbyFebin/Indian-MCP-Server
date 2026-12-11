import type { FaqEntry, GlossaryTerm } from "@/lib/types";

export const glossary: GlossaryTerm[] = [
  {
    term: "MCP",
    expansion: "Model Context Protocol",
    definition:
      "An open protocol that lets an AI application call external tools and read resources through a uniform JSON-RPC interface. A client (the app) connects to a server (the tool provider).",
    category: "protocol",
  },
  {
    term: "MCP server",
    definition:
      "A process or HTTP endpoint that exposes tools, resources and prompts to an MCP client. On this directory a server is a published, versioned unit with a manifest.",
    category: "protocol",
  },
  {
    term: "Transport",
    definition:
      "How bytes move between client and server. This directory supports streamable HTTP (remote) and stdio (local child process). The legacy HTTP+SSE transport is not supported.",
    category: "protocol",
  },
  {
    term: "Stateless",
    definition:
      "No session is created and no conversation state is kept server-side. Every request carries its own authentication and is complete on its own. The 2026-07-28 profile is stateless.",
    category: "protocol",
  },
  {
    term: "tools/list",
    definition:
      "The JSON-RPC method that returns the server's tool manifest: names, descriptions, input schemas and annotations. A client calls it once per session to discover capabilities.",
    category: "protocol",
  },
  {
    term: "tools/call",
    definition:
      "The JSON-RPC method that invokes a named tool with arguments. The response carries content blocks and, on failure, isError with a machine-readable code.",
    category: "protocol",
  },
  {
    term: "Tool annotations",
    definition:
      "Hints attached to a tool: readOnlyHint, destructiveHint, idempotentHint, openWorldHint. A caller should treat a missing annotation as unknown, never as safe.",
    category: "protocol",
  },
  {
    term: "Scope",
    definition:
      "A named permission a bearer token carries, such as mcp:read or compliance:read. Scopes are checked per tool, so one server can mix a read path and a gated path.",
    category: "protocol",
  },
  {
    term: "RFC 9728",
    expansion: "OAuth 2.0 Protected Resource Metadata",
    definition:
      "The document a resource serves to tell a client which authorization server issues its tokens and what scopes it accepts. It is how a 401 challenge becomes actionable.",
    category: "protocol",
  },
  {
    term: "CIMD",
    expansion: "Client ID Metadata Document",
    definition:
      "A client identity that is an HTTPS URL serving the client's own metadata. It replaces Dynamic Client Registration in the 2026-07-28 profile, removing an open registration endpoint.",
    category: "protocol",
  },
  {
    term: "server.json",
    definition:
      "The canonical registry metadata for a server: name, version, repository, packages, remotes and a _meta block where publishers attach custom fields.",
    category: "protocol",
  },
  {
    term: "PPR",
    expansion: "Partial Prerendering",
    definition:
      "A rendering mode that serves a static shell immediately and streams the dynamic parts into it. Used here for pages whose shell is static but whose counts are live.",
    category: "protocol",
  },
  {
    term: "DPDP Act",
    expansion: "Digital Personal Data Protection Act, 2023",
    definition:
      "India's data protection law. It governs lawful purpose, consent, retention, breach notification and the rights of a Data Principal. Rules under it were notified in 2025.",
    category: "india",
  },
  {
    term: "Data Principal",
    definition: "The individual to whom personal data relates. Under DPDP the Data Principal has rights of access, correction and grievance redressal.",
    category: "india",
  },
  {
    term: "Data Fiduciary",
    definition:
      "The entity that decides the purpose and means of processing personal data. Most teams hosting an MCP server that touches customer data are a Data Fiduciary.",
    category: "india",
  },
  {
    term: "Data Protection Board",
    definition:
      "The adjudicating body under the DPDP Act. A personal data breach that is likely to cause harm must be notified to the Board, and to affected Data Principals.",
    category: "india",
  },
  {
    term: "CERT-In",
    expansion: "Indian Computer Emergency Response Team",
    definition:
      "The national incident response body. Its 2022 directions require reporting of specified cyber incidents within six hours of detection.",
    category: "india",
  },
  {
    term: "Aadhaar",
    definition:
      "The 12-digit identity number issued by UIDAI. The last digit is a Verhoeff check digit, which is what lets a redaction rule distinguish a real Aadhaar number from a random 12-digit id.",
    category: "india",
  },
  {
    term: "ABDM",
    expansion: "Ayushman Bharat Digital Mission",
    definition:
      "India's health-data interoperability programme. ABHA is the health account; record reads require a consent artefact with a purpose code and an expiry.",
    category: "india",
  },
  {
    term: "UPI",
    expansion: "Unified Payments Interface",
    definition:
      "NPCI's real-time payment rail. An agent should only ever call it through a sandbox until a human approval gate exists on the write path.",
    category: "india",
  },
  {
    term: "DLT",
    expansion: "Distributed Ledger Technology (TRAI SMS rules)",
    definition:
      "The registration system for SMS headers and templates in India. A transactional SMS that is not DLT-approved is dropped by the operator.",
    category: "india",
  },
  {
    term: "Agmarknet",
    definition:
      "The government mandi price feed published by the Directorate of Marketing and Inspection. Daily modal, minimum and maximum prices by mandi and commodity.",
    category: "india",
  },
  {
    term: "Evidence ledger",
    definition:
      "An append-only table of falsifiable claims, each with a source URL and a proof hash. Corrections add rows; nothing is edited or deleted.",
    category: "security",
  },
  {
    term: "Proof hash",
    definition:
      "A sha256 over the canonicalised claim, source URL and verifier. If the source changes, the hash no longer matches and a new evidence row is required.",
    category: "security",
  },
  {
    term: "Redaction",
    definition:
      "Masking personal data before it reaches a model or a log. Here it runs at the edge, with checksum validation to avoid false positives.",
    category: "security",
  },
  {
    term: "Verhoeff algorithm",
    definition:
      "The checksum UIDAI uses for the Aadhaar check digit. Validating it prevents a random 12-digit number from being treated as an Aadhaar number.",
    category: "security",
  },
  {
    term: "Luhn check",
    definition:
      "The checksum used by payment card numbers. Used here to confirm a 16-digit string is a card before masking it.",
    category: "security",
  },
  {
    term: "Residency boundary",
    definition:
      "The set of regions where personal data may be processed. This deployment permits asia-south1 and asia-south2 and answers 451 outside them.",
    category: "security",
  },
  {
    term: "Idempotency key",
    definition:
      "A client-supplied key that makes a retried write return the original result instead of performing the write twice. Mandatory on every destructive tool here.",
    category: "operations",
  },
  {
    term: "Circuit breaker",
    definition:
      "A guard that stops calling a failing dependency for a window, serving a cached or partial result instead. Reversible, so it can be applied automatically.",
    category: "operations",
  },
  {
    term: "p95 latency",
    definition:
      "The latency under which 95% of calls fall. A better operational signal than the mean, which hides the tail users notice.",
    category: "operations",
  },
  {
    term: "ISR",
    expansion: "Incremental Static Regeneration",
    definition:
      "Serving a statically generated page and revalidating it in the background after a window. The directory uses a one-hour window tagged servers.",
    category: "operations",
  },
];

export const faq: FaqEntry[] = [
  {
    question: "What is mcpserver.in?",
    answer:
      "A directory of Model Context Protocol servers that serve Indian teams, plus the infrastructure around it: an append-only evidence ledger for every capability claim, a DPDP-aligned redaction layer, and a control plane for hosting your own server in asia-south1.",
    group: "directory",
  },
  {
    question: "How does a server get listed?",
    answer:
      "A maintainer submits the repository, the published package and the canonical server.json. A reviewer reads the manifest, checks the package publication and runs at least one repo-level check. Only then does the listing appear, and it appears with those evidence rows attached.",
    group: "directory",
  },
  {
    question: "What does “verified” actually mean?",
    answer:
      "That the listing has a complete evidence set: a tool manifest that matches the published package, a registry or package listing confirming the version, and at least one repo-level check. It is a statement about checkable facts, not a security audit or an endorsement.",
    group: "directory",
  },
  {
    question: "Can a listing be removed?",
    answer:
      "A listing is deprecated, never deleted. Old links keep resolving so an agent holding a cached reference does not 404 into a hallucinated replacement. The status change is itself an evidence row.",
    group: "directory",
  },
  {
    question: "Do I need an account to read the directory?",
    answer:
      "No. Every server page, evidence ledger and the REST API are public. An account is needed to mint a token for the MCP endpoint beyond the public read tier, or to deploy your own server.",
    group: "directory",
  },
  {
    question: "Which MCP spec version is supported?",
    answer:
      "2026-07-28, served statelessly: no sessions, no server-side conversation state, per-request authentication. Clients from the 2025 era are served through a transparent stateless Streamable HTTP fallback from the same handler.",
    group: "protocol",
  },
  {
    question: "Why does GET return 405 on /api/mcp?",
    answer:
      "Because the endpoint is stateless and does not open an SSE stream. A GET cannot do anything useful, so answering 405 with Allow: POST is a clearer signal than an empty 200 that a client waits on forever.",
    group: "protocol",
  },
  {
    question: "Is Dynamic Client Registration supported?",
    answer:
      "No. The 2026-07-28 profile deprecates DCR in favour of Client ID Metadata Documents, where a client identifies itself with an HTTPS URL that serves its metadata. The authorization server metadata advertises client_id_metadata_document_supported: true.",
    group: "protocol",
  },
  {
    question: "What happens if my token lacks a scope?",
    answer:
      "You get 403 with a challenge naming the scope the tool requires. The tool does not run, and a denied row is written to the audit log so the attempt is visible.",
    group: "protocol",
  },
  {
    question: "How is personal data handled?",
    answer:
      "Aadhaar, PAN, UPI VPA, card, phone, email and account-number patterns are masked at the edge, before a tool result reaches a model and before anything is written to the audit table. Aadhaar and card matches are checksum-validated first so a random id is not mangled.",
    group: "india",
  },
  {
    question: "Where is data processed?",
    answer:
      "In asia-south1 (Mumbai) and asia-south2 (Delhi). Execution is pinned, and a request that would resolve outside the boundary is answered with HTTP 451 and a reason rather than served from a foreign replica.",
    group: "india",
  },
  {
    question: "How fast must a breach be reported?",
    answer:
      "CERT-In requires a cyber incident report within six hours of detection. Under DPDP, a breach likely to cause harm must be notified to the Data Protection Board and to affected Data Principals. The breach pipeline tracks both clocks separately because they run in parallel.",
    group: "india",
  },
  {
    question: "Can I host my own server here?",
    answer:
      "Yes. The console deploys a container to asia-south1 with a token gate, an audit log and the redaction layer in front of it. The Free plan covers one server with community support; Team adds private evidence and the change-approval gate.",
    group: "hosting",
  },
  {
    question: "What does hosting cost?",
    answer:
      "Pricing is per server, not per call: Free for one hobby server, Team at ₹2,499 a month for five servers with private evidence, and Enterprise with a committed contract for residency attestations and a named DPO contact. See the pricing page for the full comparison.",
    group: "hosting",
  },
  {
    question: "Can I self-host the whole directory?",
    answer:
      "Yes. The application is a standard Next.js 16 app with a Postgres schema and a local seeded fallback, so it runs with no database for evaluation and against Postgres in production. Deploy it to any Indian region you control.",
    group: "hosting",
  },
  {
    question: "What happens when a tool changes?",
    answer:
      "The manifest diff is computed on publish. Removing a tool, dropping an input field, escalating a scope or flipping the destructive flag is classified as breaking and needs an approval before the new version serves traffic.",
    group: "hosting",
  },
];
