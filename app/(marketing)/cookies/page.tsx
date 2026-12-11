import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("cookies");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "cookies — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/cookies" },
};

export default function Page() {
  return <StaticPageView slug="cookies" />;
}
