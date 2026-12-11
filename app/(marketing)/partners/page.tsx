import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("partners");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "partners — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/partners" },
};

export default function Page() {
  return <StaticPageView slug="partners" />;
}
