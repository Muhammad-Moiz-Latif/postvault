import { privateApi } from "../../../app/axios";
import type { LikedPostsResponse, PeopleResponse, ProfilePostsResponse } from "../../types";

// Every list on a profile is fetched a page at a time via ?offset=.

export async function ProfilePosts(userId: string, offset = 0) {
    const response = await privateApi.get<ProfilePostsResponse>(`/api/user/profile/${userId}/posts`, {
        params: { offset }
    });
    return response.data;
};

export async function ProfileFollowers(userId: string, offset = 0) {
    const response = await privateApi.get<PeopleResponse>(`/api/user/profile/${userId}/followers`, {
        params: { offset }
    });
    return response.data;
};

export async function ProfileFollowings(userId: string, offset = 0) {
    const response = await privateApi.get<PeopleResponse>(`/api/user/profile/${userId}/following`, {
        params: { offset }
    });
    return response.data;
};

export async function MyLikedPosts(offset = 0) {
    const response = await privateApi.get<LikedPostsResponse>('/api/user/liked-posts', {
        params: { offset }
    });
    return response.data;
};
