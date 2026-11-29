import { useInfiniteQuery } from "@tanstack/react-query";
import { MySavedPosts } from "../apis/MySavedPosts";
import { offsetInfiniteOptions } from "../../../lib/pagination";

// Key matches what useSavePost invalidates, so saving / unsaving a post
// refreshes this list.
export function useMySavedPosts(enabled = true) {
    return useInfiniteQuery(offsetInfiniteOptions(
        ["saved-posts"],
        (offset) => MySavedPosts(offset),
        { enabled }
    ));
};
