import { privateApi } from "../../../app/axios";
import type { AllPostsResponse } from "../../types";

export async function AllPosts({ pageParam, tag }: { pageParam: string | undefined, tag?: string }) {
    const response = await privateApi.get<AllPostsResponse>('/api/post/all-posts', {
        params: {
            cursor: pageParam,
            tag
        }
    });
    return response.data;
};