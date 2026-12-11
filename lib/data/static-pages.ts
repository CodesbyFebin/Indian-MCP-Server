export interface StaticPageRecord {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  schemaType: "WebPage" | "AboutPage" | "ContactPage" | "TechArticle";
  updatedAt: string;
  sections: { heading: string; body: string[] }[];
}

export const STATIC_PAGES: StaticPageRecord[] = [
  {
    slug: "about",
    title: "About MCPServer.in — India & Global MCP Authority",
    eyebrow: "Company",
    description: "MCPServer.in is an India-region Model Context Protocol directory, SHA-256 evidence ledger, and hosting control plane pinned to asia-south1.",
    schemaType: "AboutPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Mission & Verification Standard",
        body: [
          "MCPServer.in indexes Model Context Protocol (MCP) servers across India DPIs and global registries. Every verified listing requires an HTTP 200 resolvable source repository and a live published package (npm, PyPI, NuGet, or OCI) hashed with SHA-256.",
          "Everything that has not passed automated repo and package verification is explicitly marked unverified."
        ],
      },
      {
        heading: "asia-south1 Residency",
        body: [
          "Our control plane, PostgreSQL audit logs, and Streamable HTTP endpoints operate in asia-south1 (Mumbai) with DPDP Act 2023 PII edge redaction."
        ],
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact Us — Support, Security & DPDP Grievance Officer",
    eyebrow: "Contact",
    description: "Reach the MCPServer.in engineering, security disclosure, and DPDP Act 2023 Grievance Officer teams in Kochi / Mumbai, India.",
    schemaType: "ContactPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Direct Channels",
        body: [
          "General & Registry Inquiries: hello@mcpserver.in",
          "Security & Vulnerability Disclosure: security@mcpserver.in",
          "DPDP Act 2023 Grievance Officer: grievance@mcpserver.in (Response SLA: 24 hours; statutory resolution within 7 days)."
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy (DPDP Act 2023 Compliant)",
    eyebrow: "Legal",
    description: "How MCPServer.in processes personal data in strict compliance with India's Digital Personal Data Protection Act, 2023.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Data Minimization & Edge Redaction",
        body: [
          "Public directory browsing, /llms.txt, and /catalog/*.json endpoints require zero authentication and set zero third-party advertising cookies.",
          "Aadhaar (Verhoeff-validated), PAN, and +91 mobile numbers are masked at the asia-south1 edge before any model inference or audit log persistence."
        ],
      },
      {
        heading: "Data Principal Rights",
        body: [
          "You may request access, correction, erasure, or consent withdrawal at grievance@mcpserver.in."
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    eyebrow: "Legal",
    description: "Terms governing use of the www.mcpserver.in directory, REST APIs, SHA-256 evidence ledger, and hosted MCP endpoints.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Acceptable Use & Rate Limits",
        body: [
          "Public REST endpoints (/api/v1/servers, /api/v1/global-servers) and machine-readable LLM endpoints (/llms.txt, /llms-full.txt, /catalog/*.json) are open for search crawlers and AI agents.",
          "Abusive scraping, credential stuffing, or unauthorized probing of third-party upstream servers is prohibited."
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie & Telemetry Policy",
    eyebrow: "Legal",
    description: "MCPServer.in uses strictly necessary HTTP-only session cookies for the tenant console and zero third-party ad trackers.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Zero Third-Party Ad Trackers",
        body: [
          "Public documentation, directory, and guide pages set no tracking cookies. Authenticated console routes use a single signed HTTP-only SameSite=Lax cookie."
        ],
      },
    ],
  },
  {
    slug: "security",
    title: "Security & Responsible Disclosure",
    eyebrow: "Trust",
    description: "Cryptographic verification, RFC 9728 OAuth 2.1 PKCE, mTLS, and vulnerability disclosure policy for MCPServer.in.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Protocol & Transport Hardening",
        body: [
          "All remote MCP endpoints enforce TLS 1.3, Streamable HTTP (MCP 2026-07-28), and RFC 9728 OAuth 2.1 PKCE metadata discovery.",
          "Report security issues to security@mcpserver.in with reproduction steps."
        ],
      },
    ],
  },
  {
    slug: "status",
    title: "System Status — asia-south1 & Registry Sync",
    eyebrow: "Operations",
    description: "Live operational status for MCPServer.in Mumbai (asia-south1) APIs, PostgreSQL ledger, and Official MCP Registry sync.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Health Endpoints",
        body: [
          "Primary API Health: GET /api/v1/health",
          "Registry Sync Pipeline: Verified 246 live Official MCP Registry entries with HTTP 200 repository + published package checks."
        ],
      },
    ],
  },
  {
    slug: "changelog",
    title: "Changelog — Platform & MCP 2026-07-28 Releases",
    eyebrow: "Updates",
    description: "Release history for www.mcpserver.in, including the Global Directory, SEO/AEO/GEO Guides, and live registry verification.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "2026-12-11 — Live Registry Sync, Global Directory & Docs Hub",
        body: [
          "Synced 3,911 unique entries from registry.modelcontextprotocol.io/v0.1/servers; verified 246 entries with HTTP 200 repos and published packages.",
          "Launched separate Global Directory, MCP Server Guides, and dedicated /docs hub."
        ],
      },
    ],
  },
  {
    slug: "submit",
    title: "Submit an MCP Server for Verification",
    eyebrow: "Registry",
    description: "Requirements to list and cryptographically verify an India or Global MCP server on www.mcpserver.in.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Verification Checklist",
        body: [
          "1. Publicly resolvable Git repository URL returning HTTP 200.",
          "2. Published package on npm, PyPI, NuGet, or OCI returning HTTP 200.",
          "3. Valid MCP 2026-07-28 tool manifest with explicit auth and PII classification."
        ],
      },
    ],
  },
  {
    slug: "editorial-policy",
    title: "Editorial & Independence Policy",
    eyebrow: "Trust",
    description: "Zero paid placement policy: server verification and rankings are strictly evidence-based.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "No Paid Placement",
        body: [
          "Featured listings and verification badges cannot be purchased. Every verification badge requires a reproducible SHA-256 proof."
        ],
      },
    ],
  },
  {
    slug: "dpa",
    title: "Data Processing Addendum (DPA)",
    eyebrow: "Legal",
    description: "Standard DPDP Act 2023 Data Processing Addendum for enterprise tenants running hosted MCP servers in asia-south1.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Sub-Processors & Localization",
        body: [
          "All tenant audit logs, encrypted credentials, and tool call traces remain pinned inside India (asia-south1)."
        ],
      },
    ],
  },
  {
    slug: "sla",
    title: "Service Level Agreement (SLA)",
    eyebrow: "Operations",
    description: "99.95% uptime commitment and latency budgets for managed asia-south1 MCP endpoints.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Availability & Credit Tiers",
        body: [
          "Managed Pro and Enterprise endpoints target 99.95% monthly availability with automated regional failover."
        ],
      },
    ],
  },
  {
    slug: "cert-in-policy",
    title: "CERT-In 6-Hour Incident Reporting Policy",
    eyebrow: "Compliance",
    description: "Alignment with CERT-In April 2022 directions for 180-day log retention and 6-hour cyber incident reporting.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "NTP Sync & Log Retention",
        body: [
          "All asia-south1 control plane nodes synchronize with NIC/NPL NTP servers and retain immutable audit logs for 180+ days."
        ],
      },
    ],
  },
  {
    slug: "open-source",
    title: "Open Source & Protocol Attributions",
    eyebrow: "Community",
    description: "Open-source licenses, MCP specification attributions, and community SDK acknowledgments.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Core Stack",
        body: [
          "Built with Next.js 16, Drizzle ORM, mcp-handler, and the Model Context Protocol (MIT / Apache-2.0)."
        ],
      },
    ],
  },
  {
    slug: "partners",
    title: "Ecosystem & Cloud Partners",
    eyebrow: "Company",
    description: "Cloud, DPI sandbox, and AI client integration partners working with MCPServer.in.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Partner Program",
        body: [
          "Contact partners@mcpserver.in to integrate verified sandbox endpoints or enterprise OAuth 2.1 gateways."
        ],
      },
    ],
  },
  {
    slug: "press",
    title: "Press & Media Kit",
    eyebrow: "Company",
    description: "Official brand guidelines, India MCP ecosystem statistics, and press contacts for MCPServer.in.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Media Inquiries",
        body: [
          "Press inquiries: press@mcpserver.in. Cite our annual State of India MCP 2026 report at /report/india-mcp-2026."
        ],
      },
    ],
  },
  {
    slug: "careers",
    title: "Careers at MCPServer.in",
    eyebrow: "Company",
    description: "Open roles in distributed systems, protocol security, and India DPI integrations.",
    schemaType: "WebPage",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Remote-First India Engineering",
        body: [
          "We hire systems engineers in Kochi, Bengaluru, Mumbai, and remote across India. Send your GitHub profile to careers@mcpserver.in."
        ],
      },
    ],
  },
  {
    slug: "api-docs",
    title: "REST API & Machine-Readable Endpoints",
    eyebrow: "Developers",
    description: "Complete reference for /api/v1/servers, /api/v1/global-servers, /api/v1/health, /llms.txt, and /catalog/*.json.",
    schemaType: "TechArticle",
    updatedAt: "2026-12-11",
    sections: [
      {
        heading: "Public Endpoints",
        body: [
          "GET /api/v1/servers — India MCP Directory (1,151+ servers)",
          "GET /api/v1/global-servers — Global MCP Directory (filterable by verified=verified)",
          "GET /api/v1/health — Control plane & database health",
          "GET /llms.txt & /llms-full.txt — LLM crawler discovery manifests"
        ],
      },
    ],
  },
];

export function getStaticPageBySlug(slug: string): StaticPageRecord | undefined {
  return STATIC_PAGES.find((p) => p.slug === slug);
}
