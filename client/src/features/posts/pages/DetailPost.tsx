import { useParams, useNavigate } from "react-router";
import { useDetailedPost } from "../queries/useDetailedPost";
import { useComments } from "../queries/useComments";
import { useReactToPost } from "../queries/useReactToPost";
import { useState } from "react";
import {
    Bookmark,
    Heart,
    MessageCircle,
    Share2,
    Loader2,
    ArrowLeft,
} from "lucide-react";
import { useComment } from "../queries/useComment";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Comment } from "../components/Comment";
import { useSavePost } from "../queries/useSavePost";
import { useFollow } from "../../user/queries/useFollow";
import { useAuth } from "../../../context/authContext";
import { formatLongDate, readingTime } from "../../../lib/format";
import { Words } from "../../../components/Fx";
import { cld } from "../../../lib/image";

export const DetailPost = () => {
    const { postId } = useParams();
    const { auth } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data, isSuccess, isPending } = useDetailedPost(postId || "");
    const {
        comments,
        hasNextPage: hasMoreComments,
        fetchNextPage: loadMoreComments,
        isFetchingNextPage: loadingMoreComments,
    } = useComments(postId || "");
    const [commentText, setCommentText] = useState("");

    const { mutate: CommentOnPost, isPending: loadingComment } = useComment();
    const { mutate: ReactToPost } = useReactToPost(postId!);
    const { mutate: SavePost } = useSavePost(postId!);
    const { mutate: Follow } = useFollow(postId!);

    const post = data?.data;

    async function handleShare() {
        const url = window.location.href;

        try {
            if (navigator.share) {
                await navigator.share({ title: post?.title, url });
            } else {
                await navigator.clipboard.writeText(url);
                toast.success("Link copied");
            }
        } catch {
            // The user closed the share sheet; nothing to report.
        }
    }

    function handleComment() {
        if (!commentText.trim()) return;

        CommentOnPost(
            { postId, comment: commentText },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ["post", postId] });
                    queryClient.invalidateQueries({ queryKey: ["post-comments", postId] });
                    queryClient.invalidateQueries({ queryKey: ["all-posts"] });
                    setCommentText("");
                    toast.success("Response published");
                },
                onError: (error) => {
                    console.error(error);
                    toast.error("Failed to publish response");
                },
            }
        );
    }

    if (isPending) return <ArticleSkeleton />;

    if (!isSuccess || !post) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <h2 className="font-serif text-3xl font-medium tracking-tight text-foreground">
                        Story not found
                    </h2>
                    <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
                        It may have been deleted, or it's a draft that isn't yours.
                    </p>
                    <button
                        onClick={() => navigate("/app")}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-foreground/85"
                    >
                        <ArrowLeft size={15} aria-hidden />
                        Back to feed
                    </button>
                </div>
            </div>
        );
    }

    // Body text is stored as one string; blank lines separate paragraphs.
    const paragraphs = post.paragraph.split(/\n{2,}/).filter((p) => p.trim().length > 0);

    return (
        <article className="min-h-screen bg-background">
            <div className="read-progress" aria-hidden />

            {/* Reading bar */}
            <header className="sticky top-[72px] z-30 border-b border-border/70 bg-background">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
                    <button
                        onClick={() => navigate(-1)}
                        className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                        <ArrowLeft
                            size={16}
                            aria-hidden
                            className="transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:-translate-x-0.5"
                        />
                        Back
                    </button>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => SavePost()}
                            className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-muted"
                            aria-label={post.savedbyme ? "Remove from saved" : "Save story"}
                            aria-pressed={post.savedbyme}
                        >
                            <Bookmark
                                size={18}
                                strokeWidth={1.5}
                                className={post.savedbyme ? "fill-primary text-primary" : "text-muted-foreground"}
                            />
                        </button>
                        <button
                            onClick={handleShare}
                            className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-muted"
                            aria-label="Share story"
                        >
                            <Share2 size={18} strokeWidth={1.5} className="text-muted-foreground" />
                        </button>
                    </div>
                </div>
            </header>

            <main>
                {/* One text column for title, byline and body so everything shares a left edge. */}
                <div className="hero-wash hero-fade">
                <section className="mx-auto max-w-3xl px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-20">
                    {post.status === "DRAFT" && (
                        <p className="mb-6 inline-flex rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary">
                            Draft · only you can see this
                        </p>
                    )}

                    {post.tags?.[0] && (
                        <p className="enter mb-5 font-serif text-xl text-muted-foreground" style={{ "--i": 0 } as React.CSSProperties}>
                            Filed under{" "}
                            <button
                                onClick={() => navigate(`/app/tag/${post.tags[0]}`)}
                                className="italic text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
                            >
                                {post.tags[0]}
                            </button>
                        </p>
                    )}

                    <h1 className="font-serif text-[clamp(2.6rem,6.2vw,5rem)] font-normal leading-[0.98] tracking-[-0.035em] text-foreground">
                        <Words text={post.title} />
                    </h1>

                    <div
                        className="enter mt-10 flex flex-col gap-5 border-t border-foreground/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
                        style={{ "--i": 5 } as React.CSSProperties}
                    >
                        <div className="flex items-center gap-3.5">
                            <button
                                onClick={() => navigate(`/app/profile/${post.author.id}`)}
                                className="shrink-0"
                                aria-label={`View ${post.author.username}'s profile`}
                            >
                                <img
                                    {...cld(post.author.img, { w: 48, h: 48 })}
                                    alt=""
                                    className="size-12 rounded-full object-cover ring-2 ring-card shadow-[0_6px_14px_-6px_rgb(36_33_29/0.4)]"
                                />
                            </button>

                            <div>
                                <button
                                    onClick={() => navigate(`/app/profile/${post.author.id}`)}
                                    className="block text-[15px] font-semibold text-foreground transition-colors duration-150 hover:text-primary"
                                >
                                    {post.author.username}
                                </button>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    <time dateTime={post.createdAt}>{formatLongDate(post.createdAt)}</time>
                                    <span aria-hidden> · </span>
                                    {readingTime(post.paragraph)}
                                </p>
                            </div>
                        </div>

                        {auth.user_id != post.author.id && (
                            <button
                                onClick={() => Follow(post.author.id)}
                                className={`self-start rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 sm:self-auto ${post.followedbyme
                                    ? "border border-primary/30 bg-accent text-foreground"
                                    : "border border-foreground/25 text-foreground hover:border-primary/50 hover:bg-accent"
                                    }`}
                            >
                                {post.followedbyme ? "Following" : "Follow"}
                            </button>
                        )}
                    </div>
                </section>
                </div>

                {post.img && (
                    <figure className="enter relative mx-auto -mt-2 max-w-5xl px-0 sm:px-8" style={{ "--i": 6 } as React.CSSProperties}>
                        <img
                            {...cld(post.img, { w: 1024, h: 448 })}
                            alt=""
                            className="aspect-[16/8] w-full bg-muted object-cover shadow-[0_28px_56px_-24px_rgb(36_33_29/0.5)] ring-1 ring-border sm:aspect-[16/7] sm:rounded-2xl"
                        />
                    </figure>
                )}

                <section className="mx-auto max-w-3xl px-5 pt-10 sm:px-8 sm:pt-14">
                    {post.tags?.length > 0 && (
                        <div className="mb-9 flex flex-wrap gap-2">
                            {post.tags.map((tag) => (
                                <button
                                    key={tag}
                                    onClick={() => navigate(`/app/tag/${tag}`)}
                                    className="rounded-full bg-muted px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-primary/10 hover:text-primary"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="post-body">
                        {paragraphs.map((text, i) => (
                            <p key={i} className="whitespace-pre-line">
                                {text}
                            </p>
                        ))}
                    </div>

                    {/* Engagement */}
                    <div className="mt-14 flex items-center justify-between rounded-2xl border border-border bg-card px-3 py-3 shadow-[inset_0_1px_0_var(--paper-hi),0_10px_26px_-16px_rgb(36_33_29/0.25)]">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => ReactToPost()}
                                className="group inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors duration-150 hover:bg-muted"
                                aria-pressed={post.likedbyme}
                                aria-label={post.likedbyme ? "Unlike" : "Like"}
                            >
                                <span
                                    className={`flex size-9 items-center justify-center rounded-full transition-colors duration-150 ${post.likedbyme ? "bg-primary/10" : ""}`}
                                >
                                    <Heart
                                        size={19}
                                        strokeWidth={1.5}
                                        className={post.likedbyme ? "heart-pop fill-primary text-primary" : "text-muted-foreground"}
                                    />
                                </span>
                                <span className={`tnum text-sm font-semibold ${post.likedbyme ? "text-primary" : "text-muted-foreground"}`}>
                                    {post.likes}
                                </span>
                            </button>

                            <span className="inline-flex items-center gap-2 py-1 pl-3 pr-3 text-muted-foreground">
                                <MessageCircle size={19} strokeWidth={1.5} aria-hidden />
                                <span className="tnum text-sm font-semibold">
                                    {post.commentcount}
                                    <span className="sr-only"> responses</span>
                                </span>
                            </span>
                        </div>
                    </div>
                </section>

                {/* Responses */}
                <section className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8">
                    <div className="mb-8">
                        <h2 className="font-serif text-[clamp(2.2rem,4vw,3rem)] font-normal leading-none tracking-[-0.03em] text-foreground">
                            <em className="text-primary">Responses</em>{" "}
                            <span className="tnum text-muted-foreground">({post.commentcount})</span>
                        </h2>
                    </div>

                    <div className="mb-12 rounded-2xl border border-border bg-card p-4 shadow-[inset_0_1px_0_var(--paper-hi),0_10px_26px_-16px_rgb(36_33_29/0.25)] transition-[border-color,box-shadow] duration-200 focus-within:border-primary/60 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_14%,transparent),0_10px_26px_-16px_rgb(36_33_29/0.25)] sm:p-5">
                        <label htmlFor="response" className="sr-only">
                            Your response
                        </label>
                        <textarea
                            id="response"
                            placeholder="Add a response…"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={4}
                            className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
                        />
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
                            <button
                                disabled={loadingComment || !commentText.trim()}
                                onClick={handleComment}
                                className="ml-auto inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {loadingComment ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" aria-hidden />
                                        Publishing
                                    </>
                                ) : (
                                    "Respond"
                                )}
                            </button>
                        </div>
                    </div>

                    {comments.length > 0 ? (
                        <>
                            <div className="divide-y divide-border/70">
                                {comments.map((comment) => (
                                    <div key={comment.id} className="py-7 first:pt-0 last:pb-0">
                                        <Comment comment={comment} depth={0} postId={postId!} />
                                    </div>
                                ))}
                            </div>

                            {hasMoreComments && (
                                <div className="mt-8 flex justify-center">
                                    <button
                                        onClick={() => loadMoreComments()}
                                        disabled={loadingMoreComments}
                                        className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted disabled:opacity-60"
                                    >
                                        {loadingMoreComments && <Loader2 size={14} className="animate-spin" aria-hidden />}
                                        Show more responses
                                    </button>
                                </div>
                            )}
                        </>
                    ) : post.commentcount > 0 ? null : (
                        <div className="border-t border-border py-14 text-center">
                            <h3 className="font-serif text-xl font-medium text-foreground">No responses yet</h3>
                            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                                Be the first to respond to this story.
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </article>
    );
};

/* Same silhouette as the loaded article, so nothing jumps when it arrives. */
function ArticleSkeleton() {
    return (
        <div className="min-h-screen bg-background" role="status" aria-label="Loading story">
            <div className="mx-auto max-w-3xl px-5 pt-20 sm:px-8">
                <div className="skeleton mb-6 h-4 w-32" />
                <div className="skeleton mb-3 h-12 w-full" />
                <div className="skeleton mb-10 h-12 w-3/4" />
                <div className="mb-12 flex items-center gap-3.5 border-t border-border pt-6">
                    <div className="skeleton size-11 !rounded-full" />
                    <div className="space-y-2">
                        <div className="skeleton h-4 w-36" />
                        <div className="skeleton h-3.5 w-48" />
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="skeleton h-5 w-full" />
                    <div className="skeleton h-5 w-full" />
                    <div className="skeleton h-5 w-5/6" />
                    <div className="skeleton h-5 w-full" />
                    <div className="skeleton h-5 w-2/3" />
                </div>
            </div>
        </div>
    );
}
