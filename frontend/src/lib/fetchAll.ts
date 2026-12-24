import { MAX_PAGE_SIZE } from "@/api/client";

/**
 * Lists have no total count, so keep asking for pages of 100 until one comes back short.
 * `stop` lets callers end early once they have found what they need.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number, limit: number) => Promise<T[]>,
  { maxPages = 20, stop }: { maxPages?: number; stop?: (items: T[]) => boolean } = {},
): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const items = await fetchPage(page, MAX_PAGE_SIZE);
    out.push(...items);
    if (stop?.(items) || items.length < MAX_PAGE_SIZE) break;
  }
  return out;
}

export function nextPageParam(limit: number) {
  return (last: unknown[], all: unknown[][]) => (last.length < limit ? undefined : all.length + 1);
}
