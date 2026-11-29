import type { FeedPost } from "../../types";
import { PostCard } from "../../posts/components/PostCard";
import { useAllPosts } from "../../posts/queries/useAllPosts";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo } from "react";
import {
    ArrowUpRight,
    ChevronRight,
    Home,
    Tag,
    Sparkles,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";

export const TagPage = () => {
    const navigate = useNavigate();
    const { tag } = useParams<{ tag: string }>();

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        error,
    } = useAllPosts();

    const { ref, inView } = useInView({
        threshold: 0.1,
    });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    const tagFilteredPosts = useMemo(() => {
        if (!data?.pages || !tag) return [];

        const allPosts: FeedPost[] = [];

        data.pages.forEach((page) => {
            const posts = page.data?.posts || [];

            const filtered = posts.filter((post) =>
                post.tags?.some(
                    (t: string) => t.toLowerCase() === tag.toLowerCase()
                )
            );

            allPosts.push(...filtered);
        });

        return allPosts;
    }, [data, tag]);

    const firstPageFilteredPosts = useMemo(() => {
        if (!data?.pages[0]?.data?.posts || !tag) return [];

        return data.pages[0].data.posts.filter((post) =>
            post.tags?.some(
                (t: string) => t.toLowerCase() === tag.toLowerCase()
            )
        );
    }, [data, tag]);

    const heroPost = useMemo(() => {
        if (firstPageFilteredPosts.length === 0) return null;

        return [...firstPageFilteredPosts].sort(
            (a, b) => b.likecount - a.likecount
        )[0];
    }, [firstPageFilteredPosts]);

    const trendingPosts = useMemo(() => {
        if (firstPageFilteredPosts.length === 0) return [];

        return [...firstPageFilteredPosts]
            .sort((a, b) => b.likecount - a.likecount)
            .slice(0, 5);
    }, [firstPageFilteredPosts]);

    const relatedTags = useMemo(() => {
        const tagCount: Record<string, number> = {};

        firstPageFilteredPosts.forEach((post) => {
            post.tags?.forEach((t: string) => {
                if (t.toLowerCase() !== tag?.toLowerCase()) {
                    tagCount[t] = (tagCount[t] || 0) + 1;
                }
            });
        });

        return Object.entries(tagCount)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 6)
            .map(([t]) => t);
    }, [firstPageFilteredPosts, tag]);

    if (isLoading) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="relative mb-6">
                        <div className="absolute -inset-4 rounded-full bg-primary/10 blur-2xl animate-pulse" />

                        <div className="relative size-12 rounded-full border border-border bg-card flex items-center justify-center">
                            <div className="size-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        </div>
                    </div>

                    <p className="font-serif text-xl tracking-tight">
                        Finding stories
                    </p>

                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        Exploring the journal...
                    </p>
                </div>
            </main>
        );
    }

    if (isError) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                        <Tag size={19} strokeWidth={1.5} />
                    </div>

                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        The journal is quiet
                    </p>

                    <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight">
                        Unable to load stories.
                    </h2>

                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        {error instanceof Error
                            ? error.message
                            : "Something went wrong. Please try again."}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        Refresh
                        <ArrowUpRight size={13} />
                    </button>
                </div>
            </main>
        );
    }

    const isEmpty = tagFilteredPosts.length === 0;

    if (isEmpty) {
        return (
            <main className="min-h-screen bg-background">
                <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
                    <div className="flex items-center gap-2 pt-8 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                        <button
                            onClick={() => navigate("/app")}
                            className="transition-colors hover:text-foreground"
                        >
                            Home
                        </button>

                        <ChevronRight size={12} />

                        <span className="text-foreground">
                            #{tag}
                        </span>
                    </div>

                    <div className="flex min-h-[70vh] items-center justify-center">
                        <div className="max-w-md text-center">
                            <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                                <Tag size={19} strokeWidth={1.5} />
                            </div>

                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                Topic archive
                            </p>

                            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight">
                                Nothing under #{tag}
                            </h1>

                            <p className="mt-4 text-sm leading-6 text-muted-foreground">
                                There aren't any stories here yet. Be the first
                                to give this topic a voice.
                            </p>

                            <button
                                onClick={() => navigate("/app")}
                                className="mt-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:border-primary/40"
                            >
                                Back to the Journal
                                <ArrowUpRight size={13} />
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            {/* Ambient background */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-56 right-0 size-[38rem] rounded-full bg-primary/[0.035] blur-3xl" />
                <div className="absolute top-[55rem] -left-48 size-96 rounded-full bg-primary/[0.02] blur-3xl" />
            </div>

            <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
                {/* ------------------------------------------------ */}
                {/* BREADCRUMB */}
                {/* ------------------------------------------------ */}

                <nav className="flex items-center gap-2 pt-8 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <button
                        onClick={() => navigate("/app")}
                        className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                    >
                        <Home size={11} strokeWidth={1.5} />
                        Home
                    </button>

                    <ChevronRight size={11} className="text-border" />

                    <span className="text-foreground">
                        #{tag}
                    </span>
                </nav>

                {/* ------------------------------------------------ */}
                {/* TAG HEADER */}
                {/* ------------------------------------------------ */}

                <header className="border-b border-border/60 pb-12 pt-10 sm:pt-14 lg:pt-16">
                    <div className="flex items-center gap-3">
                        <span className="size-1.5 rounded-full bg-primary" />

                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary/80">
                            The Journal / Topic
                        </span>

                        <span className="h-px w-10 bg-border" />
                    </div>

                    <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="font-serif text-4xl text-primary/70 sm:text-5xl">
                                    #
                                </span>

                                <h1 className="font-serif text-[4rem] font-semibold leading-[0.9] tracking-[-0.05em] capitalize sm:text-7xl lg:text-[6.5rem]">
                                    {tag}
                                </h1>
                            </div>
                        </div>

                        <div className="max-w-md lg:pb-1">
                            <p className="text-sm leading-6 text-muted-foreground">
                                A collection of stories, ideas, and
                                perspectives gathered around{" "}
                                <span className="font-medium text-foreground">
                                    #{tag}
                                </span>
                                .
                            </p>

                            <div className="mt-4 flex items-center gap-3">
                                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary">
                                    {tagFilteredPosts.length}{" "}
                                    {tagFilteredPosts.length === 1
                                        ? "story"
                                        : "stories"}
                                </span>

                                <span className="h-px w-8 bg-border" />

                                <Sparkles
                                    size={11}
                                    className="text-primary/50"
                                />
                            </div>
                        </div>
                    </div>
                </header>

                {/* ------------------------------------------------ */}
                {/* FEATURED STORY */}
                {/* ------------------------------------------------ */}

                {heroPost && (
                    <section className="border-b border-border/60 py-12 sm:py-14 lg:py-16">
                        <div className="mb-6 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                    Featured
                                </span>

                                <span className="h-px w-8 bg-border" />
                            </div>

                            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                Most loved in #{tag}
                            </span>
                        </div>

                        <article
                            onClick={() =>
                                navigate(`/app/${heroPost.id}`)
                            }
                            className="group grid cursor-pointer grid-cols-1 gap-7 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10"
                        >
                            {/* Image */}
                            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted lg:aspect-auto lg:min-h-[410px]">
                                {heroPost.img && (
                                    <img loading="lazy" decoding="async"
                                        src={heroPost.img}
                                        alt={heroPost.title}
                                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                    />
                                )}

                                <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-70" />

                                <div className="absolute left-5 top-5">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white backdrop-blur-md">
                                        <span className="size-1.5 rounded-full bg-primary" />
                                        Featured story
                                    </span>
                                </div>
                            </div>

                            {/* Story */}
                            <div className="flex flex-col justify-center lg:py-5">
                                <div className="flex items-center gap-2">
                                    <img loading="lazy" decoding="async"
                                        src={heroPost.author.img}
                                        alt={heroPost.author.username}
                                        className="size-7 rounded-full object-cover ring-1 ring-border"
                                    />

                                    <span className="text-xs font-semibold">
                                        {heroPost.author.username}
                                    </span>

                                    <span className="text-muted-foreground/30">
                                        ·
                                    </span>

                                    <span className="font-mono text-[11px] text-muted-foreground">
                                        {new Date(
                                            heroPost.createdAt
                                        ).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </span>
                                </div>

                                <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.05] tracking-[-0.03em] transition-colors group-hover:text-primary sm:text-4xl lg:text-[3.1rem]">
                                    {heroPost.title}
                                </h2>

                                <p className="mt-5 line-clamp-4 text-sm leading-6 text-muted-foreground">
                                    {heroPost.paragraph}
                                </p>

                                <div className="mt-7 flex items-center gap-2">
                                    {heroPost.tags?.slice(0, 3).map(
                                        (t: string) => (
                                            <span
                                                key={t}
                                                className="text-[11px] font-medium text-muted-foreground"
                                            >
                                                #{t}
                                            </span>
                                        )
                                    )}
                                </div>

                                <div className="mt-8 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                    Read story

                                    <ArrowUpRight
                                        size={12}
                                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    />
                                </div>
                            </div>
                        </article>
                    </section>
                )}

                {/* ------------------------------------------------ */}
                {/* MAIN CONTENT */}
                {/* ------------------------------------------------ */}

                <section className="grid grid-cols-1 gap-14 pb-28 pt-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-20 lg:pt-16">
                    {/* Stories */}
                    <div className="min-w-0">
                        <div className="flex items-end justify-between border-b border-border/60 pb-5">
                            <div>
                                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                    The collection
                                </p>

                                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                                    Latest stories
                                </h2>
                            </div>

                            <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:block">
                                #{tag}
                            </span>
                        </div>

                        <div className="divide-y divide-border/60">
                            {tagFilteredPosts.map((post) => (
                                <div
                                    key={post.id}
                                    className="py-2 first:pt-0"
                                >
                                    <PostCard post={post} />
                                </div>
                            ))}
                        </div>

                        {/* Infinite scroll */}
                        <div
                            ref={ref}
                            className="flex min-h-28 items-center justify-center border-t border-border/60"
                        >
                            {isFetchingNextPage && (
                                <div className="flex items-center gap-3">
                                    <div className="size-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />

                                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                        Finding more stories
                                    </span>
                                </div>
                            )}

                            {!hasNextPage &&
                                tagFilteredPosts.length > 0 && (
                                    <div className="flex items-center gap-3">
                                        <span className="h-px w-8 bg-border" />

                                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                            End of the collection
                                        </span>

                                        <span className="h-px w-8 bg-border" />
                                    </div>
                                )}
                        </div>
                    </div>

                    {/* ------------------------------------------------ */}
                    {/* SIDEBAR */}
                    {/* ------------------------------------------------ */}

                    <aside className="hidden lg:block">
                        <div className="sticky top-24 space-y-10">
                            {/* Trending */}
                            {trendingPosts.length > 0 && (
                                <div className="border-t border-border pt-5">
                                    <div className="flex items-center justify-between">
                                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                            What's moving
                                        </p>

                                        <TrendingIcon />
                                    </div>

                                    <div className="mt-5 divide-y divide-border/60">
                                        {trendingPosts.map(
                                            (post, index) => (
                                                <button
                                                    key={post.id}
                                                    onClick={() =>
                                                        navigate(
                                                            `/app/${post.id}`
                                                        )
                                                    }
                                                    className="group flex w-full gap-3 py-4 text-left"
                                                >
                                                    <span className="pt-0.5 font-serif text-lg text-muted-foreground/40">
                                                        {String(
                                                            index + 1
                                                        ).padStart(2, "0")}
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="line-clamp-2 font-serif text-sm font-semibold leading-[1.25] transition-colors group-hover:text-primary">
                                                            {post.title}
                                                        </h3>

                                                        <p className="mt-1.5 text-[11px] text-muted-foreground">
                                                            {
                                                                post
                                                                    .author
                                                                    .username
                                                            }
                                                        </p>
                                                    </div>
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Related */}
                            {relatedTags.length > 0 && (
                                <div className="border-t border-border pt-5">
                                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                        Explore further
                                    </p>

                                    <h3 className="mt-3 font-serif text-xl leading-tight tracking-tight">
                                        Related topics
                                    </h3>

                                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-3">
                                        {relatedTags.map((relatedTag) => (
                                            <button
                                                key={relatedTag}
                                                onClick={() =>
                                                    navigate(
                                                        `/app/tag/${relatedTag}`
                                                    )
                                                }
                                                className="group inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                                            >
                                                #{relatedTag}

                                                <ArrowUpRight
                                                    size={10}
                                                    className="opacity-0 transition-opacity group-hover:opacity-100"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Closing note */}
                            <div className="border-t border-border pt-5">
                                <div className="flex items-center gap-3">
                                    <span className="h-px w-8 bg-primary/40" />

                                    <Sparkles
                                        size={12}
                                        className="text-primary/50"
                                    />

                                    <span className="h-px flex-1 bg-border" />
                                </div>

                                <p className="mt-5 font-serif text-lg leading-[1.3] text-muted-foreground">
                                    Follow the ideas that keep returning.
                                </p>

                                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                                    The best topics rarely stay in one
                                    category.
                                </p>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>
        </main>
    );
};

function TrendingIcon() {
    return (
        <span className="flex items-end gap-[2px]">
            <span className="h-2 w-px bg-primary/40" />
            <span className="h-3 w-px bg-primary/60" />
            <span className="h-4 w-px bg-primary" />
        </span>
    );
}