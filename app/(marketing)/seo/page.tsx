import type { Metadata } from "next";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { DOCS_DISCOVERY } from "@/lib/docs-hub";
import { markdownUrl } from "@/lib/seo/crawling";
import { siteUrl } from "@/lib/env";

const title = "Search and AI discovery";
const description = "Find crawlable pages, canonical URLs, Markdown references, and live catalog schemas for MCPServer.in.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/seo", types: { "text/markdown": markdownUrl("seo") } },
  openGraph: { title, description, url: "/seo", images: [{ url: "/og/default.png", alt: "MCPServer.in directory and developer workspace" }] },
};

const audit = [
  ["Titles, descriptions and heading hierarchy", "/urls", "Inspect each page’s title and description, then check that its H2 and H3 headings follow the main H1."],
  ["Indexing and noindex", "/robots.txt", "Crawler groups can access public docs. Submission and draft pages carry noindex and stay out of the sitemap."],
  ["Sitemap, canonicals and slugs", "/sitemap.xml", "The sitemap lists canonical HTTPS URLs. The URL index groups pages by purpose."],
  ["Internal links and broken links", "/urls", "The release link check follows same-origin links on the public documentation and policy pages."],
  ["Image compression, alt text and Open Graph", "/og/default.png", "Social preview PNGs are compressed. Open Graph supplies a text description for the card."],
  ["Structured data", "/docs", "Inspect the JSON-LD in the page source and validate it against Schema.org."],
  ["Mobile responsiveness", "/stdio-workspace", "The workspace and directory are exercised in the mobile browser suite."],
  ["Core Web Vitals", "https://pagespeed.web.dev/", "Measure LCP, INP and CLS on the deployed host. Field results depend on real traffic."],
  ["HTTPS", "/", "Check the live certificate and HTTP-to-HTTPS redirect on the production domain."],
  ["Search Console", "https://search.google.com/search-console", "Verify the site property before submitting the sitemap and reading coverage."],
  ["Backlink strategy", "/editorial-policy", "Publish reproducible setup instructions and share them with maintainers, client communities and registry editors."],
] as const;

export default function SeoPage() {
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url: new URL("/seo", siteUrl()).href };
  return (
    <div className="shell space-y-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="space-y-3">
        <h1 className="h1">{title}</h1>
        <p className="lede">{description}</p>
        <CopyMarkdownButton markdownUrl={markdownUrl("seo")} />
      </header>
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Discovery endpoints</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {DOCS_DISCOVERY.map(({ href, name, description }) => <li key={href}><a className="link-underline" href={href}>{name}</a><p className="text-sm">{description}</p></li>)}
        </ul>
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">SEO audit checklist</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {audit.map(([label, href, detail]) => (
            <div key={label}>
              <dt><a className="link-underline font-semibold" href={href}>{label}</a></dt>
              <dd className="mt-1 text-sm">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
