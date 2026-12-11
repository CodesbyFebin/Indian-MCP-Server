import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("status");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "status — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/status" },
};

export default function Page() {
  return <StaticPageView slug="status" />;
}
