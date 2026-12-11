import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("dpa");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "dpa — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/dpa" },
};

export default function Page() {
  return <StaticPageView slug="dpa" />;
}
