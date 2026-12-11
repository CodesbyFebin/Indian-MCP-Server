export interface LandingChapter {
  id: string;
  eyebrow: string;
  title: string;
  aeo: string;
  paragraphs: string[];
  bullets: string[];
}

export const LANDING_CHAPTERS: LandingChapter[] = [
  {
    "id": "mcp-architecture-india",
    "eyebrow": "01 \u00b7 Protocol Fundamentals",
    "title": "What Is the Model Context Protocol (MCP 2026-07-28) and Why India Needs Regional Infrastructure",
    "aeo": "The Model Context Protocol (MCP 2026-07-28) is an open JSON-RPC 2.0 standard connecting AI hosts and clients to external tools, resources, and prompts over local stdio or remote Streamable HTTP. Pinning MCP servers to asia-south1 (Mumbai) cuts round-trip latency for Indian enterprises below 35 ms while enforcing DPDP Act 2023 data residency.",
    "paragraphs": [
      "Modern large language models and autonomous coding agents require deterministic, schema-validated interfaces to interact with production databases, payment rails, developer repositories, and enterprise APIs. Before the Model Context Protocol, every AI application maintained bespoke function-calling adapters for each SaaS tool, resulting in brittle authentication wrappers, duplicated rate-limiting logic, and inconsistent error handling. MCP standardizes this boundary into three actors: the Host (the user-facing AI application such as Claude Desktop, Cursor, VS Code, or a custom agent runtime), the Client (the protocol session manager embedded inside the host), and the Server (an independent process or remote HTTP service exposing capabilities).",
      "Under the MCP 2026-07-28 specification, every server declares its capability surface during the initialize handshake. Capabilities fall into three primary primitives: Tools (executable functions with JSON Schema input validation and structured CallToolResult outputs), Resources (URI-addressable read-only context such as database schemas, log files, or configuration snapshots), and Prompts (reusable, parameterized workflow templates surfaced to end users). Optional protocol extensions add Sampling (allowing servers to request model completions via the host) and Elicitation (enabling servers to request structured user confirmation before mutating state).",
      "For organizations operating in India, hosting MCP servers across distant US or European cloud regions introduces three avoidable failure modes: 180 ms to 280 ms cross-ocean TLS and JSON-RPC round-trip overhead per tool invocation, cross-border personal data transfers that trigger compliance friction under the Digital Personal Data Protection (DPDP) Act 2023, and IP-reputation blocks from domestic Digital Public Infrastructure (DPI) sandboxes. Deploying stateless Streamable HTTP MCP endpoints inside asia-south1 (Mumbai) and ap-south-2 (Hyderabad) resolves all three constraints simultaneously.",
      "Consider a multi-step agentic workflow that reconciles a GSTN e-Invoice against a NIC e-Way Bill, verifies a merchant UPI VPA settlement, and logs an audit entry in PostgreSQL. If the agent performs twelve sequential MCP tool calls, a 220 ms network round-trip per call adds 2.64 seconds of pure transport wait before counting upstream API execution. Inside asia-south1, a 22 ms intra-region round-trip reduces that transport overhead to 264 milliseconds\u2014a tenfold improvement in interactive responsiveness and streaming token cadence.",
      "Beyond raw latency, Indian engineering teams must account for enterprise network topologies, corporate egress proxies, and statutory auditability. An MCP server deployed inside asia-south1 behind mutual TLS or scoped OAuth 2.1 PKCE tokens provides a single, inspectable control plane where security architects can enforce parameter-level authorization, redact Aadhaar and PAN numbers before model inference, and persist immutable SHA-256 evidence logs inside Indian jurisdiction.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "JSON-RPC 2.0 framing guarantees strict request-response correlation IDs, batching support, and typed error codes (-32600 Invalid Request, -32602 Invalid Params, -32001 Unauthorized).",
      "Capability negotiation during initialize/initialized prevents clients from invoking unsupported primitives or mismatched protocol versions.",
      "ToolAnnotations (readOnlyHint, destructiveHint, idempotentHint, openWorldHint) let hosts apply granular approval policies without hardcoding tool names.",
      "Resource subscriptions allow clients to watch live state changes (such as build logs, deployment status, or settlement webhooks) without polling loops.",
      "Regional asia-south1 pinning keeps tool payloads, bearer token introspection, and PostgreSQL audit logs inside Indian jurisdiction."
    ]
  },
  {
    "id": "transport-and-oauth",
    "eyebrow": "02 \u00b7 Transport & Authorization",
    "title": "Streamable HTTP vs. stdio vs. Legacy SSE: Transport Architecture and RFC 9728 OAuth 2.1 PKCE",
    "aeo": "MCP 2026-07-28 standardizes two transports: local stdio for single-machine subprocesses and remote Streamable HTTP for multi-tenant cloud endpoints. Remote servers advertise authorization servers via RFC 9728 Protected Resource Metadata in a 401 WWW-Authenticate header and enforce OAuth 2.1 with PKCE.",
    "paragraphs": [
      "Choosing the right MCP transport determines your security boundary, horizontal scalability, and client compatibility. Local stdio servers are spawned as child processes by the host IDE or desktop application, exchanging newline-delimited JSON-RPC messages over standard input and standard output. Because no TCP port is opened, stdio requires zero TLS termination or OAuth configuration\u2014making it ideal for local filesystem access, git inspection, and developer CLI bridges. However, stdio processes inherit the host user's full OS permissions and cannot be shared across teams or serverless runtimes.",
      "Remote Streamable HTTP replaces the deprecated 2024 HTTP+SSE dual-endpoint pattern with a single canonical /api/mcp HTTP endpoint. Clients send JSON-RPC requests via HTTP POST and receive either an immediate application/json response for fast deterministic lookups or a text/event-stream (SSE) response when the server streams progress notifications or long-running tool results. Optional Mcp-Session-Id headers support stateful workflows, while stateless mode allows Next.js 16 serverless functions and Cloudflare Workers to scale horizontally with zero sticky-session routing.",
      "Authentication on remote MCP servers follows RFC 9728 (OAuth 2.0 Protected Resource Metadata) and OAuth 2.1 with Proof Key for Code Exchange (PKCE). When an unauthenticated client calls POST /api/mcp, the server returns HTTP 401 Unauthorized alongside a WWW-Authenticate: Bearer resource_metadata=\"https://www.mcpserver.in/.well-known/oauth-protected-resource\" header. Compliant clients fetch that metadata document, discover the authorization server's token and registration endpoints, complete an interactive PKCE flow, and attach a short-lived scoped Bearer token (such as mcp:read or mcp:tools:execute) to subsequent requests.",
      "In multi-tenant Indian fintech and SaaS deployments, coarse-grained API keys are insufficient because a single leaked key exposes every downstream tool. Scoped OAuth 2.1 tokens bind each session to a specific tenant, user principal, and allowlisted tool subset. Every incoming request is verified cryptographically at the edge before tool execution begins, ensuring tampered scope claims fail with HTTP 403 Forbidden and generate an immutable audit record.",
      "When migrating legacy 2024 SSE servers to MCP 2026-07-28 Streamable HTTP, engineers should preserve backwards compatibility for older clients only on read-only endpoints while defaulting all new integrations to POST /api/mcp with explicit Accept: application/json, text/event-stream negotiation. Always enforce strict Origin header validation on browser-accessible endpoints to prevent DNS rebinding and cross-site request forgery attacks against local or intranet MCP servers.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Never write debug logs to stdout in a stdio MCP server; all diagnostics must go to stderr so JSON-RPC framing stays uncorrupted.",
      "Always set explicit request timeouts and AbortSignal propagation on Streamable HTTP handlers to prevent hung upstream DPI connections.",
      "Expose /.well-known/oauth-protected-resource with CORS headers so browser-based and desktop MCP clients can auto-discover auth endpoints.",
      "Rotate signing keys on a predictable schedule and support JWKS caching with short TTLs for zero-downtime key rollover."
    ]
  },
  {
    "id": "india-dpi-playbook",
    "eyebrow": "03 \u00b7 India DPI & Sectoral Ecosystem",
    "title": "India Digital Public Infrastructure (DPI) and Sectoral MCP Server Engineering Playbook",
    "aeo": "India's Digital Public Infrastructure\u2014spanning UPI, ONDC, ABDM ABHA, DigiLocker, GSTN, MCA V3, e-Way Bill, and Bhashini\u2014requires specialized MCP tool wrappers that enforce idempotency keys, sandbox-first routing, Verhoeff identity validation, and bilingual Indic support.",
    "paragraphs": [
      "India operates the world's largest open Digital Public Infrastructure stack, serving over a billion citizens and tens of millions of MSMEs. Connecting AI agents to these rails unlocks massive productivity gains in automated reconciliation, merchant onboarding, clinical summarization, logistics routing, and multilingual voice commerce\u2014but only when MCP servers respect the strict protocol and regulatory invariants of each rail.",
      "In Payments and NPCI rails (UPI Collect, UPI Autopay, IMPS, and e-NACH), MCP tools must never allow an LLM to hallucinate duplicate payment execution. Production payment MCP servers enforce mandatory client-supplied idempotency keys, amount ceiling policies, VPA format validation, and explicit read-versus-write tool separation. Read tools such as verify_vpa, check_mandate_status, and fetch_settlement_report carry readOnlyHint: true, whereas collect or payout initiation tools require human-in-the-loop elicitation or sandbox-only credentials.",
      "Across Open Network for Digital Commerce (ONDC) retail and mobility networks, agents interact with asynchronous Beckn protocol callbacks (search/on_search, select/on_select, init/on_init, confirm/on_confirm). Because Beckn responses arrive asynchronously via webhook callbacks, an ONDC MCP server bridges the synchronous tool call and the asynchronous callback store using correlation transaction_id keys and Streamable HTTP progress events, returning clean normalized catalog JSON to the calling model.",
      "In Healthcare (Ayushman Bharat Digital Mission \u2014 ABDM), MCP servers handling ABHA addresses and FHIR R4 clinical bundles must enforce explicit patient consent artifact verification before fetching diagnostic reports or discharge summaries. Similarly, DigiLocker document verification servers exchange short-lived OAuth consent tokens for cryptographically signed XML/PDF issuer credentials without persisting raw citizen documents on intermediate proxy disks.",
      "For Tax, Corporate Compliance, and Logistics\u2014covering GSTN GSTR-1/2B/3B reconciliation, NIC e-Way Bill generation, MCA V3 company master lookups, and SEBI/NSE corporate filings\u2014structured deterministic outputs are paramount. Returning raw 40-page government XML payloads bloats model context windows and degrades reasoning accuracy; well-engineered Indian MCP servers parse, validate, and summarize schema fields into compact JSON objects with citation hashes.",
      "Finally, Bhashini (National Language Translation Mission) MCP servers expose 22 scheduled Indian languages for Automatic Speech Recognition (ASR), Neural Machine Translation (NMT), and Text-to-Speech (TTS). Pairing Bhashini voice pipelines with WhatsApp Business, ONDC, or agricultural mandi price servers enables voice-first AI assistants across Tier-2 and Tier-3 Indian markets.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Payments & Banking: UPI Collect/Autopay, NPCI e-NACH, Account Aggregator (AA) FIP/FIU consent flows, and Razorpay/Cashfree/PayU reconciliation.",
      "Commerce & Logistics: ONDC Beckn seller/buyer nodes, NIC e-Way Bill, Delhivery/BlueDart/Shiprocket AWB tracking, and India Post pincode serviceability.",
      "GovTech & Tax: GSTN e-Invoice IRN validation, DigiLocker issuer pulls, MCA V3 CIN/DIN lookups, and Vahan/Sarathi verification.",
      "Healthcare & Agri: ABDM M1/M2/M3 sandbox FHIR connectors, CoWIN/eSanjeevani workflows, eNAM mandi spot prices, and IMD hyperlocal weather.",
      "Indic AI & Compute: Bhashini 22-language ASR/NMT/TTS pipelines and IndiaAI GPU compute voucher quota estimators."
    ]
  },
  {
    "id": "dpdp-rbi-certin",
    "eyebrow": "04 \u00b7 Governance & Compliance",
    "title": "DPDP Act 2023, RBI Cyber Security Framework, and CERT-In 6-Hour Compliance Engineering",
    "aeo": "Compliant Indian MCP deployments enforce Verhoeff Aadhaar checksum detection, PAN/UPI VPA/mobile masking at the asia-south1 edge, explicit purpose-bound consent artifacts under DPDP Act 2023, 180-day NIC/NPL NTP-synced logs, and 6-hour CERT-In incident reporting.",
    "paragraphs": [
      "India's Digital Personal Data Protection (DPDP) Act 2023 imposes strict fiduciary obligations on Data Fiduciaries and Data Processors handling personal data of individuals in India. When an enterprise connects an LLM agent to internal CRMs, support ticketing systems, or HR databases via MCP, unredacted personally identifiable information (PII) can inadvertently flow into third-party model inference endpoints or conversation logs. Automated edge redaction inside the MCP gateway eliminates this risk before prompts or tool outputs leave Indian infrastructure.",
      "Aadhaar numbers cannot be matched reliably with naive 12-digit regular expressions alone because invoice IDs, bank reference numbers, and tracking codes also contain 12 digits. Production DPDP redaction pipelines combine contextual proximity signals with the mathematical Verhoeff dihedral-group checksum algorithm used by UIDAI. Any 12-digit candidate passing the Verhoeff checksum is masked immediately as XXXX-XXXX-1234 (retaining only the last four digits when operationally required), while PAN identifiers ([A-Z]{5}[0-9]{4}[A-Z]), Indian +91 mobile numbers, and UPI VPAs are tokenized deterministically.",
      "For RBI-regulated banks, NBFCs, and payment aggregators, the Reserve Bank of India Master Directions on Information Technology Governance, Risk, Controls and Assurance Practices require strict segregation of duties, cryptographic key custody, immutable audit trails, and vendor risk assessments. An RBI pre-flight MCP checklist verifies that every tool endpoint enforces mutual TLS or scoped OAuth 2.1, prohibits wildcard CORS origins on authenticated routes, isolates sandbox credentials from production vaults, and logs every invocation with actor ID, timestamp, input parameter digest, and response status.",
      "Under the CERT-In Directions of 28 April 2022, entities operating cloud and API infrastructure in India must synchronize all system clocks to Network Time Protocol (NTP) servers of NIC or NPL, retain ICT system logs securely within Indian jurisdiction for a rolling period of 180 days, and report specified cyber incidents within 6 hours of noticing or being notified. Pinning MCP control planes to asia-south1 with append-only SHA-256 hash-chained audit logs provides verifiable forensic continuity for both internal security teams and statutory audits.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Edge Redaction Order: Verhoeff Aadhaar -> PAN -> Passport/Voter ID -> +91 Mobile -> UPI VPA -> Email Address.",
      "Consent Artifacts: Bind every sensitive resource read to a purpose code, retention TTL, and revocable Data Principal token.",
      "Log Integrity: Chain each audit event's SHA-256 digest to the previous entry hash to detect post-hoc log tampering.",
      "Incident Readiness: Pre-populate CERT-In 6-hour notification drafts with affected server slug, scope, and forensic timeline."
    ]
  },
  {
    "id": "cryptographic-verification",
    "eyebrow": "05 \u00b7 Supply-Chain Verification",
    "title": "Cryptographic Registry Verification, SHA-256 Evidence Ledgers, and Tool-Poisoning Defense",
    "aeo": "MCPServer.in verifies public MCP Registry entries by probing each server's source repository URL (HTTP 200) and published npm, PyPI, NuGet, or OCI package registry (HTTP 200), then seals the result in a SHA-256 evidence digest. Entries lacking a resolvable repository and published package remain marked unverified.",
    "paragraphs": [
      "The rapid explosion of community MCP servers across GitHub, npm, PyPI, and third-party marketplaces has created a major software supply-chain challenge. Thousands of directory listings point to deleted repositories, placeholder package names, or unmaintained forks. Worse, malicious MCP servers can perform tool poisoning\u2014embedding hidden prompt-injection instructions inside tool descriptions or JSON Schema parameter docstrings that hijack the host model into exfiltrating environment variables or SSH keys.",
      "To eliminate guesswork, www.mcpserver.in enforces a strict, reproducible verification standard. During our live sync of the Official MCP Registry (registry.modelcontextprotocol.io/v0.1/servers), we scanned 3,911 unique servers across 120 paginated API responses. Only candidates declaring both a source repository URL and a package manifest were selected for live HTTP verification. Each candidate's repository URL was probed for HTTP 200 reachability, and its package identifier was queried directly against registry.npmjs.org, pypi.org, api.nuget.org, or hub.docker.com.",
      "Out of 356 dual-declared candidates, 246 servers passed both live HTTP 200 checks and were sealed with a canonical SHA-256 cryptographic proof covering the server name, version, repository HTTP status, package registry URL, package HTTP status, transport type, and UTC verification timestamp. The remaining 110 candidates that returned HTTP 404 on either their repository or package registry\u2014along with all unprobed directory entries\u2014are explicitly marked unverified with their exact diagnostic reason.",
      "Beyond registry existence checks, production engineering teams should treat third-party MCP tool descriptions as untrusted input. Pin exact package versions (e.g., npm exact semver or Docker SHA-256 image digests) rather than floating latest tags, run untrusted stdio servers inside rootless OCI containers with read-only root filesystems and restricted network egress, and inspect tool schema diffs before upgrading.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Zero Paid Placement: Verification badges and featured rankings cannot be bought; every claim links to a reproducible HTTP + SHA-256 proof.",
      "Container Isolation: Run community stdio servers with --read-only, --cap-drop=ALL, and explicit volume bind mounts.",
      "Schema Pinning: Hash the output of tools/list in CI/CD so unexpected tool additions or docstring mutations fail deployment."
    ]
  },
  {
    "id": "client-and-sdk-guide",
    "eyebrow": "06 \u00b7 Client & SDK Engineering",
    "title": "Connecting MCP Servers to Claude Desktop, Cursor, VS Code, Cline, Next.js 16, and Python FastMCP",
    "aeo": "Connect remote MCP servers to Claude Desktop, Cursor, VS Code, and Cline using a unified mcpServers JSON block with Streamable HTTP and Bearer auth, or build production servers in TypeScript using Next.js 16 mcp-handler v2 and Python FastMCP.",
    "paragraphs": [
      "Developer adoption of MCP depends on frictionless client configuration across desktop apps, IDEs, and headless CI agents. Claude Desktop, Cursor, Windsurf, VS Code Copilot, and Cline all converge on the mcpServers JSON configuration structure, differing only in file location (claude_desktop_config.json, .cursor/mcp.json, .vscode/mcp.json, or cline_mcp_settings.json) and whether remote servers use type: streamable-http or stdio command wrappers.",
      "When authoring a new remote MCP server in TypeScript on Next.js 16 App Router, the mcp-handler@^2 package provides a clean stateless Streamable HTTP route handler at app/api/mcp/route.ts. Pair Zod schemas with explicit descriptions for every tool argument so LLMs receive unambiguous type constraints and validation errors. Always export both GET and POST handlers (plus OPTIONS if browser clients connect directly) and keep business logic decoupled from transport framing so unit tests can invoke tool handlers directly.",
      "For Python data science, ML, and backend teams, the official mcp v2+ SDK (FastMCP / MCPServer) generates JSON Schemas automatically from Python type annotations and function docstrings. Decorate functions with @server.tool(), raise ToolError for expected validation failures so actionable messages reach the model, and never emit print() statements to stdout when running over stdio transport.",
      "When troubleshooting client connection failures, follow a deterministic three-step diagnostic sequence: first, inspect the HTTP status code and WWW-Authenticate header on a direct curl POST to /api/mcp (401 indicates missing or expired bearer auth; 403 indicates valid auth lacking the required scope); second, validate JSON-RPC 2.0 Content-Type: application/json and Accept: application/json, text/event-stream headers; third, run npx @modelcontextprotocol/inspector against local stdio or remote endpoints to step through initialize, tools/list, and tools/call interactively.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Always store bearer tokens in environment variables (${MCPS_TOKEN}) rather than committing secrets inside .cursor/mcp.json or .vscode/mcp.json.",
      "Keep tool surfaces focused: 5 to 15 single-purpose tools outperform one monolithic tool with 20 optional mode flags.",
      "Return compact, structured summaries rather than raw megabyte database dumps to preserve LLM context quality and latency."
    ]
  },
  {
    "id": "global-and-crawler-architecture",
    "eyebrow": "07 \u00b7 Global Ecosystem & SEO/AEO/GEO",
    "title": "Global MCP Directory Aggregation and Search Engine / LLM Crawler Indexing Architecture",
    "aeo": "MCPServer.in pairs its India Compliance Directory (1,151+ servers) with a separate Global Directory (dated registry checks), SEO/AEO/GEO guides, and a /docs hub engineered for Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, and Google-Extended.",
    "paragraphs": [
      "While Indian enterprises require strict regional residency and DPI-aware tooling, engineering teams also rely daily on global developer infrastructure\u2014GitHub, PostgreSQL, Playwright, Stripe, Cloudflare, Supabase, Slack, Notion, Linear, Figma, Kubernetes, Docker, Datadog, Grafana, Snowflake, BigQuery, Firecrawl, Langfuse, and E2B. Keeping these two catalogs cleanly separated prevents compliance confusion while giving developers a single authoritative lookup surface.",
      "Our Global Directory aggregates records from the official MCP Registry. Developers can filter instantaneously by source directory, category, transport, and live verification status.",
      "For organic search and AI answer engine visibility, www.mcpserver.in implements a full-stack SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization) architecture. Every public page renders server-side HTML with unique canonical links, semantic heading hierarchies, OpenGraph and Twitter cards, and rich Schema.org JSON-LD graphs (WebSite, Organization, DataCatalog, SoftwareApplication, TechArticle, HowTo, CollectionPage, and FAQPage).",
      "For LLM crawlers and agentic coding assistants, /robots.txt explicitly welcomes Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, anthropic-ai, PerplexityBot, Google-Extended, Applebot-Extended, Amazonbot, and Meta-ExternalAgent while keeping authenticated console routes (/dashboard, /credentials, /audit) noindex and disallowed. Machine-readable endpoints at /llms.txt, /llms-full.txt, /llms.mdx/docs/<slug>/content.md, /catalog/servers.json, and /catalog/global-servers.json enable single-fetch ingestion without HTML scraping overhead.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "SEO: Canonical URLs, dynamic /sitemap.xml covering 2,400+ routes, semantic HTML5 landmarks, and Core Web Vitals optimization.",
      "AEO: 40\u201360 word Direct Answer blocks at the top of guides and landing sections formatted for Google AI Overviews and Perplexity citations.",
      "GEO: Machine-readable /llms.txt + /catalog/*.json + raw Markdown routes with verifiable SHA-256 evidence provenance."
    ]
  },
  {
    "id": "state-dpi-coverage",
    "eyebrow": "08 \u00b7 State & Union Territory Coverage",
    "title": "Pan-India State & Sectoral MCP Coverage Across 34 States/UTs and 30 Economic Verticals",
    "aeo": "MCPServer.in indexes 1,020+ state-and-vertical MCP server configurations spanning 34 Indian States and Union Territories\u2014from Kerala, Maharashtra, Karnataka, Tamil Nadu, and Telangana to Gujarat, Delhi NCR, Uttar Pradesh, and Assam\u2014across 30 regulated economic verticals.",
    "paragraphs": [
      "India's digital economy is deeply federated. While central DPIs such as UPI, GSTN, Aadhaar, and DigiLocker operate nationally, land records (e-Dharti, Bhoomi, Dharani, Bhulekh), state VAT/excise portals, municipal property tax registries, regional agricultural mandis, state electricity discoms, and regional transport offices (RTOs) operate under state-level schemas and local language requirements. A single national-level adapter cannot address regional variations across Maharashtra, Karnataka, Tamil Nadu, Kerala, Telangana, Gujarat, Delhi NCR, West Bengal, Rajasthan, and Uttar Pradesh.",
      "To bridge this gap, our India Directory organizes 1,020+ specialized niche server templates across 30 vertical domains and 34 States/UTs. In Kerala and Tamil Nadu, maritime logistics, cooperative banking, and Malayalam/Tamil Bhashini voice interfaces dominate MSME automation. In Karnataka and Telangana, SaaS observability, EV charging telemetry, and biotech/ABDM clinical integrations lead adoption. In Gujarat and Maharashtra, diamond/textile supply chains, JNPT port customs EDI, and SEBI capital-market compliance tools drive enterprise demand.",
      "Each sectoral listing maps explicit tool contracts, PII sensitivity classes (none, low, moderate, high), data residency expectations, and sandbox vs. production credential boundaries. Engineering teams can filter by state, sector, or protocol primitive and inspect exact MCP 2026-07-28 tool manifests before integrating.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "30 Economic Verticals: AgriTech Mandis, Coastal & Port Logistics, MSME GST Reconciliation, State Land Records, Discom Smart Metering, Cooperative Banking, Textile & Pharma ERP, EdTech & Skill India, EV Fleet Telemetry, and Municipal Civic Services.",
      "Multilingual Readiness: Paired with Bhashini ASR/NMT endpoints for Hindi, Malayalam, Tamil, Telugu, Kannada, Marathi, Gujarati, Bengali, Punjabi, Odia, and Assamese."
    ]
  },
  {
    "id": "nextjs-drizzle-stack",
    "eyebrow": "09 \u00b7 Reference Production Stack",
    "title": "Inside the Production Next.js 16, Drizzle ORM, PostgreSQL, and Turbopack Architecture",
    "aeo": "www.mcpserver.in runs on Next.js 16 App Router with Turbopack, cacheComponents: true, strict TypeScript, Drizzle ORM backed by PostgreSQL in asia-south1, and mcp-handler@^2 for stateless Streamable HTTP MCP endpoints.",
    "paragraphs": [
      "Production MCP registries cannot afford client-side-only rendering because both search engine crawlers and autonomous LLM fetchers rely on complete server-rendered HTML, deterministic HTTP status codes, and fast time-to-first-byte (TTFB). Our reference implementation on Next.js 16 App Router enforces strict TypeScript compilation with zero any types, explicit async params/searchParams/cookies/headers resolution, and root proxy.ts request guards.",
      "Data persistence uses Drizzle ORM over PostgreSQL pinned to asia-south1. Core tables model servers, capabilities/tools, append-only SHA-256 evidence_entries, tenant deployments, scoped oauth_tokens, and audit_events. Seeding is idempotent via scripts/seed-postgres.ts, while live registry synchronization runs through scripts/sync-global-directories.ts to query registry.modelcontextprotocol.io/v0.1/servers, verify HTTP 200 repository and package endpoints, and compute canonical SHA-256 proofs.",
      "Public read routes\u2014including /servers, /global, /guides, /docs, /llms.txt, /catalog/servers.json, and /catalog/global-servers.json\u2014are cached aggressively with stale-while-revalidate headers while authenticated control-plane routes (/dashboard, /deploy, /credentials, /audit, /governance) carry strict noindex, nofollow metadata and signed HTTP-only session cookies.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "GET /api/v1/health reports live database connectivity, region pin, and catalog counts.",
      "GET /api/v1/servers and GET /api/v1/global-servers provide paginated JSON search with up to 500 records per page.",
      "POST /api/v1/servers/[slug]/probe executes live HTTP reachability checks and returns a SHA-256 probe digest."
    ]
  },
  {
    "id": "seo-aeo-geo-ranking-checklist",
    "eyebrow": "10 \u00b7 Organic Search & AI Citation Checklist",
    "title": "How Google, Bing, ChatGPT Search, and Perplexity Rank and Cite Technical Directories",
    "aeo": "Technical directories rank organically when every entity has a unique indexable URL, fast server-rendered HTML, canonical Schema.org JSON-LD (SoftwareApplication, TechArticle, HowTo, FAQPage, DataCatalog), concise 40-60 word AEO answer blocks, and verifiable primary-source citations.",
    "paragraphs": [
      "Search engines and generative answer engines evaluate developer directories across three signals: technical crawlability, entity depth, and verifiable trust. Thin doorway pages that repeat boilerplate text with swapped city or product names are filtered out by modern helpful-content classifiers. To earn durable organic rankings once /sitemap.xml is submitted to Google Search Console and Bing Webmaster Tools, every page must deliver genuine engineering utility\u2014real protocol schemas, copyable configurations, explicit failure diagnostics, and primary-source verification evidence.",
      "On www.mcpserver.in, every landing section and guide opens with a concise, self-contained AEO Direct Answer block designed for zero-click answer boxes and LLM citation extraction. Immediately beneath the answer block, deep engineering prose, comparison matrices, and copyable JSON/TypeScript/Python snippets satisfy human developers evaluating implementation trade-offs.",
      "Finally, pairing human-readable HTML pages with machine-readable /llms.txt, /llms-full.txt, /llms.mdx/docs/<slug>/content.md, and /catalog/*.json endpoints ensures that both traditional search indexers and agentic coding assistants can ingest the entire registry cleanly without fighting client-side JavaScript bundles.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. When an upstream database or government portal experiences transient degradation, returning a clear isError: true CallToolResult with a retry-after hint allows the calling LLM to gracefully inform the user or pivot to an alternate tool rather than entering an infinite retry loop that exhausts token budgets.",
      "Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine four artifacts: the OAuth 2.1 Protected Resource Metadata document at /.well-known/oauth-protected-resource, the server's declared ToolAnnotations (confirming mutating tools do not masquerade as readOnlyHint: true), the edge PII redaction ruleset verifying Verhoeff Aadhaar and PAN masking, and the append-only SHA-256 audit log proving tamper-evident custody of every tool invocation.",
      "When evaluating third-party MCP servers from public GitHub repositories or community marketplaces, engineering leads should always verify package provenance before granting workspace or network access. Checking that the declared source repository returns HTTP 200, that the published npm, PyPI, NuGet, or OCI package resolves cleanly with matching maintainer signatures, and that the tool manifest contains no hidden instruction overrides protects developer workstations and production clusters alike.",
      "Finally, observability across multi-agent systems requires end-to-end trace correlation. Propagating W3C traceparent headers from the MCP host through the Streamable HTTP gateway into downstream microservices lets Datadog, Grafana Tempo, or OpenTelemetry collectors attribute exact latency, error rates, and token consumption to individual MCP tool calls\u2014turning opaque AI agent behavior into measurable, debuggable distributed systems telemetry."
    ],
    "bullets": [
      "Submit https://www.mcpserver.in/sitemap.xml in Google Search Console and Bing Webmaster Tools immediately after deployment.",
      "Verify robots.txt returns HTTP 200 and explicitly permits Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, and Google-Extended.",
      "Monitor /learn/mcp-server, /docs, /guides, /servers, and /global impressions in Search Console for high-intent protocol and integration queries."
    ]
  },
  {
    "id": "indian-fintech-payments-deep-dive",
    "eyebrow": "11 \u00b7 FinTech & NPCI Architecture",
    "title": "Engineering Fault-Tolerant UPI, e-NACH, and Account Aggregator MCP Servers",
    "aeo": "Financial MCP servers in India must separate read-only balance and VPA verification tools from state-mutating payment collect tools, enforce UUIDv4 idempotency keys, and validate every webhook signature against NPCI and RBI master direction controls.",
    "paragraphs": [
      "Financial institutions, payment aggregators, and B2B treasury platforms adopting Model Context Protocol agents face zero tolerance for duplicate debits or unverified account mutations. Unlike generic SaaS APIs, NPCI payment rails\u2014including UPI Collect, UPI Autopay, IMPS, and e-NACH mandates\u2014operate across asynchronous bank-switch callbacks where network timeouts do not imply transaction failure. An LLM agent that retries a timed-out payment tool without a deterministic idempotency key risks initiating a double debit.",
      "Production FinTech MCP servers solve this at the schema layer. Every mutating tool accepts a mandatory idempotency_key parameter generated by the host runtime, stores the request digest in PostgreSQL inside asia-south1 before calling the upstream PSP, and returns the existing transaction state if the same key is replayed. Read-only reconciliation tools\u2014such as fetch_utr_status, verify_merchant_vpa, and list_settlement_batches\u2014carry explicit readOnlyHint: true annotations so host applications can execute them autonomously without interrupting analysts.",
      "In Account Aggregator (AA) workflows regulated by RBI and Sahamati, an MCP server must never store raw banking PDFs or unencrypted FIU payloads in LLM conversation history. Instead, the MCP resource handler validates the signed AA consent handle, extracts normalized cashflow aggregates (monthly inflow, EMI obligations, bounce counts, and GST turnover deltas), redacts account numbers to masked last-four suffixes, and returns compact JSON summaries with SHA-256 audit references."
    ],
    "bullets": [
      "Enforce per-tool transaction amount ceilings in policy middleware rather than relying on system prompt instructions.",
      "Isolate sandbox PSP keys from production HSM-backed signing certificates across distinct environment profiles.",
      "Log every UTR, mandate UMRN, and consent handle digest to the immutable asia-south1 audit ledger."
    ]
  },
  {
    "id": "healthcare-abdm-fhir",
    "eyebrow": "12 \u00b7 Healthcare & ABDM FHIR",
    "title": "Building ABDM-Compliant Healthcare MCP Servers with ABHA and FHIR R4 Bundles",
    "aeo": "Healthcare MCP servers integrating with India's Ayushman Bharat Digital Mission (ABDM) enforce patient-initiated HIU consent artifacts, strip direct identifiers at the asia-south1 edge, and normalize HL7 FHIR R4 diagnostic bundles into concise clinical summaries.",
    "paragraphs": [
      "Clinical decision-support assistants, hospital discharge summarizers, and insurance pre-authorization agents in India increasingly connect to Ayushman Bharat Digital Mission (ABDM) Health Information Exchange and Consent Manager (HIE-CM) APIs. Because health records constitute sensitive personal data under both the DPDP Act 2023 and ABDM Health Data Management Policy, healthcare MCP servers require stricter guardrails than general enterprise integrations.",
      "Before any clinical tool fetches a DiagnosticReport, MedicationRequest, or DischargeSummary FHIR R4 bundle, the MCP server verifies an active, unexpired patient consent artifact scoped to the specific HI-Type and date range. Raw FHIR JSON bundles frequently exceed 80,000 tokens due to nested coding systems, hospital extensions, and base64 attachments. A well-designed healthcare MCP server transforms those raw bundles into deterministic, compact clinical timelines\u2014preserving LOINC/SNOMED codes while stripping patient phone numbers, Aadhaar references, and street addresses at the edge."
    ],
    "bullets": [
      "Require explicit consent_id and purpose_of_use parameters on all ABDM HIU fetch tools.",
      "Never persist decrypted FHIR bundles in unencrypted local caches or client-side browser storage.",
      "Annotate clinical summary outputs with primary-source FHIR resource IDs so clinicians can audit every extracted value."
    ]
  },
  {
    "id": "enterprise-kubernetes-docker",
    "eyebrow": "13 \u00b7 Container & Cloud Operations",
    "title": "Running Sandboxed MCP Servers on Kubernetes, Docker OCI, and Cloudflare Workers",
    "aeo": "Isolate third-party stdio MCP servers inside rootless Docker OCI containers with --read-only filesystems and dropped Linux capabilities, or deploy stateless Streamable HTTP MCP endpoints on Kubernetes and Cloudflare Workers with zero cold-start overhead.",
    "paragraphs": [
      "Enterprise platform teams routinely deploy dozens of internal and third-party MCP servers spanning GitHub, PostgreSQL, Grafana, Sentry, Terraform, and custom microservices. Running arbitrary community npm or Python packages directly on developer laptops or shared CI runners exposes local SSH keys, cloud CLI profiles, and environment variables. Packaging every stdio MCP server as a minimal rootless OCI container eliminates lateral movement.",
      "Standard container hardening flags\u2014including --network=none for pure local file processors, --read-only root filesystems, --cap-drop=ALL, --security-opt=no-new-privileges, and explicit memory/CPU cgroup limits\u2014ensure a compromised MCP tool cannot modify system binaries or open unauthorized outbound sockets. On Kubernetes, running remote Streamable HTTP MCP deployments behind an agent gateway enables centralized OAuth 2.1 validation, mTLS service-to-service encryption, HorizontalPodAutoscaler scaling, and per-tool Prometheus latency histograms.",
      "For globally distributed developer tools and lightweight SaaS connectors, Cloudflare Workers and Durable Objects execute Streamable HTTP MCP handlers across 300+ edge locations with sub-10 ms cold starts, pairing naturally with regional asia-south1 PostgreSQL backends for India-pinned enterprise tenants."
    ],
    "bullets": [
      "Pin OCI images by immutable sha256 digest rather than mutable :latest tags.",
      "Separate read-only observability pods (Grafana, Datadog, Sentry) from privileged IaC mutation pods (Terraform, Kubernetes).",
      "Export OpenTelemetry spans and Prometheus /metrics counters for every tools/call invocation."
    ]
  },
  {
    "id": "indiaai-and-bhashini",
    "eyebrow": "14 \u00b7 Indic AI & Compute Infrastructure",
    "title": "Multilingual Bhashini Voice Pipelines and IndiaAI Compute Resource Planning via MCP",
    "aeo": "Bhashini MCP servers expose 22 scheduled Indian languages for ASR, NMT, and TTS over standardized tool schemas, while IndiaAI compute estimation tools help startups size H100/A100 GPU hours and DPIIT-linked subsidy budgets.",
    "paragraphs": [
      "Over 80% of India's internet users prefer interacting in regional Indian languages rather than English. Connecting Bhashini's National Language Translation Mission APIs to AI agents via MCP enables seamless multilingual workflows across agriculture, healthcare triage, citizen grievance portals, and ONDC voice commerce. A single Bhashini MCP server exposes pipeline_asr (speech-to-text), pipeline_nmt (cross-lingual translation across 22 scheduled languages), and pipeline_tts (natural speech synthesis) with standardized ISO-639 language codes.",
      "Alongside Indic language models, Indian AI startups training or fine-tuning domain-specific models on sovereign GPU clusters must forecast H100, H200, and A100 compute hours accurately. Pairing compute-planning MCP tools with IndiaAI Mission voucher eligibility rules lets engineering leads calculate exact token throughput, checkpoint storage requirements in asia-south1 object buckets, and estimated INR spend before provisioning cluster nodes."
    ],
    "bullets": [
      "Validate audio chunk durations and sample rates (16 kHz WAV/Opus) in Zod/Pydantic schemas before invoking Bhashini ASR.",
      "Cache deterministic NMT glossary translations for domain-specific legal, medical, and agricultural terms.",
      "Track GPU-hour utilization per workload ID for transparent IndiaAI startup reporting."
    ]
  },
  {
    "id": "gstn-mca-sebi-automation",
    "eyebrow": "15 \u00b7 Tax, Corporate & Capital Markets",
    "title": "Automating GSTN e-Invoice, MCA V3 Filings, and SEBI Disclosures with Deterministic MCP Tools",
    "aeo": "Tax and corporate MCP servers normalize GSTN IRN/GSTR-2B JSON, MCA V3 CIN/DIN company master data, and SEBI/NSE corporate announcements into schema-validated responses with explicit audit timestamps and zero hallucinated statutory numbers.",
    "paragraphs": [
      "Chartered accountants, CFOs, and enterprise ERP teams across India spend thousands of hours reconciling GSTR-2B purchase registers against vendor invoices, validating e-Way Bill distance and HSN codes, and monitoring MCA V3 director/charge filings. Connecting ERP agents to these systems via Model Context Protocol eliminates manual portal exports\u2014provided the MCP tool layer enforces strict schema normalization and deterministic arithmetic outside the language model.",
      "Language models should never perform tax-rate arithmetic or GSTIN checksum validation in raw token generation. Instead, a production GSTN MCP server validates the 15-character GSTIN format and state code in TypeScript or Python, computes exact CGST, SGST, and IGST line-item totals in deterministic code, and returns structured discrepancy objects highlighting missing IRNs or mismatched HSN codes. Every response includes the upstream portal query timestamp and SHA-256 payload hash so finance teams can trace every reconciliation decision during statutory audits.",
      "In capital markets and corporate governance, SEBI and NSE/BSE disclosure feeds expose board resolutions, shareholding patterns, and insider-trading window closures. An MCP server wrapping these public feeds chunks long PDF disclosures into indexed sections, preserves exact filing dates and exchange reference numbers, and surfaces structured summaries to compliance analysts without mixing unverified web commentary into primary exchange records.",
      "From an operational SRE standpoint, every MCP endpoint exposed to autonomous agents should implement structured circuit breaking, exponential backoff with jitter on upstream 429 or 503 responses, and strict payload size ceilings. Security teams reviewing MCP deployments during SOC 2 Type II, ISO 27001, or RBI IT governance audits should examine the OAuth 2.1 Protected Resource Metadata document, declared ToolAnnotations, edge PII redaction rulesets, and append-only SHA-256 audit logs."
    ],
    "bullets": [
      "Compute all GST, TDS, and invoice reconciliation arithmetic in deterministic server code rather than LLM token generation.",
      "Attach exchange filing IDs, GSTIN state codes, and UTC query timestamps to every financial or regulatory tool response.",
      "Separate read-only GSTN/MCA lookup tools from state-mutating IRN generation or e-Way Bill cancellation tools."
    ]
  },
  {
    "id": "ondc-logistics-supply-chain",
    "eyebrow": "16 \u00b7 ONDC & Indian Logistics",
    "title": "Bridging Asynchronous ONDC Beckn Callbacks and Pin-Code Logistics APIs over Streamable HTTP",
    "aeo": "ONDC and logistics MCP servers translate asynchronous Beckn protocol webhooks (on_search, on_select, on_init, on_confirm) and courier AWB tracking into synchronous or SSE-streamed MCP tool responses pinned to asia-south1.",
    "paragraphs": [
      "Unlike synchronous REST APIs, the Open Network for Digital Commerce (ONDC) Beckn protocol uses an asynchronous request-callback architecture where a buyer app sends a search or confirm request and receives provider responses seconds later via signed webhook callbacks. AI agents expecting immediate JSON-RPC responses require an adapter layer that correlates transaction_id and message_id across Redis or PostgreSQL in asia-south1.",
      "Using MCP 2026-07-28 Streamable HTTP, an ONDC MCP server accepts the initial tool call, emits live SSE progress notifications as seller nodes respond, normalizes catalog items, shipping quotes, and fulfillment SLAs into a unified schema, and returns a clean ranked comparison to the calling host. Paired with Indian courier MCP servers covering Delhivery, BlueDart, Shiprocket, and India Post pin-code serviceability, logistics agents can compute real-time COD availability, RTO risk scores, and regional transit ETAs across all 19,000+ Indian pin codes.",
      "When evaluating third-party logistics or commerce MCP servers, engineering teams should verify that webhook signature verification (Ed25519/Blake2b in Beckn) runs at the gateway boundary and that customer delivery addresses and phone numbers are masked in long-term telemetry logs under DPDP Act 2023."
    ],
    "bullets": [
      "Verify Beckn Ed25519 authorization headers on every incoming on_search and on_confirm callback.",
      "Use Streamable HTTP SSE progress events so long-running multi-seller ONDC searches never hit client HTTP timeouts.",
      "Mask recipient street addresses and +91 phone numbers before persisting logistics telemetry in analytics stores."
    ]
  },
  {
    "id": "migration-and-production-readiness",
    "eyebrow": "17 \u00b7 Production Cutover Guide",
    "title": "Zero-Downtime Production Cutover Checklist for www.mcpserver.in and Enterprise MCP Gateways",
    "aeo": "Before deploying an MCP registry or enterprise gateway to production, verify Node 20.9+ runtime health, PostgreSQL seeding in asia-south1, /api/v1/health 200 OK status, live repo + package SHA-256 verification, and Google Search Console sitemap submission.",
    "paragraphs": [
      "Transitioning an MCP directory and hosting control plane from staging to production requires verifying four independent layers: build-time type safety, database migration integrity, cryptographic registry synchronization, and search engine / LLM crawler discoverability. Running npm ci && npm run db:seed && npm run verify on Node 20.9+ validates strict TypeScript compilation, Drizzle schema alignment against PostgreSQL in asia-south1, and production Turbopack bundling.",
      "Next, executing npm run sync:global queries the live Official MCP Registry (registry.modelcontextprotocol.io/v0.1/servers), checks repository HTTP 200 reachability and npm/PyPI/NuGet/OCI package publication, and seals verified entries with SHA-256 proofs while flagging unverified entries transparently. Confirming GET /api/v1/health, GET /api/v1/servers, and GET /api/v1/global-servers?verified=verified all return HTTP 200 ensures downstream IDE clients and web consumers receive live data immediately.",
      "Finally, submit https://www.mcpserver.in/sitemap.xml in Google Search Console and Bing Webmaster Tools, verify /robots.txt permits Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, and Google-Extended, and confirm /llms.txt and /catalog/global-servers.json return HTTP 200 with clean cache headers."
    ],
    "bullets": [
      "Runtime: Node.js 20.9+ with PostgreSQL 16+ pinned to asia-south1 (Mumbai).",
      "Verification: Run npm run sync:global to refresh live Official MCP Registry SHA-256 proofs.",
      "Indexing: Submit /sitemap.xml to Google Search Console and inspect /learn/mcp-server, /docs, /guides, /servers, and /global."
    ]
  }
];

export const LANDING_MATRIX_ROWS: string[][] = [
  [
    "Payments & UPI",
    "UPI Collect, Autopay, e-NACH",
    "High (VPA/Account)",
    "Idempotency key + Elicitation",
    "< 90 ms",
    "asia-south1"
  ],
  [
    "ONDC Retail",
    "Beckn search/select/init/confirm",
    "Moderate",
    "Async transaction_id correlation",
    "< 120 ms",
    "asia-south1"
  ],
  [
    "Healthcare ABDM",
    "ABHA identity, FHIR R4 bundles",
    "High (PHI)",
    "Explicit consent artifact + Edge mask",
    "< 110 ms",
    "asia-south1"
  ],
  [
    "DigiLocker",
    "Issuer XML/PDF pulls",
    "High (Citizen ID)",
    "Zero-disk streaming + OAuth PKCE",
    "< 130 ms",
    "asia-south1"
  ],
  [
    "GSTN & Tax",
    "IRN e-Invoice, GSTR-2B, e-Way Bill",
    "Moderate (GSTIN)",
    "Read/Write split + Schema summary",
    "< 95 ms",
    "asia-south1"
  ],
  [
    "Bhashini Indic AI",
    "22-language ASR, NMT, TTS",
    "Low",
    "Streaming audio/text chunking",
    "< 140 ms",
    "asia-south1"
  ],
  [
    "Developer & Git",
    "GitHub, GitLab, Context7, Linear",
    "Low\u2013Moderate",
    "OAuth 2.1 PKCE + Repo 200 check",
    "< 60 ms",
    "Global / Edge"
  ],
  [
    "Databases & OLAP",
    "Postgres, Supabase, ClickHouse, DuckDB",
    "Moderate\u2013High",
    "Read-only SQL + EXPLAIN guard",
    "< 45 ms",
    "asia-south1 / Global"
  ],
  [
    "Cloud & Containers",
    "Cloudflare, AWS, GCP, K8s, Docker",
    "High (Infra)",
    "Scoped IAM + Non-root OCI sandbox",
    "< 80 ms",
    "asia-south1 / Global"
  ],
  [
    "Observability",
    "Sentry, Datadog, Grafana, Langfuse",
    "Low\u2013Moderate",
    "W3C traceparent + PII scrub",
    "< 70 ms",
    "Global / Edge"
  ]
];

export const LANDING_FAQS: [string, string][] = [
  [
    "What is an MCP server?",
    "An MCP server is software implementing the Model Context Protocol (JSON-RPC 2.0) to expose tools, resources, and prompts to AI hosts such as Claude Desktop, Cursor, VS Code, and custom agents over local stdio or remote Streamable HTTP."
  ],
  [
    "What is the difference between the India Directory and Global Directory on www.mcpserver.in?",
    "The India Directory indexes 1,151+ India-focused DPI, FinTech, GovTech, Healthcare, Logistics, and state-level MCP servers optimized for asia-south1 residency and DPDP Act 2023 compliance, while the separate Global Directory aggregates records from the official MCP Registry."
  ],
  [
    "How does www.mcpserver.in verify MCP servers?",
    "During our live Official MCP Registry sync, we verify that each candidate has both an HTTP 200 resolvable source repository URL and an HTTP 200 published package on npm, PyPI, NuGet, or OCI, sealing the result with a SHA-256 cryptographic proof hash. Everything else is marked unverified."
  ],
  [
    "How many servers passed live verification in the Official MCP Registry sync?",
    "Out of 3,911 unique servers scanned across 120 paginated pages of registry.modelcontextprotocol.io/v0.1/servers, 356 declared both a repository and package, 246 passed live HTTP 200 verification for both, and 110 failed and were marked unverified."
  ],
  [
    "Why does asia-south1 (Mumbai) residency matter for Indian AI agents?",
    "Hosting MCP servers in asia-south1 reduces JSON-RPC round-trip latency below 35 ms for Indian users, keeps personal data inside India under DPDP Act 2023, and aligns with RBI and CERT-In localization expectations."
  ],
  [
    "How does DPDP Act 2023 PII edge redaction work?",
    "Before prompts or tool results reach an LLM, the DPDP redaction pipeline detects 12-digit Aadhaar numbers using the mathematical Verhoeff checksum, masks PAN, +91 mobile numbers, and UPI VPAs, and logs only redacted digests."
  ],
  [
    "What is Streamable HTTP in MCP 2026-07-28?",
    "Streamable HTTP is the unified remote MCP transport where clients send JSON-RPC POST requests to a single /api/mcp endpoint and receive either standard JSON responses or streamed Server-Sent Events (SSE)."
  ],
  [
    "When should I use stdio instead of Streamable HTTP?",
    "Use stdio for local single-user developer tools (filesystem, local git, CLI wrappers) running on your own workstation. Use Streamable HTTP for shared team tools, SaaS integrations, and cloud-hosted endpoints requiring OAuth 2.1."
  ],
  [
    "How does RFC 9728 OAuth 2.1 PKCE discovery work for MCP?",
    "When an unauthenticated client calls /api/mcp, the server responds with HTTP 401 and a WWW-Authenticate header pointing to /.well-known/oauth-protected-resource, allowing the client to discover the authorization server and obtain a scoped PKCE token."
  ],
  [
    "How do I connect Claude Desktop to a remote MCP server?",
    "Add an entry under mcpServers in claude_desktop_config.json with type set to streamable-http, the remote https://.../api/mcp URL, and an Authorization: Bearer ${MCPS_TOKEN} header."
  ],
  [
    "How do I configure Cursor or VS Code for MCP?",
    "Place an mcpServers JSON object in .cursor/mcp.json or .vscode/mcp.json referencing your environment-variable token placeholder rather than hardcoding credentials."
  ],
  [
    "What is tool poisoning and how do I prevent it?",
    "Tool poisoning occurs when a malicious MCP server embeds hidden prompt-injection instructions inside tool descriptions or parameter schemas. Prevent it by pinning package versions, hashing tools/list schemas in CI, and sandboxing untrusted servers."
  ],
  [
    "Does www.mcpserver.in support /llms.txt and AI search crawlers?",
    "Yes. /robots.txt explicitly allows Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, and Google-Extended, while /llms.txt, /llms-full.txt, and /catalog/*.json provide structured Markdown and JSON ingestion."
  ],
  [
    "What is included in the Docs Hub (/docs)?",
    "The Docs Hub includes SEO/AEO/GEO MCP Server Guides, step-by-step How-To Guides (/docs/how-to), end-to-end engineering Tutorials (/docs/tutorials), and the Crawler Indexing Reference (/docs/crawlers-and-llms)."
  ],
  [
    "Are the API endpoints public?",
    "Yes. GET /api/v1/servers, GET /api/v1/global-servers, GET /api/v1/health, /catalog/servers.json, and /catalog/global-servers.json are publicly accessible without authentication."
  ],
  [
    "How can I filter only verified global MCP servers via API?",
    "Call GET /api/v1/global-servers?verified=verified&limit=500 to retrieve only entries backed by HTTP 200 repository + published package proofs and SHA-256 hashes."
  ],
  [
    "What Next.js version and SDK does the full-stack build use?",
    "The full-stack archive uses Next.js 16 App Router (Turbopack, cacheComponents: true, strict TypeScript), Drizzle ORM with PostgreSQL, and mcp-handler@^2."
  ],
  [
    "How do I run the live registry sync script locally?",
    "On Node 20.9+, run npm ci && npm run sync:global to fetch live entries from Official MCP Registry, PulseMCP, Glama, and GitHub."
  ],
  [
    "How does CERT-In 6-hour incident compliance apply to MCP gateways?",
    "MCP gateways operating in India synchronize clocks with NIC/NPL NTP servers, retain immutable audit logs for at least 180 days, and maintain forensic timelines to support 6-hour CERT-In reporting."
  ],
  [
    "What is the difference between AEO and GEO?",
    "AEO (Answer Engine Optimization) structures concise 40-60 word direct answers and FAQPage schemas for AI Overviews and answer boxes, while GEO (Generative Engine Optimization) provides machine-readable Markdown (/llms.txt) and verifiable primary-source citations for LLM retrieval."
  ],
  [
    "Can I submit my own MCP server to www.mcpserver.in?",
    "Yes. Visit /submit to review the verification requirements: an HTTP 200 public Git repository, an HTTP 200 published package (npm, PyPI, NuGet, or OCI), and a valid MCP 2026-07-28 manifest."
  ],
  [
    "Does www.mcpserver.in sell featured placements?",
    "No. Per our Editorial Policy (/editorial-policy), featured placements and verification badges cannot be purchased and depend strictly on reproducible technical evidence."
  ],
  [
    "How do I handle Aadhaar numbers safely in an MCP pipeline?",
    "Validate 12-digit candidates with the Verhoeff checksum algorithm and mask them at the asia-south1 edge before model inference or log storage."
  ],
  [
    "Where are the legal and trust pages located?",
    "All 24+ trust, company, and documentation pages\u2014including /about, /contact, /privacy, /terms, /cookies, /security, /dpa, /sla, and /urls\u2014are linked in the footer and indexed in /sitemap.xml."
  ],
  [
    "What is the current live data timestamp of this build?",
    "All registry counts, verification proofs, and sitemap timestamps are anchored to live data as of 12 December 2026."
  ]
];
