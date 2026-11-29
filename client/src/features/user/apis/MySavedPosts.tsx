import { privateApi } from "../../../app/axios";
import type { MySavedPostsResponse } from "../../types";

export async function MySavedPosts(offset = 0) {
    const response = await privateApi.get<MySavedPostsResponse>('/api/post/get-saved-posts', {
        params: { offset }
    });
    return response.data;
};
