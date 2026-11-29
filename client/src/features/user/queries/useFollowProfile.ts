import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FollowUser } from "../apis/FollowUser";

// Follow / unfollow from a profile page. Refreshes every profile (counts, the
// follower lists, the Follow button) and the post caches that carry followedbyme.
export function useFollowProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: FollowUser,
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["profile"] });
            queryClient.invalidateQueries({ queryKey: ["post"] });
        },
    });
}
