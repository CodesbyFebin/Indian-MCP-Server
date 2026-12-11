import type { Metadata } from "next";
import { StaticPageView } from "@/components/static-page-view";
import { getStaticPageBySlug } from "@/lib/data/static-pages";

const pageMeta = getStaticPageBySlug("cert-in-policy");

export const metadata: Metadata = {
  title: pageMeta?.title ?? "cert-in-policy — MCPServer.in",
  description: pageMeta?.description ?? "MCPServer.in",
  alternates: { canonical: "/cert-in-policy" },
};

export default function Page() {
  return <StaticPageView slug="cert-in-policy" />;
}
