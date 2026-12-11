import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("privacy");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "privacy — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <StaticPageView slug="privacy" />;
}
