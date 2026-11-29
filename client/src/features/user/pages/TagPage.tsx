import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { PostCard } from "../../posts/components/PostCard";
import { useAllPosts } from "../../posts/queries/useAllPosts";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { EmptyState, PageHeader, PageSkeleton, PrimaryAction } from "../../../components/PageKit";

export const TagPage = () => {
    const navigate = useNavigate();
    const { tag = "" } = useParams<{ tag: string }>();

    // The server filters by tag, so every post under it is reachable by paging.
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch } = useAllPosts(tag);

    const posts = useMemo(() => data?.pages.flatMap((page) => page.data?.posts ?? []) ?? [], [data]);

    const relatedTags = useMemo(() => {
        const counts: Record<string, number> = {};

        posts.forEach((post) =>
            post.tags?.forEach((t) => {
                if (t.toLowerCase() !== tag.toLowerCase()) counts[t] = (counts[t] || 0) + 1;
            })
        );

        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 8)
            .map(([t]) => t);
    }, [posts, tag]);

    if (isLoading) return <PageSkeleton />;

    if (isError) {
        return (
            <EmptyState
                title="Couldn't load these stories"
                description="Check your connection and try again."
                action={<PrimaryAction onClick={() => refetch()}>Try again</PrimaryAction>}
            />
        );
    }

    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto w-full max-w-[1100px] px-5 pb-28 pt-10 sm:px-8 sm:pt-14 lg:px-10">
                <PageHeader
                    title={`#${tag}`}
                    description={
                        posts.length > 0
                            ? `${posts.length}${hasNextPage ? "+" : ""} ${posts.length === 1 ? "story" : "stories"} filed under this topic.`
                            : undefined
                    }
                />

                {relatedTags.length > 0 && (
                    <nav aria-label="Related topics" className="flex flex-wrap items-center gap-2 border-b border-border/70 py-4">
                        <span className="pr-2 text-[13px] font-medium text-muted-foreground">Related</span>
                        {relatedTags.map((t) => (
                            <Link
                                key={t}
                                to={`/app/tag/${t}`}
                                className="rounded-full border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 transition-colors duration-150 hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                            >
                                {t}
                            </Link>
                        ))}
                    </nav>
                )}

                {posts.length === 0 ? (
                    <EmptyState
                        title={`Nothing under #${tag} yet`}
                        description="Be the first to write about it."
                        action={<PrimaryAction onClick={() => navigate("/app/posts/new")}>Write a story</PrimaryAction>}
                    />
                ) : (
                    <div className="divide-y divide-border/70">
                        {posts.map((post, i) => (
                            <PostCard key={post.id} post={post} index={i < 8 ? i : 0} />
                        ))}
                    </div>
                )}

                <InfiniteSentinel hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
            </div>
        </main>
    );
};
