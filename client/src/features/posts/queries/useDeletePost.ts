import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DeletePost } from "../apis/DeletePost";

export function useDeletePost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: DeletePost,
        onSuccess: () => {
            // A deleted post can appear in the feed, in "my posts", in other
            // people's saved / liked lists, and in profile counts.
            queryClient.invalidateQueries({ queryKey: ["all-posts"] });
            queryClient.invalidateQueries({ queryKey: ["my-posts"] });
            queryClient.invalidateQueries({ queryKey: ["saved-posts"] });
            queryClient.invalidateQueries({ queryKey: ["liked-posts"] });
            queryClient.invalidateQueries({ queryKey: ["profile"] });
        }
    });
};
