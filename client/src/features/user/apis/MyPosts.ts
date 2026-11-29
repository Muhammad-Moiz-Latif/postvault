import { privateApi } from "../../../app/axios";
import type { MyPostsResponse } from "../../types";

export type MyPostsFilter = "ALL" | "DRAFT" | "PUBLISHED";

export async function MyPosts({ status, cursor }: { status: MyPostsFilter, cursor?: string }) {
    const response = await privateApi.get<MyPostsResponse>('/api/user/posts', {
        params: { status, cursor }
    });
    return response.data;
};
