import { useState } from "react";
import { useParams } from "react-router";
import { Loader2 } from "lucide-react";
import { useMyProfile } from "../queries/useMyProfile";
import { useProfileFollowers, useProfileFollowings, useProfilePosts } from "../queries/useProfileLists";
import { useFollowProfile } from "../queries/useFollowProfile";
import { flattenOffsetPages } from "../../../lib/pagination";
import { PeopleCollection, PostCollection } from "../components/ProfileCollections";
import { ProfileShell } from "../components/ProfileShell";
import { EmptyState, PageSkeleton } from "../../../components/PageKit";
import { useAuth } from "../../../context/authContext";

type TabType = "posts" | "followers" | "followings";

export default function PublicProfile() {
    const { userId = "" } = useParams<{ userId: string }>();
    const { auth } = useAuth();
    const { data: profileData, isLoading } = useMyProfile(userId);
    const { mutate: follow, isPending: following } = useFollowProfile();
    const [activeTab, setActiveTab] = useState<TabType>("posts");

    // Each tab loads (and paginates) its own list, only once it is opened.
    const postsQuery = useProfilePosts(userId, activeTab === "posts");
    const followersQuery = useProfileFollowers(userId, activeTab === "followers");
    const followingsQuery = useProfileFollowings(userId, activeTab === "followings");

    const profile = profileData?.data;

    if (isLoading) return <PageSkeleton />;

    if (!profile) {
        return <EmptyState title="Profile not found" description="This account may no longer exist." />;
    }

    const { counts } = profile;
    const isMe = auth.user_id === profile.id;

    return (
        <ProfileShell
            profile={profile}
            active={activeTab}
            onTab={setActiveTab}
            action={
                !isMe && (
                    <button
                        onClick={() => follow(profile.id)}
                        disabled={following}
                        className={`inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-150 disabled:opacity-60 ${profile.followedbyme
                            ? "border border-primary/30 bg-accent text-foreground"
                            : "bg-foreground text-background hover:bg-foreground/88"
                            }`}
                    >
                        {following && <Loader2 size={14} className="animate-spin" aria-hidden />}
                        {profile.followedbyme ? "Following" : "Follow"}
                    </button>
                )
            }
            tabs={[
                { id: "posts", label: "Stories", count: counts.posts },
                { id: "followers", label: "Followers", count: counts.followers },
                { id: "followings", label: "Following", count: counts.followings },
            ]}
        >
            {activeTab === "posts" && (
                <PostCollection
                    posts={flattenOffsetPages(postsQuery.data?.pages)}
                    author={{ id: profile.id, username: profile.username, img: profile.img }}
                    hasNextPage={postsQuery.hasNextPage}
                    isFetchingNextPage={postsQuery.isFetchingNextPage}
                    fetchNextPage={postsQuery.fetchNextPage}
                    emptyTitle="No stories yet"
                    emptyDescription={`${profile.username} hasn't published anything yet.`}
                />
            )}

            {activeTab === "followers" && (
                <PeopleCollection
                    people={flattenOffsetPages(followersQuery.data?.pages)}
                    dateLabel="Followed"
                    hasNextPage={followersQuery.hasNextPage}
                    isFetchingNextPage={followersQuery.isFetchingNextPage}
                    fetchNextPage={followersQuery.fetchNextPage}
                    emptyTitle="No followers yet"
                    emptyDescription={`${profile.username} hasn't been followed yet.`}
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
                    emptyDescription={`${profile.username} isn't following anyone yet.`}
                />
            )}
        </ProfileShell>
    );
}
