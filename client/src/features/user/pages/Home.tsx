import { PostCard } from "../../posts/components/PostCard";
import { useAllPosts } from "../../posts/queries/useAllPosts";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState } from "react";
import {
    Loader2,
    ArrowUpRight,
    Calendar,
    Hash,
    Sparkles,
    PenLine,
    MoveUpRight,
    Eye,
    Clock,
    Quote,
    Compass,
    Zap,
    Feather,
    BookOpen,
} from "lucide-react";
import { useNavigate } from "react-router";

export const Home = () => {
    const navigate = useNavigate();
    const [hoveredTrend, setHoveredTrend] = useState<number | null>(null);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        error,
    } = useAllPosts();

    const { ref, inView } = useInView({ threshold: 0.1 });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    const firstPagePosts = useMemo(() => {
        return data?.pages[0]?.data?.posts || [];
    }, [data]);

    const heroPost = useMemo(() => {
        if (firstPagePosts.length === 0) return null;

        return [...firstPagePosts].sort(
            (a, b) => b.likecount - a.likecount
        )[0];
    }, [firstPagePosts]);

    const trendingPosts = useMemo(() => {
        if (firstPagePosts.length === 0) return [];

        return [...firstPagePosts]
            .sort((a, b) => b.likecount - a.likecount)
            .slice(0, 5);
    }, [firstPagePosts]);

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

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="relative mb-7">
                        <div className="absolute -inset-5 rounded-full bg-primary/10 blur-2xl animate-pulse" />
                        <div className="relative size-14 rounded-full border border-border bg-background flex items-center justify-center shadow-sm">
                            <Loader2 className="size-5 animate-spin text-primary" />
                        </div>
                    </div>

                    <p className="font-serif text-2xl tracking-tight text-foreground">
                        Curating your feed
                    </p>
                    <p className="mt-2 text-xs tracking-wide text-muted-foreground">
                        Discovering stories worth your time...
                    </p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="w-full max-w-md text-center">
                    <div className="mx-auto mb-7 size-14 rounded-2xl bg-destructive/10 border border-destructive/10 flex items-center justify-center">
                        <span className="font-serif text-2xl text-destructive">!</span>
                    </div>

                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                        Something went wrong
                    </p>

                    <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight">
                        The stories couldn't be loaded.
                    </h2>

                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        {error instanceof Error
                            ? error.message
                            : "Something went wrong. Please try again."}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        Try again
                        <ArrowUpRight className="size-4" />
                    </button>
                </div>
            </div>
        );
    }

    const isEmpty = !data?.pages[0]?.data?.posts?.length;

    if (isEmpty) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="max-w-lg text-center">
                    <div className="mx-auto mb-7 size-16 rounded-full border border-dashed border-primary/30 bg-primary/5 flex items-center justify-center">
                        <Feather className="size-7 text-primary/60" />
                    </div>

                    <p className="text-[10px] uppercase tracking-[0.3em] text-primary/70">
                        A blank canvas
                    </p>

                    <h2 className="mt-3 font-serif text-5xl font-semibold tracking-tight">
                        No stories yet.
                    </h2>

                    <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
                        Be the first to put an idea into the world. Every great
                        story starts with a single word.
                    </p>

                    <button
                        onClick={() => navigate("/app/posts/new")}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        Start writing
                        <PenLine className="size-4" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            {/* Ambient page treatment */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-48 left-1/2 size-[38rem] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-3xl" />
                <div className="absolute top-[55rem] -left-40 size-80 rounded-full bg-primary/[0.025] blur-3xl" />
            </div>

            <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">
                {/* =========================================================
                    HERO — editorial cover
                ========================================================= */}
                {heroPost && (
                    <section className="pt-5 sm:pt-7 lg:pt-8">
                        <div
                            onClick={() => navigate(`/app/${heroPost.id}`)}
                            className="group relative isolate min-h-[510px] overflow-hidden rounded-[2rem] border border-border/20 bg-muted shadow-[0_30px_80px_-35px_rgba(0,0,0,0.45)] cursor-pointer sm:min-h-[590px] lg:min-h-[650px]"
                        >
                            <img loading="lazy" decoding="async"
                                src={heroPost.img}
                                alt={heroPost.title}
                                className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.045]"
                            />

                            {/* More restrained image treatment */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/5" />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent" />

                            {/* Top editorial chrome */}
                            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 sm:p-7 lg:p-9">
                                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3.5 py-2 backdrop-blur-md">
                                    <Sparkles className="size-3.5 text-white" />
                                    <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/90">
                                        Featured story
                                    </span>
                                </div>

                                <div className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/50 sm:flex">
                                    <span>PostVault</span>
                                    <span className="size-1 rounded-full bg-white/30" />
                                    <span>01</span>
                                </div>
                            </div>

                            {/* Hero content */}
                            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-14">
                                <div className="max-w-5xl">
                                    <div className="mb-5 flex flex-wrap gap-2">
                                        {heroPost.tags.slice(0, 3).map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur-md"
                                            >
                                                #{tag}
                                            </span>
                                        ))}

                                        {heroPost.tags.length > 3 && (
                                            <span className="self-center text-[9px] text-white/45">
                                                +{heroPost.tags.length - 3} more
                                            </span>
                                        )}
                                    </div>

                                    <h1 className="max-w-4xl font-serif text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl xl:text-[5.8rem]">
                                        {heroPost.title}
                                    </h1>

                                    <p className="mt-5 line-clamp-2 max-w-2xl text-sm leading-6 text-white/70 sm:text-base lg:text-[17px]">
                                        {heroPost.paragraph}
                                    </p>

                                    <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-white/10 pt-5 sm:gap-7">
                                        <div className="flex items-center gap-3">
                                            <img loading="lazy" decoding="async"
                                                src={heroPost.author.img}
                                                alt={heroPost.author.username}
                                                className="size-9 rounded-full object-cover ring-1 ring-white/30"
                                            />

                                            <div>
                                                <p className="text-xs font-medium text-white">
                                                    {heroPost.author.username}
                                                </p>
                                                <p className="mt-0.5 text-[9px] uppercase tracking-[0.15em] text-white/40">
                                                    Author
                                                </p>
                                            </div>
                                        </div>

                                        <div className="hidden h-7 w-px bg-white/10 sm:block" />

                                        <div className="flex items-center gap-2 text-[11px] text-white/55">
                                            <Calendar className="size-3.5" />
                                            {new Date(heroPost.createdAt).toLocaleDateString(
                                                "en-US",
                                                {
                                                    month: "long",
                                                    day: "numeric",
                                                    year: "numeric",
                                                }
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-[11px] text-white/55">
                                            <Eye className="size-3.5" />
                                            {heroPost.likecount || 0} likes
                                        </div>

                                        <div className="sm:ml-auto">
                                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-[11px] font-medium text-white backdrop-blur-md transition-all group-hover:bg-white group-hover:text-black">
                                                Read story
                                                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* =========================================================
                    TOPIC STRIP
                ========================================================= */}
                {popularTags.length > 0 && (
                    <section className="border-b border-border/60">
                        <div className="flex items-center gap-5 overflow-x-auto py-5 scrollbar-none">
                            <div className="flex shrink-0 items-center gap-2.5 pr-5 border-r border-border">
                                <Compass className="size-3.5 text-primary" />
                                <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-primary">
                                    Explore
                                </span>
                            </div>

                            {popularTags.map((tag) => (
                                <button
                                    key={tag}
                                    onClick={() => navigate(`/app/tag/${tag}`)}
                                    className="group shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <span className="mr-1 text-primary/35 transition-colors group-hover:text-primary">
                                        #
                                    </span>
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* =========================================================
                    MAIN CONTENT
                ========================================================= */}
                <div className="grid grid-cols-1 gap-14 pb-28 pt-16 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-20 lg:pt-20">
                    <main className="min-w-0">
                        {/* Section heading */}
                        <div className="mb-3 flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
                            <div>
                                <div className="mb-3 flex items-center gap-2.5">
                                    <span className="size-1.5 rounded-full bg-primary" />
                                    <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-primary/70">
                                        The Journal
                                    </span>
                                </div>

                                <h2 className="font-serif text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                                    Latest stories
                                </h2>
                            </div>

                            <p className="max-w-[250px] text-xs leading-5 text-muted-foreground sm:text-right">
                                Fresh perspectives, curious ideas, and stories
                                worth slowing down for.
                            </p>
                        </div>

                        {/* Existing PostCard — logic untouched */}
                        <div>
                            {data?.pages.map((page, pageIndex) => (
                                <div key={pageIndex}>
                                    {page.data?.posts.map((post, i) => (
                                        <div
                                            key={post.id}
                                            className="group relative border-b border-border/60 py-8 transition-all first:border-t-0 hover:border-primary/20 sm:py-10"
                                        >
                                            <div className="absolute inset-y-5 -inset-x-4 -z-10 rounded-2xl bg-primary/[0.025] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                            <PostCard
                                                post={post}
                                                index={pageIndex * 10 + i}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>

                        {/* Infinite scroll */}
                        <div ref={ref} className="flex justify-center py-20">
                            {isFetchingNextPage && (
                                <div className="flex flex-col items-center gap-4">
                                    <div className="flex size-10 items-center justify-center rounded-full border border-border bg-background shadow-sm">
                                        <Loader2 className="size-4 animate-spin text-primary" />
                                    </div>

                                    <span className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                                        Loading more stories
                                    </span>
                                </div>
                            )}

                            {!hasNextPage && !isFetchingNextPage && (
                                <div className="flex flex-col items-center text-center">
                                    <div className="mb-4 flex items-center gap-3">
                                        <span className="h-px w-10 bg-border" />
                                        <BookOpen className="size-3.5 text-muted-foreground/35" />
                                        <span className="h-px w-10 bg-border" />
                                    </div>

                                    <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-muted-foreground/45">
                                        You've reached the end
                                    </p>

                                    <p className="mt-2 text-xs text-muted-foreground/30">
                                        Every story has its final chapter.
                                    </p>
                                </div>
                            )}
                        </div>
                    </main>

                    {/* =====================================================
                        SIDEBAR
                    ===================================================== */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-24 space-y-12">
                            {/* Trending */}
                            {trendingPosts.length > 0 && (
                                <section>
                                    <div className="flex items-end justify-between border-b border-border pb-5">
                                        <div>
                                            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.28em] text-primary">
                                                What's moving
                                            </p>
                                            <h3 className="font-serif text-2xl font-semibold tracking-tight">
                                                Trending
                                            </h3>
                                        </div>

                                        <Zap className="mb-1 size-4 text-primary/60" />
                                    </div>

                                    <div className="mt-2">
                                        {trendingPosts.map((post, i) => (
                                            <div
                                                key={post.id}
                                                onClick={() =>
                                                    navigate(`/app/${post.id}`)
                                                }
                                                onMouseEnter={() =>
                                                    setHoveredTrend(i)
                                                }
                                                onMouseLeave={() =>
                                                    setHoveredTrend(null)
                                                }
                                                className="group cursor-pointer border-b border-border/50 py-5 transition-colors last:border-0"
                                            >
                                                <div className="flex gap-4">
                                                    <span
                                                        className={`pt-0.5 font-serif text-2xl font-semibold leading-none transition-colors ${hoveredTrend === i
                                                            ? "text-primary"
                                                            : "text-muted-foreground/20"
                                                            }`}
                                                    >
                                                        {String(i + 1).padStart(
                                                            2,
                                                            "0"
                                                        )}
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="line-clamp-2 text-[13px] font-semibold leading-5 transition-colors group-hover:text-primary">
                                                            {post.title}
                                                        </h4>

                                                        <div className="mt-2.5 flex items-center gap-4 text-[9px] text-muted-foreground">
                                                            <span className="flex items-center gap-1.5">
                                                                <Clock className="size-3" />
                                                                {new Date(
                                                                    post.createdAt
                                                                ).toLocaleDateString(
                                                                    "en-US",
                                                                    {
                                                                        month: "short",
                                                                        day: "numeric",
                                                                    }
                                                                )}
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <Eye className="size-3" />
                                                                {post.likecount || 0}
                                                            </span>

                                                            <MoveUpRight
                                                                className={`ml-auto size-3.5 transition-all ${hoveredTrend ===
                                                                    i
                                                                    ? "translate-x-0.5 -translate-y-0.5 text-primary"
                                                                    : "text-muted-foreground/20"
                                                                    }`}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Topics */}
                            {popularTags.length > 0 && (
                                <section>
                                    <div className="border-b border-border pb-5">
                                        <div className="flex items-center gap-2.5">
                                            <Hash className="size-4 text-primary/70" />
                                            <h3 className="font-serif text-2xl font-semibold tracking-tight">
                                                Topics
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-5">
                                        {popularTags.map((tag) => (
                                            <button
                                                key={tag}
                                                onClick={() =>
                                                    navigate(`/app/tag/${tag}`)
                                                }
                                                className="rounded-full border border-border px-3.5 py-2 text-[10px] font-medium text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                                            >
                                                <span className="mr-1 text-primary/40">
                                                    #
                                                </span>
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Writer CTA */}
                            <section className="group relative overflow-hidden rounded-[1.5rem] border border-border bg-foreground p-7 text-background shadow-xl">
                                <div className="absolute -right-10 -top-10 size-36 rounded-full border border-background/10 transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute -right-4 -top-4 size-24 rounded-full border border-background/10" />

                                <div className="relative">
                                    <div className="mb-6 flex size-10 items-center justify-center rounded-full border border-background/15 bg-background/10">
                                        <Feather className="size-4" />
                                    </div>

                                    <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-background/45">
                                        Your voice matters
                                    </p>

                                    <h3 className="mt-3 font-serif text-3xl font-semibold leading-[1.05] tracking-tight">
                                        Have something
                                        <br />
                                        worth saying?
                                    </h3>

                                    <p className="mt-4 max-w-[215px] text-xs leading-5 text-background/55">
                                        Share an idea, perspective, or story
                                        with people who care about depth.
                                    </p>

                                    <button
                                        onClick={() =>
                                            navigate("/app/posts/new")
                                        }
                                        className="group/btn mt-7 flex w-full items-center justify-between rounded-full bg-background px-5 py-3.5 text-sm font-semibold text-foreground transition-all hover:scale-[1.015] hover:shadow-lg"
                                    >
                                        Start writing
                                        <ArrowUpRight className="size-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                                    </button>
                                </div>
                            </section>

                            {/* Quote */}
                            <section className="relative border-l-2 border-primary/20 pl-5">
                                <Quote className="absolute -left-3 -top-1 size-5 bg-background text-primary/30" />

                                <p className="font-serif text-lg italic leading-7 text-foreground/70">
                                    "A story has no beginning or end:
                                    arbitrarily one chooses that moment of
                                    experience from which to look back or into
                                    the future."
                                </p>

                                <p className="mt-3 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                                    — Graham Greene
                                </p>
                            </section>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};
