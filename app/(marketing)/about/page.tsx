import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("about");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "about — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <StaticPageView slug="about" />;
}
