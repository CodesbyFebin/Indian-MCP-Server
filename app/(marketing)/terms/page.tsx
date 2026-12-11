import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("terms");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "terms — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <StaticPageView slug="terms" />;
}
