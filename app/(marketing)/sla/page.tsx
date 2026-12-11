import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("sla");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "sla — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/sla" },
};

export default function Page() {
  return <StaticPageView slug="sla" />;
}
