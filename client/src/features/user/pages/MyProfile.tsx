import { useState } from "react";
import { useMyProfile } from "../queries/useMyProfile";
import { useMySavedPosts } from "../queries/useMySavedPosts";
import { useNavigate } from "react-router";
import {
    Heart,
    Users,
    Bookmark,
    Share2,
    Mail,
    Sparkles,
    ArrowUpRight,
    BookOpen,
    UserPlus,
    UserCheck,
    CalendarDays,
} from "lucide-react";
import { useAuth } from "../../../context/authContext";

type TabType = "saved" | "liked" | "followers" | "followings";

export default function UserProfile() {
    const { auth } = useAuth();
    const {
        data: profileData,
        isLoading: isProfileLoading,
    } = useMyProfile(auth.user_id);

    const { data: savedPostsData } = useMySavedPosts();

    const [activeTab, setActiveTab] = useState<TabType>("saved");

    const navigate = useNavigate();

    const profile = profileData?.data;
    const savedPosts = savedPostsData?.data ?? [];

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
                        Opening your journal
                    </p>

                    <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        Gathering your profile...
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

    const stats = {
        saved: savedPosts.length,
        liked: profile.liked_posts?.length ?? 0,
        followers: profile.followers?.length ?? 0,
        followings: profile.followings?.length ?? 0,
    };

    const tabs = [
        {
            id: "saved" as const,
            label: "Saved",
            count: stats.saved,
            icon: Bookmark,
        },
        {
            id: "liked" as const,
            label: "Liked",
            count: stats.liked,
            icon: Heart,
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

    const memberSince = new Date(profile.createdAt).toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric",
        }
    );

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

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
                                            {stats.saved + stats.liked} saved moments
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Email / subtle contact */}
                            <div className="mt-8 flex items-center gap-2 text-[11px] text-muted-foreground">
                                <Mail
                                    size={13}
                                    strokeWidth={1.5}
                                />

                                <span>{profile.email}</span>
                            </div>
                        </div>

                        {/* Profile action */}
                        <div className="flex lg:justify-end">
                            <button
                                onClick={() => {
                                    if (
                                        typeof navigator !== "undefined" &&
                                        navigator.share
                                    ) {
                                        navigator.share({
                                            title: `${profile.username}'s profile`,
                                            url: window.location.href,
                                        });
                                    }
                                }}
                                className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                            >
                                <Share2
                                    size={14}
                                    strokeWidth={1.5}
                                />

                                Share profile

                                <ArrowUpRight
                                    size={13}
                                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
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
                                    value: stats.saved,
                                    label: "Saved stories",
                                },
                                {
                                    value: stats.liked,
                                    label: "Liked stories",
                                },
                                {
                                    value: stats.followers,
                                    label: "Followers",
                                },
                                {
                                    value: stats.followings,
                                    label: "Following",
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
                            {/* SAVED */}
                            {activeTab === "saved" && (
                                <PostCollection
                                    emptyIcon={
                                        <Bookmark
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    eyebrow="Your shelf"
                                    title="Saved stories"
                                    description="Ideas you wanted to keep close."
                                    emptyTitle="Nothing saved yet."
                                    emptyDescription="When a story catches your attention, save it here and return whenever you're ready."
                                    posts={savedPosts}
                                    onNavigate={navigate}
                                    formatDate={formatDate}
                                    dateKey="publishedAt"
                                    showAuthor
                                />
                            )}

                            {/* LIKED */}
                            {activeTab === "liked" && (
                                <PostCollection
                                    emptyIcon={
                                        <Heart
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    eyebrow="Your reactions"
                                    title="Liked stories"
                                    description="Stories that made you stop and feel something."
                                    emptyTitle="No liked stories yet."
                                    emptyDescription="When something resonates, your appreciation will live here."
                                    posts={profile.liked_posts ?? []}
                                    onNavigate={navigate}
                                    formatDate={formatDate}
                                    dateKey="likedAt"
                                    showAuthor={false}
                                    liked
                                />
                            )}

                            {/* FOLLOWERS */}
                            {activeTab === "followers" && (
                                <PeopleCollection
                                    eyebrow="Your audience"
                                    title="Followers"
                                    description="People who chose to follow your journey."
                                    emptyIcon={
                                        <Users
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    emptyTitle="No followers yet."
                                    emptyDescription="Keep writing. The right readers will find you."
                                    people={profile.followers ?? []}
                                    navigate={navigate}
                                    dateLabel="Followed"
                                />
                            )}

                            {/* FOLLOWING */}
                            {activeTab === "followings" && (
                                <PeopleCollection
                                    eyebrow="Your circle"
                                    title="Following"
                                    description="Writers and minds you're keeping an eye on."
                                    emptyIcon={
                                        <UserCheck
                                            size={20}
                                            strokeWidth={1.5}
                                        />
                                    }
                                    emptyTitle="You're following no one yet."
                                    emptyDescription="Discover writers whose ideas are worth returning to."
                                    people={profile.followings ?? []}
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
                                    About this reader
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
                                            Reading activity
                                        </p>

                                        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                                            {stats.saved} saved ·{" "}
                                            {stats.liked} liked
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
                                    Good stories deserve somewhere to live.
                                </p>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>
        </main>
    );
}

/* ================================================================
   POST COLLECTION
================================================================ */

function PostCollection({
    eyebrow,
    title,
    description,
    emptyIcon,
    emptyTitle,
    emptyDescription,
    posts,
    onNavigate,
    formatDate,
    dateKey,
    showAuthor,
    liked = false,
}: any) {
    if (!posts || posts.length === 0) {
        return (
            <div className="border-b border-border/60 py-24 text-center sm:py-28">
                <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                    {emptyIcon}
                </div>

                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-muted-foreground">
                    {eyebrow}
                </p>

                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
                    {emptyTitle}
                </h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                    {emptyDescription}
                </p>
            </div>
        );
    }

    return (
        <section>
            <div className="flex flex-col justify-between gap-4 border-b border-border/60 py-7 sm:flex-row sm:items-end">
                <div>
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                        {eyebrow}
                    </p>

                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                        {title}
                    </h2>
                </div>

                <p className="max-w-xs text-xs leading-5 text-muted-foreground sm:text-right">
                    {description}
                </p>
            </div>

            <div className="divide-y divide-border/60">
                {posts.map((post: any) => (
                    <article
                        key={post.id}
                        onClick={() =>
                            onNavigate(`/app/${post.id}`)
                        }
                        className="group relative cursor-pointer py-7 sm:py-8"
                    >
                        <div className="absolute inset-y-3 -inset-x-4 -z-10 rounded-2xl bg-primary/[0.025] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        <div className="flex gap-5 sm:gap-8">
                            <div className="min-w-0 flex-1">
                                {showAuthor && post.author && (
                                    <div className="mb-3 flex items-center gap-2">
                                        <img
                                            src={post.author.img}
                                            alt={post.author.username}
                                            className="size-6 rounded-full object-cover ring-1 ring-border"
                                        />

                                        <span className="text-[10px] font-semibold text-foreground">
                                            {post.author.username}
                                        </span>

                                        <span className="text-muted-foreground/35">
                                            ·
                                        </span>

                                        <span className="text-[9px] font-mono text-muted-foreground">
                                            {formatDate(
                                                post[dateKey]
                                            )}
                                        </span>
                                    </div>
                                )}

                                {!showAuthor && (
                                    <div className="mb-3 flex items-center gap-2">
                                        {liked ? (
                                            <Heart
                                                size={12}
                                                className="text-primary"
                                                fill="currentColor"
                                            />
                                        ) : (
                                            <Bookmark
                                                size={12}
                                                className="text-primary"
                                                fill="currentColor"
                                            />
                                        )}

                                        <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
                                            {liked
                                                ? `Liked ${formatDate(
                                                    post[dateKey]
                                                )}`
                                                : `Saved ${formatDate(
                                                    post[dateKey]
                                                )}`}
                                        </span>
                                    </div>
                                )}

                                <h3 className="font-serif text-xl font-semibold leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-primary sm:text-2xl">
                                    {post.title}
                                </h3>

                                <p className="mt-2.5 max-w-2xl line-clamp-2 text-sm leading-6 text-muted-foreground">
                                    {post.paragraph}
                                </p>

                                <div className="mt-4 flex items-center gap-2">
                                    {post.tags
                                        ?.slice(0, 2)
                                        .map((tag: string) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-muted/70 px-2.5 py-1 text-[9px] font-medium text-muted-foreground"
                                            >
                                                #{tag}
                                            </span>
                                        ))}

                                    <span className="ml-auto hidden items-center gap-1 text-[9px] font-mono uppercase tracking-[0.16em] text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                                        Read
                                        <ArrowUpRight size={11} />
                                    </span>
                                </div>
                            </div>

                            {post.img && (
                                <div className="relative mt-1 hidden h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-muted sm:block sm:h-28 sm:w-40">
                                    <img
                                        src={post.img}
                                        alt=""
                                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                                    />

                                    {liked && (
                                        <div className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-background/85 backdrop-blur">
                                            <Heart
                                                size={11}
                                                className="text-primary"
                                                fill="currentColor"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

/* ================================================================
   PEOPLE COLLECTION
================================================================ */

function PeopleCollection({
    eyebrow,
    title,
    description,
    emptyIcon,
    emptyTitle,
    emptyDescription,
    people,
    navigate,
    dateLabel,
}: any) {
    if (!people || people.length === 0) {
        return (
            <div className="border-b border-border/60 py-24 text-center sm:py-28">
                <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                    {emptyIcon}
                </div>

                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-muted-foreground">
                    {eyebrow}
                </p>

                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
                    {emptyTitle}
                </h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                    {emptyDescription}
                </p>
            </div>
        );
    }

    return (
        <section>
            <div className="flex flex-col justify-between gap-4 border-b border-border/60 py-7 sm:flex-row sm:items-end">
                <div>
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                        {eyebrow}
                    </p>

                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                        {title}
                    </h2>
                </div>

                <p className="max-w-xs text-xs leading-5 text-muted-foreground sm:text-right">
                    {description}
                </p>
            </div>

            <div className="divide-y divide-border/60">
                {people.map((person: any) => (
                    <button
                        key={person.id}
                        onClick={() =>
                            navigate(`/app/profile/${person.id}`)
                        }
                        className="group flex w-full items-center gap-4 py-6 text-left transition-all"
                    >
                        <img
                            src={person.img}
                            alt={person.username}
                            className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border transition-all group-hover:ring-primary/40"
                        />

                        <div className="min-w-0 flex-1">
                            <h3 className="font-serif text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">
                                {person.username}
                            </h3>

                            <p className="mt-1 text-[10px] font-mono text-muted-foreground">
                                {dateLabel}{" "}
                                {new Date(
                                    person.followedOn
                                ).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                })}
                            </p>
                        </div>

                        <span className="hidden items-center gap-1 text-[9px] font-mono uppercase tracking-[0.16em] text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                            Visit
                            <ArrowUpRight size={11} />
                        </span>
                    </button>
                ))}
            </div>
        </section>
    );
}