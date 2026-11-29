import { useState } from "react";
import { useMyProfile } from "../queries/useMyProfile";
import { useMySavedPosts } from "../queries/useMySavedPosts";
import { useMyLikedPosts, useProfileFollowers, useProfileFollowings } from "../queries/useProfileLists";
import { flattenOffsetPages } from "../../../lib/pagination";
import { PeopleCollection, PostCollection } from "../components/ProfileCollections";
import { ProfileShell } from "../components/ProfileShell";
import { EmptyState, PageSkeleton } from "../../../components/PageKit";
import { useAuth } from "../../../context/authContext";

type TabType = "saved" | "liked" | "followers" | "followings";

export default function UserProfile() {
    const { auth } = useAuth();
    const { data: profileData, isLoading } = useMyProfile(auth.user_id);
    const [activeTab, setActiveTab] = useState<TabType>("saved");

    // Each tab loads (and paginates) its own list, only once it is opened.
    const savedQuery = useMySavedPosts(activeTab === "saved");
    const likedQuery = useMyLikedPosts(activeTab === "liked");
    const followersQuery = useProfileFollowers(auth.user_id, activeTab === "followers");
    const followingsQuery = useProfileFollowings(auth.user_id, activeTab === "followings");

    const profile = profileData?.data;

    if (isLoading) return <PageSkeleton />;

    if (!profile) {
        return <EmptyState title="Couldn't load your profile" description="Go back and try again." />;
    }

    const { counts } = profile;

    return (
        <ProfileShell
            profile={profile}
            active={activeTab}
            onTab={setActiveTab}
            tabs={[
                { id: "saved", label: "Saved", count: counts.savedPosts },
                { id: "liked", label: "Liked", count: counts.likedPosts },
                { id: "followers", label: "Followers", count: counts.followers },
                { id: "followings", label: "Following", count: counts.followings },
            ]}
        >
            {activeTab === "saved" && (
                <PostCollection
                    posts={flattenOffsetPages(savedQuery.data?.pages)}
                    hasNextPage={savedQuery.hasNextPage}
                    isFetchingNextPage={savedQuery.isFetchingNextPage}
                    fetchNextPage={savedQuery.fetchNextPage}
                    emptyTitle="Nothing saved yet"
                    emptyDescription="Bookmark a story and it will be waiting here."
                />
            )}

            {activeTab === "liked" && (
                <PostCollection
                    posts={flattenOffsetPages(likedQuery.data?.pages)}
                    hasNextPage={likedQuery.hasNextPage}
                    isFetchingNextPage={likedQuery.isFetchingNextPage}
                    fetchNextPage={likedQuery.fetchNextPage}
                    emptyTitle="No liked stories yet"
                    emptyDescription="Stories you like will collect here."
                />
            )}

            {activeTab === "followers" && (
                <PeopleCollection
                    people={flattenOffsetPages(followersQuery.data?.pages)}
                    dateLabel="Followed you"
                    hasNextPage={followersQuery.hasNextPage}
                    isFetchingNextPage={followersQuery.isFetchingNextPage}
                    fetchNextPage={followersQuery.fetchNextPage}
                    emptyTitle="No followers yet"
                    emptyDescription="Keep writing. The right readers will find you."
                />
            )}

            {activeTab === "followings" && (
                <PeopleCollection
                    people={flattenOffsetPages(followingsQuery.data?.pages)}
                    dateLabel="Following since"
                    hasNextPage={followingsQuery.hasNextPage}
                    isFetchingNextPage={followingsQuery.isFetchingNextPage}
                    fetchNextPage={followingsQuery.fetchNextPage}
                    emptyTitle="Not following anyone yet"
                    emptyDescription="Follow writers from their stories or profiles."
                />
            )}
        </ProfileShell>
    );
}
