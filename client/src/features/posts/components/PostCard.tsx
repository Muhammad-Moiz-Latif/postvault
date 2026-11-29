import { Bookmark, Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";

interface PostType {
    id: string;
    title: string;
    paragraph: string;
    img: string;
    createdAt: string;
    tags: Array<string>;
    author: {
        id: string;
        username: string;
        img: string;
    };
    commentcount: number;
    likecount: number;
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
        (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
};

const readingTime = (text: string) => {
    return `${Math.max(
        1,
        Math.ceil(text.trim().split(/\s+/).length / 200)
    )} min read`;
};

export const PostCard = ({ post }: { post: PostType; index?: number }) => {
    const navigate = useNavigate();
    const [isBookmarked, setIsBookmarked] = useState(false);

    const handleAuthorClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigate(`/app/profile/${post.author.id}`);
    };

    return (
        <article
            onClick={() => navigate(`/app/${post.id}`)}
            className="group relative cursor-pointer py-8 sm:py-9"
        >
            <div className="flex gap-5 sm:gap-7">
                <div className="min-w-0 flex-1">
                    {/* Author */}
                    <div
                        onClick={handleAuthorClick}
                        className="mb-4 inline-flex items-center gap-2.5"
                    >
                        <img loading="lazy" decoding="async"
                            src={post.author.img}
                            alt={post.author.username}
                            className="size-7 rounded-full object-cover ring-1 ring-border/50 transition-transform duration-300 group-hover:scale-105"
                        />

                        <div className="flex items-center gap-2 text-[11px] font-sans">
                            <span className="font-semibold text-foreground transition-colors hover:text-primary hover:underline">
                                {post.author.username}
                            </span>

                            <span className="text-muted-foreground/35">·</span>

                            <span className="text-muted-foreground">
                                {formatDate(post.createdAt)}
                            </span>
                        </div>
                    </div>

                    {/* Story */}
                    <h2 className="max-w-2xl font-serif text-[1.35rem] font-semibold leading-[1.16] tracking-[-0.025em] text-foreground transition-colors duration-200 group-hover:text-primary sm:text-[1.55rem]">
                        {post.title}
                    </h2>

                    <p className="mt-2.5 max-w-2xl line-clamp-2 text-[14px] leading-6 text-muted-foreground sm:text-[15px]">
                        {post.paragraph}
                    </p>

                    {/* Metadata + actions */}
                    <div className="mt-5 flex items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {post.tags?.slice(0, 2).map((tag) => (
                                <button
                                    key={tag}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/app/tag/${tag}`);
                                    }}
                                    className="rounded-full bg-muted/70 px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                                >
                                    #{tag}
                                </button>
                            ))}

                            <span className="hidden text-[10px] text-muted-foreground/55 sm:inline">
                                {readingTime(post.paragraph)}
                            </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
                            <div className="flex items-center gap-1 px-1.5">
                                <Heart
                                    className="size-3.5 transition-colors group-hover:text-primary/70"
                                    strokeWidth={1.6}
                                />
                                <span className="text-[10px] tabular-nums">
                                    {post.likecount}
                                </span>
                            </div>

                            <div className="flex items-center gap-1 px-1.5">
                                <MessageCircle
                                    className="size-3.5"
                                    strokeWidth={1.6}
                                />
                                <span className="text-[10px] tabular-nums">
                                    {post.commentcount}
                                </span>
                            </div>

                            <button
                                aria-label="Bookmark story"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsBookmarked(!isBookmarked);
                                }}
                                className="ml-1 rounded-full p-1.5 transition-all hover:bg-muted hover:text-foreground"
                            >
                                <Bookmark
                                    className={`size-3.5 ${isBookmarked
                                        ? "fill-current text-foreground"
                                        : ""
                                        }`}
                                    strokeWidth={1.6}
                                />
                            </button>

                            <button
                                aria-label="More options"
                                onClick={(e) => e.stopPropagation()}
                                className="rounded-full p-1.5 transition-all hover:bg-muted hover:text-foreground"
                            >
                                <MoreHorizontal
                                    className="size-3.5"
                                    strokeWidth={1.6}
                                />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Thumbnail */}
                {post.img && (
                    <div className="relative mt-1 hidden h-[104px] w-[140px] shrink-0 overflow-hidden rounded-xl bg-muted sm:block md:h-[112px] md:w-[152px]">
                        <img loading="lazy" decoding="async"
                            src={post.img}
                            alt=""
                            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-black/[0.03] transition-colors group-hover:bg-transparent" />
                    </div>
                )}
            </div>

        </article>
    );
};
