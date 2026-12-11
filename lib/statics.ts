import {
  categories,
  directoryStats,
  evidenceRecords,
  servers,
} from "@/lib/data/servers";
import {
  GLOBAL_CATEGORIES,
  GLOBAL_DIRECTORY_SOURCES,
  globalServers,
} from "@/lib/data/global-servers";
import { guides, guideTracks } from "@/lib/data/guides";
import {
  CLIENT_INTEGRATIONS,
  ENTERPRISE_CONTROLS,
  KEYWORD_BUCKETS,
  SDK_PATTERNS,
  SPEC_SECTIONS,
  TROUBLESHOOTING_QAS,
} from "@/lib/data/ecosystem";
import { STATIC_PAGES } from "@/lib/data/static-pages";
import { defaultProject, starters } from "@/lib/stdio/project";

export interface CategoryStatic {
  slug: string;
  name: string;
  serverCount: number;
  verifiedCount: number;
  toolCount: number;
}

export interface ProjectStatics {
  asOfDate: string;
  region: string;
  mcpSpec: string;
  totalIndiaServers: number;
  verifiedIndiaServers: number;
  verificationRatePct: number;
  totalTools: number;
  totalEvidenceRows: number;
  categoriesCount: number;
  monthlyInvocations: number;
  medianP50Ms: number;
  avgUptime30d: number;
  globalIndexedDisplay: string;
  globalCatalogEntries: number;
  globalRegistriesCount: number;
  globalCategoriesCount: number;
  guidesCount: number;
  guideTracksCount: number;
  staticPagesCount: number;
  clientIntegrationsCount: number;
  sdkPatternsCount: number;
  enterpriseControlsCount: number;
  specSectionsCount: number;
  keywordBucketsCount: number;
  troubleshootingQasCount: number;
  stdioStarterKindsCount: number;
  stdioDefaultToolsCount: number;
  liveModulesCount: number;
  categoryBreakdown: CategoryStatic[];
}

export function getProjectStatics(): ProjectStatics {
  const verifiedIndiaServers = directoryStats.verifiedServers;
  const totalIndiaServers = directoryStats.totalServers;
  const verificationRatePct =
    totalIndiaServers > 0
      ? Math.round((verifiedIndiaServers / totalIndiaServers) * 1000) / 10
      : 0;

  const categoryBreakdown: CategoryStatic[] = categories.map((cat) => {
    const inCat = servers.filter((s) => s.category === cat.slug);
    return {
      slug: cat.slug,
      name: cat.name,
      serverCount: inCat.length,
      verifiedCount: inCat.filter((s) => s.verified).length,
      toolCount: inCat.reduce((acc, s) => acc + s.tools.length, 0),
    };
  });

  return {
    asOfDate: "12 Dec 2026",
    region: process.env.TENANT_REGION ?? "asia-south1",
    mcpSpec: "2026-07-28",
    totalIndiaServers,
    verifiedIndiaServers,
    verificationRatePct,
    totalTools: directoryStats.totalTools,
    totalEvidenceRows: evidenceRecords.length,
    categoriesCount: categories.length,
    monthlyInvocations: directoryStats.monthlyInvocations,
    medianP50Ms: directoryStats.medianP50,
    avgUptime30d: directoryStats.avgUptime,
    globalIndexedDisplay: globalServers.length.toLocaleString("en-IN"),
    globalCatalogEntries: globalServers.length,
    globalRegistriesCount: GLOBAL_DIRECTORY_SOURCES.length,
    globalCategoriesCount: GLOBAL_CATEGORIES.length,
    guidesCount: guides.length,
    guideTracksCount: guideTracks.length,
    staticPagesCount: STATIC_PAGES.length,
    clientIntegrationsCount: CLIENT_INTEGRATIONS.length,
    sdkPatternsCount: SDK_PATTERNS.length,
    enterpriseControlsCount: ENTERPRISE_CONTROLS.length,
    specSectionsCount: SPEC_SECTIONS.length,
    keywordBucketsCount: KEYWORD_BUCKETS.length,
    troubleshootingQasCount: TROUBLESHOOTING_QAS.length,
    stdioStarterKindsCount: Object.keys(starters).length,
    stdioDefaultToolsCount: defaultProject.tools.length,
    liveModulesCount: 17,
    categoryBreakdown,
  };
}
