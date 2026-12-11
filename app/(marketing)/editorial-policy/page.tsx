import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("editorial-policy");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "editorial-policy — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/editorial-policy" },
};

export default function Page() {
  return <StaticPageView slug="editorial-policy" />;
}
