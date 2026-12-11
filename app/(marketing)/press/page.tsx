import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("press");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "press — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/press" },
};

export default function Page() {
  return <StaticPageView slug="press" />;
}
