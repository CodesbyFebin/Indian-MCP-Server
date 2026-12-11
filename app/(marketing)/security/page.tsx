import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("security");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "security — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return <StaticPageView slug="security" />;
}
