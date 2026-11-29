import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Heart, MessageCircle, PenLine, Trash2 } from "lucide-react";
import { useMyPosts } from "../queries/useMyPosts";
import { detailedPostQueryOptions } from "../../posts/queries/useDetailedPost";
import { useDeletePost } from "../../posts/queries/useDeletePost";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { ConfirmModal, EmptyState, PageHeader, PageSkeleton, PrimaryAction } from "../../../components/PageKit";
import { formatLongDate } from "../../../lib/format";
import type { MyPost } from "../../types";
import { cld } from "../../../lib/image";

type FilterType = "ALL" | "DRAFT" | "PUBLISHED";

const FILTERS: { type: FilterType; label: string; param: string | null }[] = [
    { type: "ALL", label: "All", param: null },
    { type: "PUBLISHED", label: "Published", param: "published" },
    { type: "DRAFT", label: "Drafts", param: "drafts" },
];

export default function MyPosts() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { mutate, isPending: deleting } = useDeletePost();

    const [searchParams, setSearchParams] = useSearchParams();
    const [toDelete, setToDelete] = useState<MyPost | null>(null);

    const filterParam = searchParams.get("filter");
    const filter: FilterType = filterParam === "published" ? "PUBLISHED" : filterParam === "drafts" ? "DRAFT" : "ALL";

    // Filtering and pagination both happen on the server.
    const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useMyPosts(filter);

    const posts: MyPost[] = data?.pages.flatMap((page) => page.data?.posts ?? []) ?? [];

    // Totals are computed server-side over ALL posts and arrive with the first page.
    const stats = data?.pages[0]?.data?.stats;
    const counts: Record<FilterType, number> = {
        ALL: stats?.total ?? 0,
        PUBLISHED: stats?.published ?? 0,
        DRAFT: stats?.drafts ?? 0,
    };

    function confirmDelete() {
        if (!toDelete) return;

        mutate(toDelete.id, {
            onSuccess: () => {
                toast.success("Post deleted");
                setToDelete(null);
            },
            onError: (error) => {
                console.error(error);
                toast.error("Could not delete post");
                setToDelete(null);
            },
        });
    }

    if (isLoading) return <PageSkeleton />;

    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto w-full max-w-[1100px] px-5 pb-28 pt-10 sm:px-8 sm:pt-14 lg:px-10">
                <PageHeader
                    title="My stories"
                    description={
                        stats
                            ? `${stats.published} published · ${stats.drafts} ${stats.drafts === 1 ? "draft" : "drafts"} · ${stats.totalLikes} likes · ${stats.totalComments} comments`
                            : undefined
                    }
                    action={
                        <PrimaryAction onClick={() => navigate("/app/posts/new")}>
                            <PenLine size={16} aria-hidden />
                            Write a story
                        </PrimaryAction>
                    }
                />

                <nav aria-label="Filter stories" className="flex gap-7 border-b border-border">
                    {FILTERS.map(({ type, label, param }) => {
                        const active = filter === type;

                        return (
                            <button
                                key={type}
                                onClick={() => setSearchParams(param ? { filter: param } : {})}
                                aria-current={active ? "page" : undefined}
                                className={`-mb-px flex items-center gap-2 border-b-2 py-4 text-[15px] font-semibold transition-colors duration-150 ${active
                                    ? "border-primary text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                {label}
                                <span className="tnum text-[13px] font-medium text-muted-foreground">{counts[type]}</span>
                            </button>
                        );
                    })}
                </nav>

                {posts.length === 0 ? (
                    <EmptyState
                        title={
                            filter === "DRAFT"
                                ? "No drafts"
                                : filter === "PUBLISHED"
                                    ? "Nothing published yet"
                                    : "You haven't written anything yet"
                        }
                        description={
                            filter === "DRAFT"
                                ? "Drafts you save while writing appear here."
                                : "Your first story is one blank page away."
                        }
                        action={
                            <PrimaryAction onClick={() => navigate("/app/posts/new")}>
                                <PenLine size={16} aria-hidden />
                                Write a story
                            </PrimaryAction>
                        }
                    />
                ) : (
                    <div className="mt-6 space-y-5">
                        {posts.map((post, i) => (
                            <article
                                key={post.id}
                                onMouseEnter={() => queryClient.prefetchQuery(detailedPostQueryOptions(post.id))}
                                className="group enter card-rich relative overflow-hidden p-5 sm:p-6"
                                style={{ "--i": Math.min(i, 7) } as React.CSSProperties}
                            >
                                <div className="flex gap-5 sm:gap-8">
                                    <div className="min-w-0 flex-1">
                                        <p className="mb-2.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${post.status === "PUBLISHED"
                                                    ? "bg-primary/10 text-primary"
                                                    : "bg-muted text-muted-foreground"
                                                    }`}
                                            >
                                                {post.status === "PUBLISHED" ? "Published" : "Draft"}
                                            </span>
                                            <span>
                                                {post.status === "PUBLISHED" && post.publishedAt
                                                    ? formatLongDate(post.publishedAt)
                                                    : `Updated ${new Date(post.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                                            </span>
                                        </p>

                                        <h2 className="max-w-3xl font-serif text-[1.6rem] font-medium leading-[1.12] tracking-[-0.02em] sm:text-[1.9rem]">
                                            <Link
                                                to={`/app/posts/edit/${post.id}`}
                                                className="transition-colors duration-150 after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
                                            >
                                                {post.title || "Untitled draft"}
                                            </Link>
                                        </h2>

                                        {post.paragraph && (
                                            <p className="mt-2.5 max-w-2xl line-clamp-2 text-[15px] leading-6 text-muted-foreground">
                                                {post.paragraph}
                                            </p>
                                        )}

                                        <div className="relative z-10 mt-4 flex items-center gap-5 text-[13px] text-muted-foreground">
                                            <span className="tnum inline-flex items-center gap-1.5">
                                                <Heart size={15} strokeWidth={1.6} className={post.likedbyme ? "fill-primary text-primary" : ""} aria-hidden />
                                                {post.likes || 0}
                                                <span className="sr-only">likes</span>
                                            </span>
                                            <span className="tnum inline-flex items-center gap-1.5">
                                                <MessageCircle size={15} strokeWidth={1.6} aria-hidden />
                                                {post.comments || 0}
                                                <span className="sr-only">comments</span>
                                            </span>

                                            <button
                                                onClick={() => setToDelete(post)}
                                                className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium transition-colors duration-150 hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 size={14} aria-hidden />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    {post.img && (
                                        <div className="relative mt-1 hidden h-[120px] w-[168px] shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60 sm:block">
                                            <img
                                                loading="lazy"
                                                decoding="async"
                                                {...cld(post.img, { w: 168, h: 120 })}
                                                alt=""
                                                className="size-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                                            />
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                <InfiniteSentinel hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
            </div>

            {toDelete && (
                <ConfirmModal
                    title="Delete this story?"
                    description={`"${toDelete.title || "Untitled draft"}" and its comments will be permanently removed.`}
                    confirmLabel="Delete story"
                    destructive
                    pending={deleting}
                    onConfirm={confirmDelete}
                    onClose={() => setToDelete(null)}
                />
            )}
        </main>
    );
}
