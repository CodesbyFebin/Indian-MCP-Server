import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("submit");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "submit — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  robots: { index: false, follow: true },
  alternates: { canonical: "/submit" },
};

export default function Page() {
  return <StaticPageView slug="submit" />;
}
