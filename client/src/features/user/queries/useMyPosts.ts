import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { MyPosts, type MyPostsFilter } from "../apis/MyPosts";

// One cache entry per filter ("my-posts" prefix is what mutations invalidate).
// Filtering happens on the server, so switching tabs never needs every post.
export function useMyPosts(status: MyPostsFilter = "ALL") {
    return useInfiniteQuery({
        queryKey: ["my-posts", status],
        queryFn: ({ pageParam }) => MyPosts({ status, cursor: pageParam }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) => lastPage.data?.nextCursor ?? undefined,
        // Keep showing the previous tab's posts while the next one loads.
        placeholderData: keepPreviousData,
        staleTime: 2 * 60 * 1000
    });
};
