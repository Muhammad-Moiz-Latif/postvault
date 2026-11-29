import { useMySavedPosts } from "../queries/useMySavedPosts";
import { flattenOffsetPages } from "../../../lib/pagination";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { useNavigate } from "react-router";
import { Bookmark, BookmarkX, Heart, MessageCircle, User, Compass, BookOpen, ArrowUpRight } from "lucide-react";

export function SavedPosts() {
    const { data, isError, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useMySavedPosts();
    const savedPosts = flattenOffsetPages(data?.pages);
    const navigate = useNavigate();
    const unsavingId: string | null = null;

    if (isLoading) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-4 size-10 rounded-full border border-border bg-card flex items-center justify-center">
                        <div className="size-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    </div>
                    <p className="font-serif text-lg text-foreground">Opening your library</p>
                    <p className="mt-1 text-xs text-muted-foreground font-sans">Gathering your saved stories...</p>
                </div>
            </main>
        );
    }

    if (isError) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="max-w-sm text-center">
                    <div className="mx-auto mb-5 size-12 rounded-full border border-destructive/20 bg-destructive/8 flex items-center justify-center">
                        <BookmarkX size={20} className="text-destructive" />
                    </div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-destructive mb-2">Library error</p>
                    <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                        We couldn't open your library.
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground font-sans">
                        Please refresh the page and try again.
                    </p>
                </div>
            </main>
        );
    }

    const authorCount = new Set(savedPosts.map((p) => p.author.id)).size;

    return (
        <main className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 lg:py-12">
                {/* Header */}
                <header className="max-w-4xl mb-10">
                    <div className="flex items-center gap-3 mb-5">
                        <span className="size-9 rounded-full bg-primary/10 flex items-center justify-center">
                            <Bookmark size={16} className="text-primary" fill="currentColor" />
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-primary">
                            Your reading room
                        </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
                        <div>
                            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-none text-foreground">
                                Saved stories.
                            </h1>
                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground font-sans">
                                A quiet shelf for ideas you want to return to.
                            </p>
                        </div>

                        {savedPosts.length > 0 && (
                            <div className="flex items-center gap-5 pb-1">
                                <div>
                                    <p className="font-serif text-2xl text-foreground leading-none">{savedPosts.length}</p>
                                    <p className="mt-1 text-[9px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                        {savedPosts.length === 1 ? "Story" : "Stories"}
                                    </p>
                                </div>
                                <div className="h-8 w-px bg-border" />
                                <div>
                                    <p className="font-serif text-2xl text-foreground leading-none">{authorCount}</p>
                                    <p className="mt-1 text-[9px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                        {authorCount === 1 ? "Author" : "Authors"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                {savedPosts.length === 0 ? (
                    <section className="border-y border-border/60 py-20 sm:py-28 text-center">
                        <div className="mx-auto mb-6 size-14 rounded-full border border-border bg-card flex items-center justify-center">
                            <BookOpen size={21} className="text-primary" strokeWidth={1.5} />
                        </div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
                            Your shelf is empty
                        </p>
                        <h2 className="font-serif text-3xl font-semibold text-foreground mb-3">
                            Nothing saved yet.
                        </h2>
                        <p className="max-w-md mx-auto text-sm leading-relaxed text-muted-foreground font-sans mb-7 px-4">
                            When a story catches your attention, save it here and come back when you're ready.
                        </p>
                        <button
                            onClick={() => navigate("/app")}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 transition-opacity"
                        >
                            <Compass size={15} />
                            Explore stories
                        </button>
                    </section>
                ) : (
                    <section>
                        <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-1">
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                                Recently saved
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                                {savedPosts.length.toString().padStart(2, "0")}{hasNextPage ? "+" : ""} entries
                            </span>
                        </div>

                        <div className="divide-y divide-border/60">
                            {savedPosts.map((post) => (
                                <article
                                    key={post.id}
                                    onClick={() => navigate(`/app/${post.id}`)}
                                    className={`group py-7 sm:py-8 cursor-pointer transition-opacity ${unsavingId === post.id ? "opacity-50 pointer-events-none" : ""
                                        }`}
                                >
                                    <div className="flex gap-5 sm:gap-8">
                                        <div className="flex-1 min-w-0 order-1">
                                            <div className="flex items-center gap-2 mb-3">
                                                {post.author.img ? (
                                                    <img loading="lazy" decoding="async"
                                                        src={post.author.img}
                                                        alt={post.author.username}
                                                        className="size-6 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="size-6 rounded-full bg-muted flex items-center justify-center">
                                                        <User size={12} className="text-muted-foreground" />
                                                    </div>
                                                )}
                                                <span className="text-xs font-sans font-semibold text-foreground">
                                                    {post.author.username}
                                                </span>
                                                <span className="text-muted-foreground">·</span>
                                                <span className="text-[10px] text-muted-foreground font-mono">
                                                    {new Date(post.publishedAt).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                    })}
                                                </span>
                                            </div>

                                            <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-tight tracking-tight text-foreground group-hover:text-primary transition-colors">
                                                {post.title}
                                            </h2>

                                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2 font-sans max-w-2xl">
                                                {post.paragraph}
                                            </p>

                                            <div className="mt-4 flex items-center gap-3 flex-wrap">
                                                {post.tags?.slice(0, 3).map((tag, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="text-[10px] font-mono text-muted-foreground bg-muted/70 rounded-full px-2.5 py-1"
                                                    >
                                                        #{tag}
                                                    </span>
                                                ))}
                                                {post.tags && post.tags.length > 3 && (
                                                    <span className="text-[10px] font-mono text-muted-foreground">
                                                        +{post.tags.length - 3}
                                                    </span>
                                                )}

                                                <span className="text-[10px] text-muted-foreground font-mono">
                                                    ·
                                                </span>

                                                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                                                    <Heart size={11} />
                                                    {post.likes}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                                                    <MessageCircle size={11} />
                                                    {post.comments}
                                                </span>
                                            </div>
                                        </div>

                                        {post.img && (
                                            <div className="relative order-2 shrink-0 w-28 h-24 sm:w-44 sm:h-28 rounded-xl overflow-hidden bg-muted">
                                                <img loading="lazy" decoding="async"
                                                    src={post.img}
                                                    alt=""
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                                <div className="absolute top-2 right-2 size-7 rounded-full bg-background/85 backdrop-blur flex items-center justify-center">
                                                    <Bookmark size={13} className="text-primary" fill="currentColor" />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-5 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.15em] text-primary">
                                            Read story
                                            <ArrowUpRight size={12} />
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <InfiniteSentinel
                            hasNextPage={hasNextPage}
                            isFetchingNextPage={isFetchingNextPage}
                            fetchNextPage={fetchNextPage}
                        />
                    </section>
                )}
            </div>
        </main>
    );
}
