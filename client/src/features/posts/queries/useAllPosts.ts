import { infiniteQueryOptions, useInfiniteQuery } from "@tanstack/react-query";
import { AllPosts } from "../apis/AllPosts";

// `tag` filters the feed on the server (tag page). It is part of the key, and
// every key still starts with "all-posts", so invalidating the feed covers both.
export function allPostsQueryOptions(tag?: string) {
    return infiniteQueryOptions({
        queryKey: ['all-posts', tag ?? null],
        queryFn: ({ pageParam }) => AllPosts({ pageParam, tag }),
        initialPageParam: undefined as string | undefined, //the first request which will have no cursor
        getNextPageParam: (lastPage) => {
            return lastPage.data?.nextCursor
        },
        staleTime: 2 * 60 * 1000
    })
}


export function useAllPosts(tag?: string) {
    return useInfiniteQuery(allPostsQueryOptions(tag));
};
