import { useState } from "react";
import { useMyProfile } from "../queries/useMyProfile";
import { useProfileFollowers, useProfileFollowings, useProfilePosts } from "../queries/useProfileLists";
import { flattenOffsetPages } from "../../../lib/pagination";
import { PeopleCollection, PostCollection } from "../components/ProfileCollections";
import { useNavigate, useParams } from "react-router";
import {
    Users,
    FileText,
    CheckCircle2,
    Sparkles,
    Mail,
    CalendarDays,
    BookOpen,
    ArrowUpRight,
    UserPlus,
    UserCheck,
} from "lucide-react";

type TabType = "posts" | "followers" | "followings";

export default function PublicProfile() {
    const { userId } = useParams<{ userId: string }>();
    const { data: profileData, isLoading: isProfileLoading } = useMyProfile(userId || "");
    const [activeTab, setActiveTab] = useState<TabType>("posts");
    const navigate = useNavigate();

    // Each tab loads (and paginates) its own list, only once it is opened.
    const postsQuery = useProfilePosts(userId || "", activeTab === "posts");
    const followersQuery = useProfileFollowers(userId || "", activeTab === "followers");
    const followingsQuery = useProfileFollowings(userId || "", activeTab === "followings");

    const profile = profileData?.data;
    const publishedPosts = flattenOffsetPages(postsQuery.data?.pages);
    const followers = flattenOffsetPages(followersQuery.data?.pages);
    const followings = flattenOffsetPages(followingsQuery.data?.pages);

    if (isProfileLoading) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="relative mb-6">
                        <div className="absolute -inset-4 rounded-full bg-primary/10 blur-2xl animate-pulse" />

                        <div className="relative size-12 rounded-full border border-border bg-card flex items-center justify-center">
                            <div className="size-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        </div>
                    </div>

                    <p className="font-serif text-xl tracking-tight text-foreground">
                        Opening their journal
                    </p>

                    <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        Gathering profile...
                    </p>
                </div>
            </main>
        );
    }

    if (!profile) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <div className="mx-auto mb-6 size-14 rounded-full border border-border bg-card flex items-center justify-center">
                        <Sparkles
                            size={20}
                            className="text-primary"
                            strokeWidth={1.5}
                        />
                    </div>

                    <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-muted-foreground">
                        Profile unavailable
                    </p>

                    <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight">
                        This page is quiet.
                    </h2>

                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        We couldn't find the profile you're looking for.
                    </p>

                    <button
                        onClick={() => navigate(-1)}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        Go back
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </main>
        );
    }

    // Totals come from the server so they stay right however many pages are loaded.
    const stats = {
        posts: profile.counts.posts,
        followers: profile.counts.followers,
        followings: profile.counts.followings,
        totalLikes: profile.counts.totalLikes,
        totalComments: profile.counts.totalComments,
    };

    const memberSince = new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

    const tabs = [
        {
            id: "posts" as const,
            label: "Posts",
            count: stats.posts,
            icon: FileText,
        },
        {
            id: "followers" as const,
            label: "Followers",
            count: stats.followers,
            icon: Users,
        },
        {
            id: "followings" as const,
            label: "Following",
            count: stats.followings,
            icon: UserPlus,
        },
    ];

    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            {/* Ambient editorial treatment */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-56 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-3xl" />
                <div className="absolute top-[42rem] -left-48 size-96 rounded-full bg-primary/[0.02] blur-3xl" />
            </div>

            <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
                {/* =========================================================
                    PROFILE HEADER
                ========================================================= */}
                <section className="pt-8 sm:pt-12 lg:pt-16">
                    {/* Editorial label */}
                    <div className="flex items-center gap-3">
                        <span className="size-1.5 rounded-full bg-primary" />

                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary/80">
                            The Author
                        </span>

                        <span className="h-px w-10 bg-border" />
                    </div>

                    {/* Identity */}
                    <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                        <div className="min-w-0">
                            <div className="flex flex-col gap-7 sm:flex-row sm:items-end">
                                {/* Avatar */}
                                <div className="relative shrink-0">
                                    <div className="absolute -inset-2 rounded-full bg-primary/[0.035] blur-xl" />

                                    <img
                                        src={profile.img}
                                        alt={profile.username}
                                        className="relative size-28 rounded-full object-cover ring-1 ring-border/80 sm:size-32"
                                    />

                                    <div className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground shadow-sm">
                                        <Sparkles size={12} />
                                    </div>
                                </div>

                                {/* Name */}
                                <div className="pb-1">
                                    <h1 className="font-serif text-[3.2rem] font-semibold leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-[5.1rem]">
                                        {profile.username}
                                    </h1>

                                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays size={12} />
                                            Writing since {memberSince}
                                        </span>

                                        <span className="text-muted-foreground/35">
                                            ·
                                        </span>

                                        <span className="inline-flex items-center gap-1.5">
                                            <BookOpen size={12} />
                                            {stats.posts} stories published
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="mt-8 flex items-center gap-2 text-[11px] text-muted-foreground">
                                <Mail
                                    size={13}
                                    strokeWidth={1.5}
                                />

                                <span>{profile.email}</span>
                            </div>
                        </div>

                        {/* Follow button */}
                        <div className="flex lg:justify-end">
                            <button
                                className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                            >
                                {profile.followedbyme ? (
                                    <>
                                        <CheckCircle2 size={14} strokeWidth={1.5} />
                                        Following
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={14} strokeWidth={1.5} />
                                        Follow
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* =====================================================
                        STATS — editorial numbers rather than cards
                    ===================================================== */}
                    <div className="mt-12 border-y border-border/60">
                        <div className="grid grid-cols-2 sm:grid-cols-4">
                            {[
                                {
                                    value: stats.posts,
                                    label: "Stories",
                                },
                                {
                                    value: stats.followers,
                                    label: "Followers",
                                },
                                {
                                    value: stats.totalLikes,
                                    label: "Total likes",
                                },
                                {
                                    value: stats.totalComments,
                                    label: "Responses",
                                },
                            ].map((stat, index) => (
                                <div
                                    key={stat.label}
                                    className={`relative py-5 sm:py-6 ${index !== 0
                                        ? "border-l border-border/60"
                                        : ""
                                        }`}
                                >
                                    <div className="px-5 sm:px-7">
                                        <p className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                                            {stat.value}
                                        </p>

                                        <p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                                            {stat.label}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* =========================================================
                    CONTENT AREA
                ========================================================= */}
                <section className="grid grid-cols-1 gap-14 pb-28 pt-14 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-20 lg:pt-16">
                    <div className="min-w-0">
                        {/* Tabs */}
                        <nav className="border-b border-border/60">
                            <div className="flex items-center gap-7 overflow-x-auto overflow-y-hidden scrollbar-none">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeTab === tab.id;

                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() =>
                                                setActiveTab(tab.id)
                                            }
                                            className={`group relative flex shrink-0 items-center gap-2 pb-4 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${active
                                                ? "text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            <Icon
                                                size={13}
                                                strokeWidth={1.5}
                                                className={
                                                    active
                                                        ? "text-primary"
                                                        : "text-muted-foreground/50 group-hover:text-primary"
                                                }
                                            />

                                            {tab.label}

                                            <span className="font-mono text-[9px] text-muted-foreground/50">
                                                {tab.count
                                                    .toString()
                                                    .padStart(2, "0")}
                                            </span>

                                            {active && (
                                                <span className="absolute inset-x-0 -bottom-px h-px bg-primary" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </nav>

                        {/* =================================================
                            TAB CONTENT
                        ================================================= */}
                        <div className="mt-1">
                            {/* POSTS */}
                            {activeTab === "posts" && (
                                <PostCollection
                                    emptyIcon={
                                        <FileText
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    eyebrow="Their work"
                                    title="Published stories"
                                    description="Stories shared with the world."
                                    emptyTitle="No posts yet."
                                    emptyDescription={`${profile.username} hasn't published any stories yet. Check back soon!`}
                                    posts={publishedPosts}
                                    hasNextPage={postsQuery.hasNextPage}
                                    isFetchingNextPage={postsQuery.isFetchingNextPage}
                                    fetchNextPage={postsQuery.fetchNextPage}
                                    onNavigate={navigate}
                                    formatDate={formatDate}
                                    dateKey="publishedAt"
                                    showAuthor
                                    author={profile}
                                />
                            )}

                            {/* FOLLOWERS */}
                            {activeTab === "followers" && (
                                <PeopleCollection
                                    eyebrow="Their audience"
                                    title="Followers"
                                    description="People who follow their journey."
                                    emptyIcon={
                                        <Users
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    emptyTitle="No followers yet."
                                    emptyDescription={`${profile.username} hasn't been followed yet.`}
                                    people={followers}
                                    hasNextPage={followersQuery.hasNextPage}
                                    isFetchingNextPage={followersQuery.isFetchingNextPage}
                                    fetchNextPage={followersQuery.fetchNextPage}
                                    navigate={navigate}
                                    dateLabel="Followed"
                                />
                            )}

                            {/* FOLLOWING */}
                            {activeTab === "followings" && (
                                <PeopleCollection
                                    eyebrow="Their circle"
                                    title="Following"
                                    description="Writers they follow."
                                    emptyIcon={
                                        <UserCheck
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    emptyTitle="Not following anyone yet."
                                    emptyDescription={`${profile.username} isn't following anyone yet.`}
                                    people={followings}
                                    hasNextPage={followingsQuery.hasNextPage}
                                    isFetchingNextPage={followingsQuery.isFetchingNextPage}
                                    fetchNextPage={followingsQuery.fetchNextPage}
                                    navigate={navigate}
                                    dateLabel="Following since"
                                />
                            )}
                        </div>
                    </div>

                    {/* =====================================================
                        SIDEBAR — small editorial identity panel
                    ===================================================== */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-24">
                            <div className="pt-5">
                                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                                    About this writer
                                </p>

                                <p className="mt-4 font-serif text-xl leading-[1.25] tracking-tight">
                                    A personal archive of things worth remembering.
                                </p>

                                <div className="mt-7 space-y-4 border-t border-border/60 pt-5">
                                    <div>
                                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                                            Member
                                        </p>

                                        <p className="mt-1.5 text-xs text-foreground">
                                            Since {memberSince}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                                            Writing activity
                                        </p>

                                        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                                            {stats.posts} stories · {stats.totalLikes} likes
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex items-center gap-3">
                                    <span className="h-px w-8 bg-primary/40" />
                                    <Sparkles
                                        size={12}
                                        className="text-primary/50"
                                    />
                                    <span className="h-px flex-1 bg-border" />
                                </div>

                                <p className="mt-5 text-[10px] leading-5 text-muted-foreground">
                                    Every story is a conversation waiting to happen.
                                </p>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>
        </main>
    );
}
