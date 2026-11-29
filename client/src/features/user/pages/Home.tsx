import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { useInView } from "react-intersection-observer";
import { ArrowRight, Heart, PenLine } from "lucide-react";
import { PostCard } from "../../posts/components/PostCard";
import { useAllPosts } from "../../posts/queries/useAllPosts";
import { formatLongDate, formatRelativeDate, readingTime } from "../../../lib/format";

export const Home = () => {
    const navigate = useNavigate();

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        refetch,
    } = useAllPosts();

    const { ref, inView } = useInView({ threshold: 0.1, rootMargin: "300px" });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    const firstPagePosts = useMemo(() => data?.pages[0]?.data?.posts || [], [data]);

    // Most-liked first, newest first on ties.
    const ranked = useMemo(
        () =>
            [...firstPagePosts].sort(
                (a, b) =>
                    b.likecount - a.likecount ||
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            ),
        [firstPagePosts]
    );

    const leadPost = ranked[0] ?? null;
    const trendingPosts = ranked.slice(0, 5);

    const popularTags = useMemo(() => {
        const tagCount: Record<string, number> = {};

        firstPagePosts.forEach((post) => {
            post.tags?.forEach((tag) => {
                tagCount[tag] = (tagCount[tag] || 0) + 1;
            });
        });

        return Object.entries(tagCount)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 8)
            .map(([tag]) => tag);
    }, [firstPagePosts]);

    if (isLoading) return <HomeSkeleton />;

    if (isError) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <h2 className="font-serif text-3xl font-medium tracking-tight">
                        Couldn't load the feed
                    </h2>
                    <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
                        Check your connection and try again.
                    </p>
                    <button
                        onClick={() => refetch()}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-foreground/85"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    if (!leadPost) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <h2 className="font-serif text-4xl font-medium tracking-tight">
                        No stories yet
                    </h2>
                    <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
                        Be the first to publish something.
                    </p>
                    <button
                        onClick={() => navigate("/app/posts/new")}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
                    >
                        <PenLine className="size-4" aria-hidden />
                        Write a story
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
                {/* ===================== LEAD STORY ===================== */}
                <section className="group relative grid items-center gap-8 border-b border-border py-10 sm:py-14 lg:grid-cols-12 lg:gap-14">
                    <div className="enter order-2 lg:order-1 lg:col-span-7" style={{ "--i": 0 } as React.CSSProperties}>
                        <p className="text-[13px] font-medium text-primary">Featured</p>

                        <h1 className="mt-4 font-serif text-[clamp(2.25rem,4.4vw,4.25rem)] font-medium leading-[1.03] tracking-[-0.03em]">
                            <Link
                                to={`/app/${leadPost.id}`}
                                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-8"
                            >
                                {leadPost.title}
                            </Link>
                        </h1>

                        <p className="mt-5 max-w-xl line-clamp-3 text-[17px] leading-[1.6] text-muted-foreground">
                            {leadPost.paragraph}
                        </p>

                        <div className="relative z-10 mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                            <button
                                onClick={() => navigate(`/app/profile/${leadPost.author.id}`)}
                                className="inline-flex items-center gap-2.5 text-sm font-medium hover:text-primary"
                            >
                                <img
                                    src={leadPost.author.img}
                                    alt=""
                                    decoding="async"
                                    className="size-8 rounded-full object-cover ring-1 ring-border"
                                />
                                {leadPost.author.username}
                            </button>

                            <span className="text-sm text-muted-foreground">
                                {formatLongDate(leadPost.createdAt)} · {readingTime(leadPost.paragraph)}
                            </span>

                            <span className="tnum inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Heart className="size-4" strokeWidth={1.6} aria-hidden />
                                {leadPost.likecount}
                                <span className="sr-only">likes</span>
                            </span>
                        </div>

                        <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                            Read the story
                            <ArrowRight
                                className="size-4 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-1"
                                aria-hidden
                            />
                        </span>
                    </div>

                    <div
                        className="enter order-1 lg:order-2 lg:col-span-5"
                        style={{ "--i": 1 } as React.CSSProperties}
                    >
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted ring-1 ring-border/70 lg:aspect-[4/5]">
                            {leadPost.img && (
                                <img
                                    src={leadPost.img}
                                    alt=""
                                    decoding="async"
                                    className="size-full object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.03]"
                                />
                            )}
                        </div>
                    </div>
                </section>

                {/* ===================== TOPICS ===================== */}
                {popularTags.length > 0 && (
                    <nav
                        aria-label="Topics"
                        className="flex items-center gap-2 overflow-x-auto border-b border-border/70 py-4 scrollbar-none"
                    >
                        <span className="shrink-0 pr-3 text-[13px] font-medium text-muted-foreground">
                            Topics
                        </span>

                        {popularTags.map((tag) => (
                            <Link
                                key={tag}
                                to={`/app/tag/${tag}`}
                                className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 transition-colors duration-150 hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                            >
                                {tag}
                            </Link>
                        ))}
                    </nav>
                )}

                {/* ===================== FEED + SIDE ===================== */}
                <div className="grid grid-cols-1 gap-14 pb-28 pt-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
                    <main className="min-w-0">
                        <h2 className="border-b border-border pb-5 font-serif text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
                            Latest stories
                        </h2>

                        <div className="divide-y divide-border/70">
                            {data?.pages.map((page, pageIndex) =>
                                // The lead story already has its own spot above.
                                page.data?.posts.filter((post) => post.id !== leadPost.id).map((post, i) => (
                                    <PostCard
                                        key={post.id}
                                        post={post}
                                        // Only the first screenful staggers in; later pages just appear.
                                        index={pageIndex === 0 ? i : 0}
                                    />
                                ))
                            )}
                        </div>

                        <div ref={ref} className="flex justify-center py-14">
                            {isFetchingNextPage && (
                                <div className="w-full space-y-6" aria-label="Loading more stories">
                                    <FeedRowSkeleton />
                                </div>
                            )}

                            {!hasNextPage && !isFetchingNextPage && (
                                <p className="text-sm text-muted-foreground">
                                    You're all caught up.
                                </p>
                            )}
                        </div>
                    </main>

                    <aside className="hidden lg:block">
                        <div className="sticky top-24 space-y-12">
                            {trendingPosts.length > 0 && (
                                <section aria-labelledby="trending-heading">
                                    <h3
                                        id="trending-heading"
                                        className="border-b border-border pb-4 font-serif text-2xl font-medium tracking-[-0.01em]"
                                    >
                                        Trending
                                    </h3>

                                    <ol className="divide-y divide-border/60">
                                        {trendingPosts.map((post, i) => (
                                            <li key={post.id} className="group relative flex gap-4 py-5">
                                                <span className="tnum w-6 shrink-0 pt-0.5 font-mono text-sm text-muted-foreground">
                                                    {i + 1}
                                                </span>

                                                <div className="min-w-0">
                                                    <h4 className="line-clamp-2 text-[15px] font-medium leading-[1.35]">
                                                        <Link
                                                            to={`/app/${post.id}`}
                                                            className="transition-colors duration-150 after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
                                                        >
                                                            {post.title}
                                                        </Link>
                                                    </h4>

                                                    <p className="tnum mt-1.5 text-[13px] text-muted-foreground">
                                                        {post.author.username} · {formatRelativeDate(post.createdAt)}
                                                    </p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                </section>
                            )}

                            <section className="rounded-xl border border-border bg-card p-6">
                                <h3 className="font-serif text-2xl font-medium leading-tight tracking-[-0.01em]">
                                    Have something to say?
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    Drafts are saved privately until you publish.
                                </p>

                                <button
                                    onClick={() => navigate("/app/posts/new")}
                                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-foreground/85"
                                >
                                    <PenLine className="size-4" aria-hidden />
                                    Write a story
                                </button>
                            </section>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

/* ------------------------------------------------------------------
   Loading skeleton: same silhouette as the loaded page, so nothing
   jumps when the data arrives.
------------------------------------------------------------------ */

function FeedRowSkeleton() {
    return (
        <div className="flex gap-8 py-2" aria-hidden>
            <div className="min-w-0 flex-1 space-y-3">
                <div className="skeleton h-4 w-40" />
                <div className="skeleton h-7 w-4/5" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-2/3" />
            </div>
            <div className="skeleton hidden h-[120px] w-[168px] shrink-0 sm:block" />
        </div>
    );
}

function HomeSkeleton() {
    return (
        <div className="min-h-screen bg-background" role="status" aria-label="Loading stories">
            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
                <div className="grid items-center gap-8 border-b border-border py-10 sm:py-14 lg:grid-cols-12 lg:gap-14">
                    <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
                        <div className="skeleton h-4 w-20" />
                        <div className="skeleton h-14 w-full" />
                        <div className="skeleton h-14 w-3/4" />
                        <div className="skeleton h-5 w-2/3" />
                    </div>
                    <div className="skeleton order-1 aspect-[4/3] lg:order-2 lg:col-span-5 lg:aspect-[4/5]" />
                </div>

                <div className="space-y-10 py-12">
                    <FeedRowSkeleton />
                    <FeedRowSkeleton />
                    <FeedRowSkeleton />
                </div>
            </div>
        </div>
    );
}
