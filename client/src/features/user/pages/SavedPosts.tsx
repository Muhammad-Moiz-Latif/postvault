import { useMemo } from "react";
import { useNavigate } from "react-router";
import { useMySavedPosts } from "../queries/useMySavedPosts";
import { flattenOffsetPages } from "../../../lib/pagination";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { PostCard } from "../../posts/components/PostCard";
import { EmptyState, PageHeader, PageSkeleton, PrimaryAction } from "../../../components/PageKit";
import type { FeedPost } from "../../types";

export function SavedPosts() {
    const navigate = useNavigate();
    const { data, isError, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useMySavedPosts();

    // Saved posts come back in a slightly different shape than feed posts.
    const posts: FeedPost[] = useMemo(
        () =>
            flattenOffsetPages(data?.pages).map((p) => ({
                id: p.id,
                title: p.title,
                paragraph: p.paragraph,
                img: p.img,
                tags: p.tags,
                createdAt: p.publishedAt,
                author: p.author,
                likecount: p.likes,
                commentcount: p.comments,
            })),
        [data]
    );

    if (isLoading) return <PageSkeleton />;

    if (isError) {
        return (
            <EmptyState
                title="Couldn't open your saved stories"
                description="Check your connection and try again."
                action={<PrimaryAction onClick={() => refetch()}>Try again</PrimaryAction>}
            />
        );
    }

    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto w-full max-w-[1100px] px-5 pb-28 pt-10 sm:px-8 sm:pt-14 lg:px-10">
                <PageHeader
                    title="Saved"
                    description={
                        posts.length > 0
                            ? `${posts.length}${hasNextPage ? "+" : ""} ${posts.length === 1 ? "story" : "stories"} you've kept for later.`
                            : undefined
                    }
                />

                {posts.length === 0 ? (
                    <EmptyState
                        title="Nothing saved yet"
                        description="Use the bookmark on any story to keep it here."
                        action={<PrimaryAction onClick={() => navigate("/app")}>Browse stories</PrimaryAction>}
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
}
