import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("changelog");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "changelog — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/changelog" },
};

export default function Page() {
  return <StaticPageView slug="changelog" />;
}
