import { Heart, MessageCircle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import type { FeedPost } from "../../types";
import { formatRelativeDate, readingTime } from "../../../lib/format";
import { cld } from "../../../lib/image";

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
            className="group enter card-rich overflow-hidden p-5 sm:p-6"
            style={{ "--i": index } as React.CSSProperties}
        >
            <div className="flex gap-5 sm:gap-7">
                <div className="min-w-0 flex-1">
                    <div className="relative z-10 mb-3.5 inline-flex items-center gap-2.5">
                        <img
                            loading="lazy"
                            decoding="async"
                            {...cld(post.author.img, { w: 28, h: 28 })}
                            alt=""
                            className="size-7 rounded-full object-cover ring-2 ring-card"
                        />

                        <button
                            onClick={() => navigate(`/app/profile/${post.author.id}`)}
                            className="text-[13px] font-semibold text-foreground hover:text-primary"
                        >
                            {post.author.username}
                        </button>

                        <span className="text-muted-foreground/50" aria-hidden>·</span>

                        <time className="text-[13px] text-muted-foreground" dateTime={post.createdAt}>
                            {formatRelativeDate(post.createdAt)}
                        </time>
                    </div>

                    <h2 className="max-w-2xl font-serif text-[1.6rem] font-normal leading-[1.1] tracking-[-0.025em] text-foreground sm:text-[2rem]">
                        <Link
                            to={`/app/${post.id}`}
                            className="transition-colors duration-200 after:absolute after:inset-0 after:content-[''] group-hover:text-primary focus-visible:outline-offset-4"
                        >
                            {post.title}
                        </Link>
                    </h2>

                    <p className="mt-3 max-w-2xl line-clamp-2 text-[15px] leading-[1.6] text-muted-foreground">
                        {post.paragraph}
                    </p>

                    <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
                        {post.tags?.slice(0, 2).map((tag) => (
                            <button
                                key={tag}
                                onClick={() => navigate(`/app/tag/${tag}`)}
                                className="rounded-full bg-muted px-3 py-1 text-xs font-medium transition-colors duration-200 hover:bg-primary hover:text-primary-foreground"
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
                    <div className="relative hidden h-[148px] w-[196px] shrink-0 self-center overflow-hidden rounded-lg bg-muted shadow-[0_10px_22px_-12px_rgb(36_33_29/0.4)] ring-1 ring-border/60 transition-transform duration-500 ease-out sm:block md:h-[160px] md:w-[216px] [@media(hover:hover)]:group-hover:-rotate-[1.5deg]">
                        <img
                            loading="lazy"
                            decoding="async"
                            {...cld(post.img, { w: 216, h: 160 })}
                            alt=""
                            className="size-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.07]"
                        />
                    </div>
                )}
            </div>
        </article>
    );
};
