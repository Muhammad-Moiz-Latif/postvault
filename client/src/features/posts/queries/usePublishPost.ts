import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PublishPost } from "../apis/PublishPost";

export function usePublishPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: PublishPost,
        onError: (error) => {
            console.error(error);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-posts'] });
            queryClient.invalidateQueries({ queryKey: ['my-posts'] });
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        }
    });
}
