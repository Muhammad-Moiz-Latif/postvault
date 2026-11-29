import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { LikeUnlikeComment } from "../apis/LikeUnlikeComment";
import type { CommentsinDetailedPost, CommentsPageResponse } from "../../types";
import { commentsKey } from "./useComments";


export function useReactToComment(postId: string) {
    const queryClient = useQueryClient();
    const key = commentsKey(postId);

    return useMutation({
        mutationFn: LikeUnlikeComment,

        onMutate: async (commentId: string) => {
            // Cancel any outgoing queries to prevent them from overwriting the optimistic update
            await queryClient.cancelQueries({ queryKey: key });

            const previousValue = queryClient.getQueryData(key);

            // Toggle the like on the matching comment, however deep in a thread it sits.
            const toggle = (comments: CommentsinDetailedPost[]): CommentsinDetailedPost[] =>
                comments.map((comment) => {
                    if (comment.id === commentId) {
                        return {
                            ...comment,
                            likes: comment.likedByMe ? comment.likes - 1 : comment.likes + 1,
                            likedByMe: !comment.likedByMe,
                        };
                    }

                    if (comment.replies?.length) {
                        return { ...comment, replies: toggle(comment.replies) };
                    }

                    return comment;
                });

            queryClient.setQueryData(key, (old: InfiniteData<CommentsPageResponse> | undefined) => {
                if (!old) return old;

                return {
                    ...old,
                    pages: old.pages.map((page) =>
                        page.data ? { ...page, data: { ...page.data, items: toggle(page.data.items) } } : page
                    ),
                };
            });

            return { previousValue };
        },

        onError: (_err, _vars, context) => {
            if (context?.previousValue) {
                queryClient.setQueryData(key, context.previousValue);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key });
        },
    });
}
