import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("careers");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "careers — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/careers" },
};

export default function Page() {
  return <StaticPageView slug="careers" />;
}
