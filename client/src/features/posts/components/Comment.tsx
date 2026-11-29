import { useQueryClient } from "@tanstack/react-query";
import { useReactToComment } from "../queries/useReactToComment";
import { useReply } from "../queries/useReply";
import { useState } from "react";
import { toast } from "sonner";
import type { CommentsinDetailedPost } from "../../types";
import { useAuth } from "../../../context/authContext";
import { useDeleteComment } from "../queries/useDeleteComment";
import { useEditComment } from "../queries/useEditComment";
import { Heart, MoreVertical, Loader2 } from "lucide-react";
import { cld } from "../../../lib/image";

interface CommentProps {
    comment: CommentsinDetailedPost;
    depth: number;
    postId: string;
}

const MAX_DEPTH = 1;

export const Comment = ({ comment, depth, postId }: CommentProps) => {
    const queryClient = useQueryClient();
    const { auth } = useAuth();
    const { mutate: ReactToComment } = useReactToComment(postId);
    const { mutate: ReplyToComment, isPending: replying } = useReply();
    const { mutate: DeleteComment, isPending: deleting } = useDeleteComment(postId);
    const { mutate: EditComment, isPending: editing } = useEditComment(postId);

    const [isEdit, setIsEdit] = useState(false);
    const [editValue, setEditValue] = useState(comment.text);
    const [isReplying, setIsReplying] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [showActions, setShowActions] = useState(false);

    const isOwner = auth.user_id === comment.author.id;
    const canReply = depth < MAX_DEPTH;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor(
            (now.getTime() - date.getTime()) / (1000 * 60 * 60)
        );

        if (diffInHours < 1) return "Just now";
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
        });
    };

    function handleCommentLike() {
        ReactToComment(comment.id, {
            onError: (error) => {
                console.error(error);
                toast.error("Failed to like comment");
            },
        });
    }

    function handleReplySubmit() {
        if (!replyText.trim()) return;

        ReplyToComment(
            { postId, parentId: comment.id, comment: replyText },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ["post", postId] });
                    queryClient.invalidateQueries({ queryKey: ["post-comments", postId] });
                    setReplyText("");
                    setIsReplying(false);
                    toast.success("Reply published");
                },
                onError: (error) => {
                    console.error(error);
                    toast.error("Failed to reply");
                },
            }
        );
    }

    function handleDeleteComment() {
        if (!confirm("Delete this comment? This action cannot be undone.")) return;

        DeleteComment(
            { postId, commentId: comment.id },
            {
                onSuccess: () => toast.success("Comment deleted"),
                onError: (error) => {
                    console.error(error);
                    toast.error("Failed to delete comment");
                },
            }
        );
    }

    function handleEdit() {
        if (!editValue.trim()) return;

        EditComment(
            { commentId: comment.id, postId, comment: editValue },
            {
                onSuccess: () => {
                    setIsEdit(false);
                    toast.success("Comment updated");
                },
                onError: (error) => {
                    console.error(error);
                    toast.error("Failed to update comment");
                },
            }
        );
    }

    return (
        <div className={depth > 0 ? "ml-5 sm:ml-12 pl-4 sm:pl-6 border-l border-border" : ""}>
            <div className="flex gap-3.5">
                <img loading="lazy" decoding="async"
                    {...cld(comment.author.img, { w: 40, h: 40 })}
                    alt={comment.author.username}
                    className="size-9 sm:size-10 rounded-full object-cover shrink-0 ring-1 ring-border"
                />

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-sans text-xs sm:text-sm font-semibold text-foreground">
                                    {comment.author.username}
                                </span>
                                <span className="text-[13px] text-muted-foreground">
                                    {formatDate(comment.createdAt)}
                                </span>
                            </div>
                        </div>

                        {isOwner && (
                            <div className="relative shrink-0">
                                <button
                                    onClick={() => setShowActions(!showActions)}
                                    className="size-8 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label="Comment actions"
                                >
                                    <MoreVertical size={15} />
                                </button>

                                {showActions && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-10"
                                            onClick={() => setShowActions(false)}
                                        />
                                        <div className="pop-in absolute right-0 top-9 z-20 w-36 origin-top-right overflow-hidden rounded-xl border border-border bg-card shadow-lg">
                                            <button
                                                onClick={() => {
                                                    setIsEdit(true);
                                                    setShowActions(false);
                                                }}
                                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted transition-colors duration-150"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleDeleteComment();
                                                    setShowActions(false);
                                                }}
                                                className="w-full px-4 py-2.5 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors duration-150"
                                            >
                                                {deleting ? "Deleting..." : "Delete"}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {isEdit ? (
                        <div className="mb-3">
                            <textarea
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                rows={3}
                                className="w-full rounded-xl border border-border/70 bg-card px-4 py-3 text-sm leading-relaxed font-sans text-foreground resize-none outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                            />
                            <div className="flex gap-2 mt-2">
                                <button
                                    onClick={handleEdit}
                                    disabled={editing || !editValue.trim()}
                                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 disabled:opacity-40 transition-opacity"
                                >
                                    {editing && <Loader2 size={12} className="animate-spin" />}
                                    {editing ? "Saving" : "Save"}
                                </button>
                                <button
                                    onClick={() => {
                                        setIsEdit(false);
                                        setEditValue(comment.text);
                                    }}
                                    className="px-4 py-1.5 rounded-full text-xs font-medium font-sans text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-[15px] leading-[1.65] text-foreground/90 whitespace-pre-wrap mb-3">
                            {comment.text}
                        </p>
                    )}

                    {!isEdit && (
                        <div className="flex items-center gap-5">
                            <button
                                onClick={handleCommentLike}
                                className="flex items-center gap-1.5 group"
                            >
                                <span
                                    className={`size-7 rounded-full flex items-center justify-center transition-colors ${comment.likedByMe ? "bg-primary/10" : "group-hover:bg-muted"
                                        }`}
                                >
                                    <Heart
                                        size={14}
                                        strokeWidth={1.5}
                                        className={
                                            comment.likedByMe
                                                ? "fill-primary text-primary"
                                                : "text-muted-foreground group-hover:text-foreground"
                                        }
                                    />
                                </span>
                                <span
                                    className={`tnum text-[13px] font-semibold ${comment.likedByMe ? "text-primary" : "text-muted-foreground"
                                        }`}
                                >
                                    {comment.likes}
                                </span>
                            </button>

                            {canReply && (
                                <button
                                    onClick={() => setIsReplying(!isReplying)}
                                    className="text-[13px] font-semibold text-muted-foreground hover:text-foreground transition-colors duration-150"
                                >
                                    {isReplying ? "Cancel" : "Reply"}
                                </button>
                            )}

                            {comment.replies?.length > 0 && (
                                <span className="text-[13px] text-muted-foreground">
                                    {comment.replies.length} {comment.replies.length === 1 ? "reply" : "replies"}
                                </span>
                            )}
                        </div>
                    )}

                    {isReplying && canReply && (
                        <div className="mt-4 rounded-xl border border-border/70 bg-card p-3">
                            <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write a reply..."
                                rows={3}
                                className="w-full bg-transparent text-sm leading-relaxed font-sans text-foreground placeholder:text-muted-foreground resize-none outline-none"
                            />
                            <div className="mt-2 pt-2 border-t border-border/50 flex justify-end">
                                <button
                                    disabled={replying || !replyText.trim()}
                                    onClick={handleReplySubmit}
                                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 disabled:opacity-40 transition-opacity"
                                >
                                    {replying && <Loader2 size={12} className="animate-spin" />}
                                    {replying ? "Replying" : "Reply"}
                                </button>
                            </div>
                        </div>
                    )}

                    {comment.replies?.length > 0 && (
                        <div className="mt-6 space-y-6">
                            {comment.replies.map((reply) => (
                                <Comment
                                    key={reply.id}
                                    comment={reply}
                                    depth={depth + 1}
                                    postId={postId}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
