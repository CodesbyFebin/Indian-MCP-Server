import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "API documentation preview", description: "Use the published API reference for live endpoints and response formats.", robots: { index: false, follow: true }, alternates: { canonical: "/api-docs/preview" } };

export default function Page() { return <div className="shell space-y-4 py-12"><h1 className="h1">API documentation preview</h1><p>Use the published API reference for live endpoints and response formats.</p><Link className="link-underline" href="/api-docs">Open the public reference</Link></div>; }
