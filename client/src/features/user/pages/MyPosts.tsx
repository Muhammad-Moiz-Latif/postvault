import { useState } from "react";
import type { MyPost } from "../../types";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { useMyPosts } from "../queries/useMyPosts";
import { useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { detailedPostQueryOptions } from "../../posts/queries/useDetailedPost";
import { useDeletePost } from "../../posts/queries/useDeletePost";
import { toast } from "sonner";
import {
    Heart,
    MessageCircle,
    Edit3,
    Trash2,
    Eye,
    Clock,
    TrendingUp,
    FileText,
    PenLine,
    ArrowUpRight,
    BookOpen,
    Sparkles,
} from "lucide-react";

type FilterType = "ALL" | "DRAFT" | "PUBLISHED";

export default function MyPosts() {
    const queryClient = useQueryClient();
    const { mutate } = useDeletePost();

    const [searchParams, setSearchParams] = useSearchParams();
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const navigate = useNavigate();

    const filterParam = searchParams.get("filter");

    const filter: FilterType =
        filterParam === "published"
            ? "PUBLISHED"
            : filterParam === "drafts"
                ? "DRAFT"
                : "ALL";

    // Filtering and pagination both happen on the server.
    const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useMyPosts(filter);

    const filteredPosts: MyPost[] = data?.pages.flatMap((page) => page.data?.posts ?? []) ?? [];

    // Totals are computed server-side over ALL posts and arrive with the first page.
    const serverStats = data?.pages[0]?.data?.stats;

    const stats = {
        total: serverStats?.total ?? 0,
        published: serverStats?.published ?? 0,
        drafts: serverStats?.drafts ?? 0,
        totalLikes: serverStats?.totalLikes ?? 0,
        totalComments: serverStats?.totalComments ?? 0,
        totalResponses: (serverStats?.totalLikes ?? 0) + (serverStats?.totalComments ?? 0),
    };

    function handleDeletePost(postId: string, e: React.MouseEvent) {
        e.stopPropagation();

        if (
            !confirm(
                "Are you sure you want to delete this post? This action cannot be undone."
            )
        ) {
            return;
        }

        setDeletingId(postId);

        mutate(postId, {
            onSuccess: () => {
                toast.success("Post deleted successfully");
                setDeletingId(null);
            },

            onError: (error) => {
                console.error(error);
                toast.error("Could not delete post");
                setDeletingId(null);
            },
        });
    }

    const setFilter = (type: FilterType) => {
        if (type === "ALL") {
            setSearchParams({});
        } else if (type === "PUBLISHED") {
            setSearchParams({ filter: "published" });
        } else {
            setSearchParams({ filter: "drafts" });
        }
    };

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
                        Opening your archive
                    </p>

                    <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                        Gathering your stories...
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            {/* Ambient editorial glow */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-56 left-1/2 size-[38rem] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-3xl" />
                <div className="absolute top-[40rem] -left-48 size-96 rounded-full bg-primary/[0.02] blur-3xl" />
            </div>

            <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
                {/* ------------------------------------------------ */}
                {/* HEADER */}
                {/* ------------------------------------------------ */}

                <section className="pt-9 sm:pt-14 lg:pt-16">
                    <div className="flex items-center gap-3">
                        <span className="size-1.5 rounded-full bg-primary" />

                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary/80">
                            The Writing Desk
                        </span>

                        <span className="h-px w-10 bg-border" />
                    </div>

                    <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="font-serif text-[3.4rem] font-semibold leading-[0.9] tracking-[-0.05em] sm:text-6xl lg:text-[5.2rem]">
                                My Stories
                            </h1>

                            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground">
                                Your collection of published pieces, unfinished
                                thoughts, and stories still finding their shape.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/app/posts/new")}
                            className="group inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
                        >
                            <PenLine size={14} strokeWidth={1.6} />

                            Write a Story

                            <ArrowUpRight
                                size={13}
                                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        </button>
                    </div>

                    {/* Editorial statistics */}
                    <div className="mt-12 border-y border-border/60">
                        <div className="grid grid-cols-2 sm:grid-cols-4">
                            <ArchiveStat
                                value={stats.total}
                                label="Stories"
                            />

                            <ArchiveStat
                                value={stats.published}
                                label="Published"
                                bordered
                            />

                            <ArchiveStat
                                value={stats.drafts}
                                label="Drafts"
                                bordered
                            />

                            <ArchiveStat
                                value={stats.totalResponses}
                                label="Reader responses"
                                bordered
                            />
                        </div>
                    </div>
                </section>

                {/* ------------------------------------------------ */}
                {/* CONTENT */}
                {/* ------------------------------------------------ */}

                <section className="grid grid-cols-1 gap-14 pb-28 pt-14 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-20 lg:pt-16">
                    <div className="min-w-0">
                        {/* Filters - FIXED SCROLLBAR */}
                        <nav className="border-b border-border/60">
                            <div className="flex items-center gap-7 overflow-x-auto overflow-y-hidden scrollbar-none">
                                {(
                                    [
                                        "ALL",
                                        "PUBLISHED",
                                        "DRAFT",
                                    ] as FilterType[]
                                ).map((type) => {
                                    const active = filter === type;

                                    const count =
                                        type === "ALL"
                                            ? stats.total
                                            : type === "PUBLISHED"
                                                ? stats.published
                                                : stats.drafts;

                                    const label =
                                        type === "ALL"
                                            ? "All stories"
                                            : type === "PUBLISHED"
                                                ? "Published"
                                                : "Drafts";

                                    return (
                                        <button
                                            key={type}
                                            onClick={() => setFilter(type)}
                                            className={`group relative flex shrink-0 items-center gap-2 pb-4 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${active
                                                ? "text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            {label}

                                            <span
                                                className={`font-mono text-[9px] ${active
                                                    ? "text-primary"
                                                    : "text-muted-foreground/50"
                                                    }`}
                                            >
                                                {count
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

                        {/* Section heading */}
                        <div className="flex flex-col justify-between gap-3 border-b border-border/60 py-7 sm:flex-row sm:items-end">
                            <div>
                                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                                    {filter === "ALL"
                                        ? "The archive"
                                        : filter === "PUBLISHED"
                                            ? "Out in the world"
                                            : "Still becoming"}
                                </p>

                                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                                    {filter === "ALL"
                                        ? "Your writing"
                                        : filter === "PUBLISHED"
                                            ? "Published stories"
                                            : "Drafts"}
                                </h2>
                            </div>

                            <p className="max-w-xs text-xs leading-5 text-muted-foreground sm:text-right">
                                {filteredPosts.length}{" "}
                                {filteredPosts.length === 1
                                    ? "story"
                                    : "stories"}{" "}
                                in this collection.
                            </p>
                        </div>

                        {/* Empty state */}
                        {filteredPosts.length === 0 && (
                            <EmptyArchive
                                filter={filter}
                                onCreate={() => navigate("/app/posts/new")}
                            />
                        )}

                        {/* Posts */}
                        <div className="divide-y divide-border/60">
                            {filteredPosts.map((post) => (
                                <article
                                    key={post.id}
                                    onMouseEnter={() => {
                                        queryClient.prefetchQuery(
                                            detailedPostQueryOptions(post.id)
                                        );
                                    }}
                                    onClick={() =>
                                        navigate(`edit/${post.id}`)
                                    }
                                    className={`group relative cursor-pointer py-8 sm:py-9 ${deletingId === post.id
                                        ? "pointer-events-none opacity-40"
                                        : ""
                                        }`}
                                >
                                    <div className="absolute inset-y-3 -inset-x-4 -z-10 rounded-2xl bg-primary/[0.025] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                    <div className="flex gap-5 sm:gap-8">
                                        <div className="min-w-0 flex-1">
                                            {/* Metadata */}
                                            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] ${post.status ===
                                                        "PUBLISHED"
                                                        ? "text-primary"
                                                        : "text-muted-foreground"
                                                        }`}
                                                >
                                                    {post.status ===
                                                        "PUBLISHED" ? (
                                                        <Eye size={11} />
                                                    ) : (
                                                        <Clock size={11} />
                                                    )}

                                                    {post.status ===
                                                        "PUBLISHED"
                                                        ? "Published"
                                                        : "Draft"}
                                                </span>

                                                <span className="text-muted-foreground/30">
                                                    ·
                                                </span>

                                                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                                                    {post.status ===
                                                        "PUBLISHED" &&
                                                        post.publishedAt
                                                        ? new Date(
                                                            post.publishedAt
                                                        ).toLocaleDateString(
                                                            "en-US",
                                                            {
                                                                month: "short",
                                                                day: "numeric",
                                                                year: "numeric",
                                                            }
                                                        )
                                                        : `Updated ${new Date(
                                                            post.updatedAt
                                                        ).toLocaleDateString(
                                                            "en-US",
                                                            {
                                                                month: "short",
                                                                day: "numeric",
                                                            }
                                                        )}`}
                                                </span>
                                            </div>

                                            {/* Title */}
                                            <h3 className="max-w-3xl font-serif text-2xl font-semibold leading-[1.08] tracking-[-0.025em] transition-colors group-hover:text-primary sm:text-[2rem]">
                                                {post.title}
                                            </h3>

                                            {/* Excerpt */}
                                            <p className="mt-3 max-w-2xl line-clamp-2 text-sm leading-6 text-muted-foreground">
                                                {post.paragraph}
                                            </p>

                                            {/* Bottom row */}
                                            <div className="mt-5 flex items-center gap-5">
                                                <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Heart
                                                            size={12}
                                                            className={
                                                                post.likedbyme
                                                                    ? "fill-primary text-primary"
                                                                    : ""
                                                            }
                                                        />
                                                        {post.likes || 0}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MessageCircle
                                                            size={12}
                                                        />
                                                        {post.comments || 0}
                                                    </span>
                                                </div>

                                                {post.tags &&
                                                    post.tags.length > 0 && (
                                                        <>
                                                            <span className="h-3 w-px bg-border" />

                                                            <div className="hidden items-center gap-2 sm:flex">
                                                                {post.tags
                                                                    .slice(
                                                                        0,
                                                                        2
                                                                    )
                                                                    .map(
                                                                        (
                                                                            tag
                                                                        ) => (
                                                                            <span
                                                                                key={
                                                                                    tag
                                                                                }
                                                                                className="text-[9px] font-medium text-muted-foreground"
                                                                            >
                                                                                #
                                                                                {
                                                                                    tag
                                                                                }
                                                                            </span>
                                                                        )
                                                                    )}
                                                            </div>
                                                        </>
                                                    )}

                                                <div className="ml-auto hidden items-center gap-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                                                    Edit
                                                    <ArrowUpRight size={11} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thumbnail */}
                                        {post.img && (
                                            <div className="relative mt-1 hidden h-28 w-40 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
                                                <img loading="lazy" decoding="async"
                                                    src={post.img}
                                                    alt={post.title}
                                                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                                                />

                                                <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Hover actions */}
                                    <div className="mt-5 flex items-center justify-end gap-2 sm:absolute sm:bottom-8 sm:right-0 sm:mt-0 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`edit/${post.id}`);
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[10px] font-semibold transition-colors hover:border-primary/40 hover:text-primary"
                                        >
                                            <Edit3 size={12} />
                                            Edit
                                        </button>

                                        <button
                                            onClick={(e) =>
                                                handleDeletePost(post.id, e)
                                            }
                                            disabled={
                                                deletingId === post.id
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                                        >
                                            <Trash2 size={12} />
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <InfiniteSentinel
                            hasNextPage={hasNextPage}
                            isFetchingNextPage={isFetchingNextPage}
                            fetchNextPage={fetchNextPage}
                        />
                    </div>

                    {/* Editorial sidebar */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-24">
                            <div className="border-t border-border pt-5">
                                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                                    Notes from the desk
                                </p>

                                <h3 className="mt-4 font-serif text-xl leading-[1.25] tracking-tight">
                                    Every published story started as a
                                    sentence you almost didn't write.
                                </h3>

                                <div className="mt-7 space-y-5 border-t border-border/60 pt-5">
                                    <DeskStat
                                        icon={<BookOpen size={12} />}
                                        label="Published"
                                        value={stats.published}
                                    />

                                    <DeskStat
                                        icon={<PenLine size={12} />}
                                        label="Still drafting"
                                        value={stats.drafts}
                                    />

                                    <DeskStat
                                        icon={<Heart size={12} />}
                                        label="Reader likes"
                                        value={stats.totalLikes}
                                    />

                                    <DeskStat
                                        icon={<MessageCircle size={12} />}
                                        label="Responses"
                                        value={stats.totalComments}
                                    />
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
                                    Keep the rough edges. They are often where
                                    the voice lives.
                                </p>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>
        </main>
    );
}

function ArchiveStat({
    value,
    label,
    bordered = false,
}: {
    value: number;
    label: string;
    bordered?: boolean;
}) {
    return (
        <div
            className={`py-5 sm:py-6 ${bordered ? "border-l border-border/60" : ""
                }`}
        >
            <div className="px-5 sm:px-7">
                <p className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                    {value}
                </p>

                <p className="mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {label}
                </p>
            </div>
        </div>
    );
}

function DeskStat({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: number;
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-muted-foreground">
                {icon}
                <span className="text-[10px] uppercase tracking-[0.12em]">
                    {label}
                </span>
            </div>

            <span className="font-serif text-lg font-semibold">
                {value}
            </span>
        </div>
    );
}

function EmptyArchive({
    filter,
    onCreate,
}: {
    filter: FilterType;
    onCreate: () => void;
}) {
    const isDraft = filter === "DRAFT";
    const isPublished = filter === "PUBLISHED";

    return (
        <div className="border-b border-border/60 py-24 text-center sm:py-28">
            <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                {isDraft ? (
                    <PenLine size={20} strokeWidth={1.5} />
                ) : isPublished ? (
                    <TrendingUp size={20} strokeWidth={1.5} />
                ) : (
                    <FileText size={20} strokeWidth={1.5} />
                )}
            </div>

            <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-muted-foreground">
                {isDraft
                    ? "The unfinished"
                    : isPublished
                        ? "The published"
                        : "The beginning"}
            </p>

            <h3 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
                {isDraft
                    ? "No drafts yet."
                    : isPublished
                        ? "Nothing published yet."
                        : "Your archive is empty."}
            </h3>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                {isDraft
                    ? "Start a thought and let it become something worth finishing."
                    : isPublished
                        ? "When you're ready to share your words, they'll appear here."
                        : "Your stories, once written, will find their place here."}
            </p>

            <button
                onClick={onCreate}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
                <PenLine size={14} />
                Write a Story
                <ArrowUpRight size={13} />
            </button>
        </div>
    );
}