import { useInfiniteQuery } from "@tanstack/react-query";
import { getComments } from "../apis/GetComments";
import { flattenOffsetPages, offsetInfiniteOptions } from "../../../lib/pagination";

export const commentsKey = (postId: string) => ["post-comments", postId] as const;

// Top-level comments, a page at a time (newest first). Replies come with their parent.
export function useComments(postId: string) {
    const query = useInfiniteQuery(
        offsetInfiniteOptions(commentsKey(postId), (offset) => getComments(postId, offset), {
            enabled: !!postId,
        })
    );

    return { ...query, comments: flattenOffsetPages(query.data?.pages) };
}
