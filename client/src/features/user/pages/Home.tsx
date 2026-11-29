import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { useInView } from "react-intersection-observer";
import { ArrowRight, PenLine } from "lucide-react";
import { PostCard } from "../../posts/components/PostCard";
import { useAllPosts } from "../../posts/queries/useAllPosts";
import { formatLongDate, formatRelativeDate, readingTime } from "../../../lib/format";
import { Stamp, Tilt, Words } from "../../../components/Fx";
import { cld } from "../../../lib/image";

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
            {/* ===================== LEAD STORY ===================== */}
            <section className="hero-wash group relative overflow-hidden border-b border-border">
                <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-20">
                    <div className="order-2 lg:order-1 lg:col-span-7">
                        <h1 className="font-serif text-[clamp(2.6rem,6.4vw,5.75rem)] font-normal leading-[0.98] tracking-[-0.035em]">
                            <Link
                                to={`/app/${leadPost.id}`}
                                className="after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-offset-8"
                            >
                                <Words text={leadPost.title} />
                            </Link>
                        </h1>

                        <p
                            className="enter mt-7 max-w-xl line-clamp-3 font-serif text-[1.2rem] leading-[1.55] text-foreground/75"
                            style={{ "--i": 4 } as React.CSSProperties}
                        >
                            {leadPost.paragraph}
                        </p>

                        {leadPost.tags?.length > 0 && (
                            <div
                                className="enter relative z-10 mt-7 flex flex-wrap gap-2"
                                style={{ "--i": 4 } as React.CSSProperties}
                            >
                                {leadPost.tags.slice(0, 4).map((tag) => (
                                    <Link
                                        key={tag}
                                        to={`/app/tag/${tag}`}
                                        className="rounded-full border border-foreground/20 bg-card/60 px-3.5 py-1.5 text-[13px] font-medium text-foreground/85 transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                                    >
                                        {tag}
                                    </Link>
                                ))}
                            </div>
                        )}

                        <div
                            className="enter relative z-10 mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"
                            style={{ "--i": 5 } as React.CSSProperties}
                        >
                            <button
                                onClick={() => navigate(`/app/profile/${leadPost.author.id}`)}
                                className="inline-flex items-center gap-2.5 text-sm font-semibold hover:text-primary"
                            >
                                <img
                                    {...cld(leadPost.author.img, { w: 36, h: 36 })}
                                    alt=""
                                    decoding="async"
                                    className="size-9 rounded-full object-cover ring-2 ring-card"
                                />
                                {leadPost.author.username}
                            </button>

                            <span className="text-sm text-muted-foreground">
                                {formatLongDate(leadPost.createdAt)} · {readingTime(leadPost.paragraph)}
                            </span>
                        </div>

                        <span
                            className="enter mt-9 inline-flex items-center gap-2.5 rounded-full bg-foreground py-3 pl-6 pr-5 text-sm font-semibold text-background shadow-[0_10px_24px_-10px_rgb(36_33_29/0.6)] transition-colors duration-200 group-hover:bg-primary"
                            style={{ "--i": 6 } as React.CSSProperties}
                        >
                            Read the story
                            <ArrowRight
                                className="size-4 transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:translate-x-1"
                                aria-hidden
                            />
                        </span>
                    </div>

                    <div
                        className="enter order-1 mx-auto w-full max-w-md lg:order-2 lg:col-span-5 lg:max-w-none"
                        style={{ "--i": 2 } as React.CSSProperties}
                    >
                        <Tilt className="relative">
                            <div className="sheet sheet-a" aria-hidden />
                            <div className="sheet sheet-b" aria-hidden />

                            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted shadow-[0_24px_48px_-20px_rgb(36_33_29/0.45)] ring-1 ring-border lg:aspect-[4/5]">
                                {leadPost.img && (
                                    <img
                                        {...cld(leadPost.img, { w: 560, h: 700 })}
                                        fetchPriority="high"
                                        alt=""
                                        decoding="async"
                                        className="size-full object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.05]"
                                    />
                                )}
                                <div
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                                    aria-hidden
                                />
                            </div>

                            {leadPost.likecount > 0 && (
                                <div className="absolute -bottom-6 -left-4 z-10 sm:-left-8">
                                    <Stamp count={leadPost.likecount} />
                                </div>
                            )}
                        </Tilt>
                    </div>
                </div>
            </section>

            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
                {/* ===================== TOPICS ===================== */}
                {popularTags.length > 0 && (
                    <nav
                        aria-label="Topics"
                        className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-12 scrollbar-none"
                    >
                        <span className="shrink-0 pr-2 font-serif text-xl italic text-primary">
                            Browse by topic
                        </span>

                        {popularTags.map((tag) => (
                            <Link
                                key={tag}
                                to={`/app/tag/${tag}`}
                                className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-[13px] font-medium text-foreground/85 shadow-[0_1px_2px_rgb(36_33_29/0.06)] transition-[transform,border-color,background-color,color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary hover:text-primary-foreground hover:shadow-[0_10px_20px_-8px_rgb(169_86_58/0.5)]"
                            >
                                {tag}
                            </Link>
                        ))}
                    </nav>
                )}

                {/* ===================== FEED + SIDE ===================== */}
                <div className="grid grid-cols-1 gap-14 pb-28 pt-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
                    <main className="min-w-0">
                        <h2 className="mb-8 font-serif text-[clamp(2.4rem,4.4vw,3.75rem)] font-normal leading-none tracking-[-0.03em]">
                            Latest <em className="text-primary">stories</em>
                        </h2>

                        <div className="space-y-5">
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
                                <p className="font-serif text-lg italic text-muted-foreground">
                                    You're all caught up.
                                </p>
                            )}
                        </div>
                    </main>

                    <aside className="hidden lg:block">
                        <div className="sticky top-24 space-y-8">
                            {trendingPosts.length > 0 && (
                                <section
                                    aria-labelledby="trending-heading"
                                    className="rounded-xl border border-border bg-card p-6 shadow-[inset_0_1px_0_var(--paper-hi),0_8px_24px_-14px_rgb(36_33_29/0.18)]"
                                >
                                    <h3
                                        id="trending-heading"
                                        className="font-serif text-3xl font-normal tracking-[-0.02em]"
                                    >
                                        Trending <em className="text-primary">now</em>
                                    </h3>

                                    <ol className="mt-2">
                                        {trendingPosts.map((post, i) => (
                                            <li
                                                key={post.id}
                                                className="group relative flex items-baseline gap-4 border-t border-border/70 py-4 first:border-t-0"
                                            >
                                                <span className="tnum w-9 shrink-0 font-serif text-[2.4rem] font-light italic leading-none text-primary/70 transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:text-primary">
                                                    {i + 1}
                                                </span>

                                                <div className="min-w-0">
                                                    <h4 className="line-clamp-2 text-[15px] font-semibold leading-[1.35]">
                                                        <Link
                                                            to={`/app/${post.id}`}
                                                            className="transition-colors duration-150 after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
                                                        >
                                                            {post.title}
                                                        </Link>
                                                    </h4>

                                                    <p className="tnum mt-1 text-[13px] text-muted-foreground">
                                                        {post.author.username} · {formatRelativeDate(post.createdAt)}
                                                    </p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                </section>
                            )}

                            <section className="panel-warm overflow-hidden rounded-xl p-7">
                                <h3 className="font-serif text-[2rem] font-normal leading-[1.05] tracking-[-0.02em]">
                                    Have something <em>to say?</em>
                                </h3>

                                <p className="mt-3 text-sm leading-6 text-primary-foreground/85">
                                    Drafts stay private until you publish.
                                </p>

                                <button
                                    onClick={() => navigate("/app/posts/new")}
                                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-background px-5 py-3 text-sm font-semibold text-foreground shadow-[0_10px_20px_-10px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:-translate-y-0.5"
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
            <div className="hero-wash border-b border-border">
                <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:px-12 lg:py-20">
                    <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
                        <div className="skeleton h-4 w-20" />
                        <div className="skeleton h-14 w-full" />
                        <div className="skeleton h-14 w-3/4" />
                        <div className="skeleton h-5 w-2/3" />
                    </div>
                    <div className="skeleton order-1 aspect-[4/3] lg:order-2 lg:col-span-5 lg:aspect-[4/5]" />
                </div>
            </div>
            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
                <div className="space-y-10 py-12">
                    <FeedRowSkeleton />
                    <FeedRowSkeleton />
                    <FeedRowSkeleton />
                </div>
            </div>
        </div>
    );
}
