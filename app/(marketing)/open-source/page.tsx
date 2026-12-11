import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("open-source");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "open-source — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/open-source" },
};

export default function Page() {
  return <StaticPageView slug="open-source" />;
}
