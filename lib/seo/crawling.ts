export const utilityNoindex = ["/submit", "/submit/thank-you", "/status/incident-drafts", "/api-docs/preview"];
export const crawlerNames = [
  "*", "Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot",
  "anthropic-ai", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Amazonbot", "Meta-ExternalAgent",
];

export function markdownUrl(slug: string) {
  return `/llms.mdx/docs/${slug}/content.md`;
}
