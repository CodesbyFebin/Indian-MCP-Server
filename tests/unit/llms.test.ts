import { describe, expect, it } from "vitest";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  renderDocMarkdown,
  renderServerMarkdown,
} from "@/lib/llms/markdown";
import { servers } from "@/lib/data/servers";

describe("AI-retrieval llms.txt and raw markdown endpoints", () => {
  it("generates llms.txt with raw content.md links and catalog endpoints", () => {
    const txt = buildLlmsTxt();
    expect(txt).toContain("/llms-full.txt");
    expect(txt).toContain("/catalog/servers.json");
    expect(txt).toContain("/catalog/tools.json");
    expect(txt).toContain("/catalog/errors.json");
    expect(txt).toContain(`/llms.mdx/docs/server-${servers[0].slug}/content.md`);
  });

  it("renders raw markdown for any valid server slug and doc slug", () => {
    const srvMd = renderServerMarkdown(servers[0].slug);
    expect(srvMd).toContain(`# ${servers[0].title}`);
    expect(srvMd).toContain("## Tools");

    const docMd = renderDocMarkdown("dpdp");
    expect(docMd).toContain("DPDP Act 2023");
  });

  it("builds llms-full.txt corpus", () => {
    const full = buildLlmsFullTxt();
    expect(full.length).toBeGreaterThan(2000);
  });
});
