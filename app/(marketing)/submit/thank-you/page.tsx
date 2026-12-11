import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Submission status", description: "This page does not record a submission. Use the submission instructions to send your listing for review.", robots: { index: false, follow: true }, alternates: { canonical: "/submit/thank-you" } };

export default function Page() { return <div className="shell space-y-4 py-12"><h1 className="h1">Submission status</h1><p>This page does not record a submission. Use the submission instructions to send your listing for review.</p><Link className="link-underline" href="/submit">Open the public reference</Link></div>; }
