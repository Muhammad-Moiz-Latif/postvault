import { infiniteQueryOptions } from "@tanstack/react-query";
import type { OffsetPageResponse } from "../features/types";

// Builds the options for an infinite query over an offset-paginated endpoint
// (`{ data: { items, nextOffset } }`). Used by every list on the profile pages.
export function offsetInfiniteOptions<T>(
    queryKey: readonly unknown[],
    fetchPage: (offset: number) => Promise<OffsetPageResponse<T>>,
    options: { enabled?: boolean } = {}
) {
    return infiniteQueryOptions({
        queryKey,
        queryFn: ({ pageParam }) => fetchPage(pageParam),
        initialPageParam: 0,
        // `null` (no more pages) -> undefined tells TanStack Query to stop.
        getNextPageParam: (lastPage) => lastPage.data?.nextOffset ?? undefined,
        staleTime: 2 * 60 * 1000,
        enabled: options.enabled,
    });
}

// Flattens the pages of an offset infinite query into a single array.
export function flattenOffsetPages<T>(pages: OffsetPageResponse<T>[] | undefined): T[] {
    return pages?.flatMap((page) => page.data?.items ?? []) ?? [];
}
