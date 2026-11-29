import { useParams, useNavigate } from "react-router";
import { useDetailedPost } from "../queries/useDetailedPost";
import { useReactToPost } from "../queries/useReactToPost";
import { useState } from "react";
import {
    Bookmark,
    Heart,
    MessageCircle,
    Share2,
    MoreHorizontal,
    Loader2,
    ArrowLeft,
    Clock3,
    Sparkles,
} from "lucide-react";
import { useComment } from "../queries/useComment";
import { useComments } from "../queries/useComments";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Comment } from "../components/Comment";
import { useSavePost } from "../queries/useSavePost";
import { useFollow } from "../../user/queries/useFollow";
import { useAuth } from "../../../context/authContext";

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

    const calculateReadingTime = (text: string) => {
        const words = text.trim().split(/\s+/).length;
        const minutes = Math.max(1, Math.ceil(words / 200));
        return `${minutes} min read`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    function handleLike() {
        ReactToPost();
    }

    function handleSave() {
        SavePost();
    }

    function handleFollow(followingId: string) {
        Follow(followingId);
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

    if (isPending) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="size-12 rounded-full border border-border bg-card flex items-center justify-center shadow-sm">
                        <Loader2 className="size-5 animate-spin text-primary" />
                    </div>
                    <div className="text-center">
                        <p className="font-serif text-lg text-foreground">Opening the story</p>
                        <p className="text-xs text-muted-foreground font-sans mt-1">
                            Just a moment...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (!isSuccess || !post) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-6">
                <div className="text-center max-w-md">
                    <div className="mx-auto mb-6 size-14 rounded-full border border-border bg-card flex items-center justify-center">
                        <Sparkles className="size-5 text-primary" strokeWidth={1.5} />
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">
                        404 · Story unavailable
                    </p>
                    <h2 className="font-serif text-3xl font-semibold text-foreground mb-3">
                        This story has wandered off.
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground font-sans mb-7">
                        This post may have been deleted or made private.
                    </p>
                    <button
                        onClick={() => navigate("/app")}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold font-sans hover:opacity-90 transition-opacity"
                    >
                        <ArrowLeft size={15} />
                        Back to feed
                    </button>
                </div>
            </div>
        );
    }

    return (
        <article className="min-h-screen bg-background">
            {/* Reading header */}
            <header className="sticky top-[72px] z-30 border-b border-border/60 bg-background/90 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 text-xs font-medium font-sans text-muted-foreground hover:text-foreground transition-colors group"
                    >
                        <span className="size-8 rounded-full border border-border/70 bg-card flex items-center justify-center group-hover:border-primary/40 transition-colors">
                            <ArrowLeft size={14} />
                        </span>
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-mono">
                        <span className="size-1.5 rounded-full bg-primary" />
                        Reading
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleSave}
                            className="size-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors group"
                            aria-label="Save post"
                        >
                            <Bookmark
                                size={17}
                                strokeWidth={1.5}
                                className={
                                    post.savedbyme
                                        ? "fill-primary text-primary"
                                        : "text-muted-foreground group-hover:text-foreground"
                                }
                            />
                        </button>
                        <button
                            className="size-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors group"
                            aria-label="Share post"
                        >
                            <Share2
                                size={17}
                                strokeWidth={1.5}
                                className="text-muted-foreground group-hover:text-foreground"
                            />
                        </button>
                        <button
                            className="size-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors group"
                            aria-label="More options"
                        >
                            <MoreHorizontal
                                size={18}
                                strokeWidth={1.5}
                                className="text-muted-foreground group-hover:text-foreground"
                            />
                        </button>
                    </div>
                </div>
            </header>

            <main>
                {/* Article intro */}
                <section className="max-w-4xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
                    {post.status === "DRAFT" && (
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5">
                            <span className="size-1.5 rounded-full bg-primary" />
                            <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-primary">
                                Draft
                            </span>
                        </div>
                    )}

                    <div className="max-w-3xl">
                        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground mb-5">
                            {post.tags?.[0] ? `Filed under ${post.tags[0]}` : "PostVault Journal"}
                        </p>

                        <h1 className="font-serif text-[2.65rem] sm:text-5xl lg:text-[4.15rem] font-semibold leading-[0.98] tracking-[-0.035em] text-foreground text-balance">
                            {post.title}
                        </h1>
                    </div>

                    <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-t border-border/60 pt-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate(`/app/profile/${post.author.id}`)}
                                className="shrink-0"
                            >
                                <img
                                    src={post.author.img}
                                    alt={post.author.username}
                                    className="size-11 rounded-full object-cover ring-1 ring-border hover:ring-primary/40 transition-all"
                                />
                            </button>

                            <div>
                                <button
                                    onClick={() => navigate(`/app/profile/${post.author.id}`)}
                                    className="block font-sans text-sm font-semibold text-foreground hover:text-primary transition-colors"
                                >
                                    {post.author.username}
                                </button>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground font-sans">
                                    <time>{formatDate(post.createdAt)}</time>
                                    <span>·</span>
                                    <span className="inline-flex items-center gap-1">
                                        <Clock3 size={11} />
                                        {calculateReadingTime(post.paragraph)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {auth.user_id != post.author.id && (
                            <button
                                onClick={() => handleFollow(post.author.id)}
                                className={`self-start sm:self-auto px-4 py-2 rounded-full text-xs font-semibold font-sans transition-all ${post.followedbyme
                                        ? "bg-accent text-foreground border border-primary/25"
                                        : "border border-foreground/20 text-foreground hover:border-primary/50 hover:bg-accent"
                                    }`}
                            >
                                {post.followedbyme ? "Following" : "Follow"}
                            </button>
                        )}
                    </div>
                </section>

                {/* Hero image */}
                {post.img && (
                    <figure className="max-w-6xl mx-auto px-0 sm:px-8">
                        <div className="relative overflow-hidden sm:rounded-2xl bg-muted">
                            <img
                                src={post.img}
                                alt={post.title}
                                className="w-full aspect-[16/8] sm:aspect-[16/7] object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                        </div>
                    </figure>
                )}

                {/* Article body */}
                <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14">
                    {post.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-10">
                            {post.tags.map((tag) => (
                                <button
                                    key={tag}
                                    onClick={() => navigate(`/app/tag/${tag}`)}
                                    className="px-3 py-1.5 rounded-full bg-muted/80 text-muted-foreground text-[11px] font-sans font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                    #{tag}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="relative">
                        <div className="absolute -left-6 top-1 hidden md:block h-12 w-px bg-primary/50" />
                        <p className="font-serif text-[1.16rem] sm:text-[1.28rem] leading-[1.9] text-foreground whitespace-pre-wrap">
                            {post.paragraph}
                        </p>
                    </div>

                    {/* Engagement */}
                    <div className="mt-12 py-5 border-y border-border/60 flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <button
                                onClick={handleLike}
                                className="flex items-center gap-2 group"
                            >
                                <span
                                    className={`size-9 rounded-full flex items-center justify-center transition-colors ${post.likedbyme
                                            ? "bg-primary/10"
                                            : "group-hover:bg-muted"
                                        }`}
                                >
                                    <Heart
                                        size={18}
                                        strokeWidth={1.5}
                                        className={
                                            post.likedbyme
                                                ? "fill-primary text-primary"
                                                : "text-muted-foreground group-hover:text-foreground"
                                        }
                                    />
                                </span>
                                <span
                                    className={`text-xs font-sans font-semibold ${post.likedbyme
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                        }`}
                                >
                                    {post.likes}
                                </span>
                            </button>

                            <div className="flex items-center gap-2">
                                <span className="size-9 rounded-full flex items-center justify-center">
                                    <MessageCircle
                                        size={18}
                                        strokeWidth={1.5}
                                        className="text-muted-foreground"
                                    />
                                </span>
                                <span className="text-xs font-sans font-semibold text-muted-foreground">
                                    {post.commentcount}
                                </span>
                            </div>
                        </div>

                        <span className="hidden sm:block text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                            End of story
                        </span>
                    </div>
                </section>

                {/* Responses */}
                <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-16 pb-24">
                    <div className="flex items-end justify-between gap-4 mb-8">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary mb-2">
                                The conversation
                            </p>
                            <h2 className="font-serif text-3xl font-semibold text-foreground">
                                Responses
                            </h2>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">
                            {post.commentcount.toString().padStart(2, "0")}
                        </span>
                    </div>

                    {/* Comment composer */}
                    <div className="relative mb-12 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
                        <textarea
                            placeholder="Add something worth saying..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={4}
                            className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/70 resize-none outline-none text-sm leading-relaxed font-sans"
                        />
                        <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-between gap-3">
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted-foreground hidden sm:block">
                                Be thoughtful
                            </span>
                            <button
                                disabled={loadingComment || !commentText.trim()}
                                onClick={handleComment}
                                className="ml-auto inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                            >
                                {loadingComment ? (
                                    <>
                                        <Loader2 size={13} className="animate-spin" />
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
                            <div className="divide-y divide-border/60">
                                {comments.map((comment) => (
                                    <div key={comment.id} className="py-7 first:pt-0 last:pb-0">
                                        <Comment
                                            comment={comment}
                                            depth={0}
                                            postId={postId!}
                                        />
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
                        <div className="py-16 text-center border-t border-border/60">
                            <div className="mx-auto mb-5 size-12 rounded-full bg-muted flex items-center justify-center">
                                <MessageCircle
                                    size={20}
                                    strokeWidth={1.5}
                                    className="text-muted-foreground"
                                />
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                                Start the conversation
                            </h3>
                            <p className="max-w-sm mx-auto text-xs leading-relaxed text-muted-foreground font-sans">
                                No responses yet. Share the first thoughtful reaction to this story.
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </article>
    );
};
