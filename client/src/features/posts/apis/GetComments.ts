import { privateApi } from "../../../app/axios";
import type { CommentsPageResponse } from "../../types";

export async function getComments(postId: string, offset: number) {
    const response = await privateApi.get<CommentsPageResponse>(`/api/post/${postId}/comments`, {
        params: { offset },
    });
    return response.data;
}
