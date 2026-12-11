import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("api-docs");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "api-docs — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/api-docs" },
};

export default function Page() {
  return <StaticPageView slug="api-docs" />;
}
