import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { siteUrl } from "@/lib/env";

const bebasNeue = localFont({
  src: "./fonts/bebas-neue-400.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

const oswald = localFont({
  src: "./fonts/oswald-wght.woff2",
  variable: "--font-heading",
  preload: false,
  weight: "300 700",
  display: "swap",
});

const archivo = localFont({
  src: "./fonts/archivo-wght.woff2",
  variable: "--font-sans",
  weight: "400 800",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-wght.woff2",
  variable: "--font-mono",
  weight: "400 700",
  preload: false,
  display: "swap",
});

const base = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: {
    default: "MCPServer.in — India-Region MCP Directory, Evidence Ledger & Control Plane",
    template: "%s · MCPServer.in",
  },
  description:
    "India-region MCP directory, append-only SHA-256 evidence ledger, DPDP Act 2023 edge redaction, STDIO Workspace, and asia-south1 hosting control plane.",
  applicationName: "MCPServer.in",
  authors: [{ name: "MCPServer.in", url: base }],
  creator: "MCPServer.in",
  publisher: "MCPServer.in",
  keywords: [
    "MCP",
    "Model Context Protocol",
    "MCP server",
    "India MCP directory",
    "STDIO Workspace",
    "UPI MCP",
    "DPDP compliance",
    "ABDM MCP",
    "agent tools",
    "asia-south1",
  ],
  alternates: { types: { "text/plain": "/llms.txt" } },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: base,
    siteName: "MCPServer.in",
    title: "MCPServer.in — India-Region MCP Forge",
    description:
      "Verified India-region MCP servers, append-only SHA-256 evidence ledger, DPDP edge redaction, STDIO Workspace, and asia-south1 control plane.",
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "MCPServer.in" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MCPServer.in — India-Region MCP Forge",
    description:
      "Verified MCP servers for India, STDIO Workspace builder, evidence-backed claims, and a DPDP-aligned control plane.",
    images: ["/og/default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MCPServer.in",
  url: base,
  description:
    "India-region MCP server directory, evidence ledger, STDIO Workspace, and hosting control plane.",
  address: { "@type": "PostalAddress", addressCountry: "IN", addressRegion: "Kerala" },
  sameAs: ["https://github.com/CodesbyFebin/Indian-MCP-Server"],
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "MCPServer.in",
  url: base,
  potentialAction: {
    "@type": "SearchAction",
    target: `${base}/servers?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="dark" suppressHydrationWarning>
      <body
        className={`${bebasNeue.variable} ${oswald.variable} ${archivo.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <div className="grain" aria-hidden="true" />
        <ThemeProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([orgJsonLd, siteJsonLd]) }}
        />
      </body>
    </html>
  );
}
