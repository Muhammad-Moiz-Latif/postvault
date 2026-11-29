import { Heart, MessageCircle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import type { FeedPost } from "../../types";
import { formatRelativeDate, readingTime } from "../../../lib/format";

type Props = {
    post: FeedPost;
    /** Position in the list; drives the staggered entrance of the first screenful. */
    index?: number;
};

export const PostCard = ({ post, index = 0 }: Props) => {
    const navigate = useNavigate();

    return (
        // The title link is stretched over the whole card (see `after:` below), so
        // the card is one keyboard-focusable link and the author / tag buttons sit above it.
        <article
            className="group enter relative py-8 sm:py-9"
            style={{ "--i": index } as React.CSSProperties}
        >
            <div className="flex gap-5 sm:gap-8">
                <div className="min-w-0 flex-1">
                    <div className="relative z-10 mb-3.5 inline-flex items-center gap-2.5">
                        <img
                            loading="lazy"
                            decoding="async"
                            src={post.author.img}
                            alt=""
                            className="size-6 rounded-full object-cover ring-1 ring-border"
                        />

                        <button
                            onClick={() => navigate(`/app/profile/${post.author.id}`)}
                            className="text-[13px] font-medium text-foreground hover:text-primary"
                        >
                            {post.author.username}
                        </button>

                        <span className="text-muted-foreground/50" aria-hidden>·</span>

                        <time className="text-[13px] text-muted-foreground" dateTime={post.createdAt}>
                            {formatRelativeDate(post.createdAt)}
                        </time>
                    </div>

                    <h2 className="max-w-2xl font-serif text-[1.5rem] font-medium leading-[1.14] tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
                        <Link
                            to={`/app/${post.id}`}
                            className="transition-colors duration-150 after:absolute after:inset-0 after:content-[''] group-hover:text-primary focus-visible:outline-offset-4"
                        >
                            {post.title}
                        </Link>
                    </h2>

                    <p className="mt-2.5 max-w-2xl line-clamp-2 text-[15px] leading-[1.6] text-muted-foreground">
                        {post.paragraph}
                    </p>

                    <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
                        {post.tags?.slice(0, 2).map((tag) => (
                            <button
                                key={tag}
                                onClick={() => navigate(`/app/tag/${tag}`)}
                                className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium transition-colors duration-150 hover:bg-primary/10 hover:text-primary"
                            >
                                {tag}
                            </button>
                        ))}

                        <span>{readingTime(post.paragraph)}</span>

                        <span className="ml-auto flex items-center gap-4 tnum">
                            <span className="inline-flex items-center gap-1.5">
                                <Heart className="size-4" strokeWidth={1.6} aria-hidden />
                                <span className="sr-only">Likes:</span>
                                {post.likecount}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden />
                                <span className="sr-only">Comments:</span>
                                {post.commentcount}
                            </span>
                        </span>
                    </div>
                </div>

                {post.img && (
                    <div className="relative mt-1 hidden h-[120px] w-[168px] shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60 sm:block md:h-[128px] md:w-[184px]">
                        <img
                            loading="lazy"
                            decoding="async"
                            src={post.img}
                            alt=""
                            className="size-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                        />
                    </div>
                )}
            </div>
        </article>
    );
};
