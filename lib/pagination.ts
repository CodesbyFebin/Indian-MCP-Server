export type QueryParams = Record<string, string | string[] | undefined>;

export function queryValue(params: QueryParams, key: string) {
  const entry = params[key];
  return typeof entry === "string" ? entry.slice(0, 120) : "";
}

export function pageNumber(params: QueryParams) {
  const page = Number(queryValue(params, "page"));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function pageHref(path: string, params: QueryParams, page: number) {
  const query = new URLSearchParams();
  for (const key of Object.keys(params)) {
    const value = queryValue(params, key);
    if (key !== "page" && value) query.set(key, value);
  }
  if (page > 1) query.set("page", String(page));
  return query.size ? `${path}?${query}` : path;
}
