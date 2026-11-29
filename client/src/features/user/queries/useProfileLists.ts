import { useInfiniteQuery } from "@tanstack/react-query";
import { offsetInfiniteOptions } from "../../../lib/pagination";
import { MyLikedPosts, ProfileFollowers, ProfileFollowings, ProfilePosts } from "../apis/profileLists";

// All keys start with "profile" (or are invalidated alongside it), so following
// someone or deleting a post refreshes the relevant lists too.

export function useProfilePosts(userId: string, enabled = true) {
    return useInfiniteQuery(offsetInfiniteOptions(
        ["profile", userId, "posts"],
        (offset) => ProfilePosts(userId, offset),
        { enabled: enabled && !!userId }
    ));
};

export function useProfileFollowers(userId: string, enabled = true) {
    return useInfiniteQuery(offsetInfiniteOptions(
        ["profile", userId, "followers"],
        (offset) => ProfileFollowers(userId, offset),
        { enabled: enabled && !!userId }
    ));
};

export function useProfileFollowings(userId: string, enabled = true) {
    return useInfiniteQuery(offsetInfiniteOptions(
        ["profile", userId, "followings"],
        (offset) => ProfileFollowings(userId, offset),
        { enabled: enabled && !!userId }
    ));
};

export function useMyLikedPosts(enabled = true) {
    return useInfiniteQuery(offsetInfiniteOptions(
        ["liked-posts"],
        (offset) => MyLikedPosts(offset),
        { enabled }
    ));
};
