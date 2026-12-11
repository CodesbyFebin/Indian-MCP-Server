import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Incident draft workspace", description: "Published availability details are provided on the public status page.", robots: { index: false, follow: true }, alternates: { canonical: "/status/incident-drafts" } };

export default function Page() { return <div className="shell space-y-4 py-12"><h1 className="h1">Incident draft workspace</h1><p>Published availability details are provided on the public status page.</p><Link className="link-underline" href="/status">Open the public reference</Link></div>; }
