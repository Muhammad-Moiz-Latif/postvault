import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import { EmptyState } from "../../../components/PageKit";
import { PostCard } from "../../posts/components/PostCard";
import type { FeedPost, Person, PostAuthor } from "../../types";
import { cld } from "../../../lib/image";

// Shared by MyProfile and PublicProfile: a paginated list of stories or people.

type PaginationProps = {
    hasNextPage?: boolean;
    isFetchingNextPage?: boolean;
    fetchNextPage?: () => unknown;
};

type ListPost = {
    id: string;
    title: string;
    paragraph: string;
    img: string;
    tags?: string[];
    author?: PostAuthor;
    publishedAt?: string;
    likes: number;
    comments: number;
};

function Sentinel({ hasNextPage, isFetchingNextPage, fetchNextPage }: PaginationProps) {
    if (!fetchNextPage) return null;

    return (
        <InfiniteSentinel
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage ?? false}
            fetchNextPage={fetchNextPage}
        />
    );
}

export function PostCollection({
    posts,
    author,
    emptyTitle,
    emptyDescription,
    ...pagination
}: PaginationProps & {
    posts: ListPost[];
    /** Used for posts that don't carry their own author (a profile's own stories). */
    author?: PostAuthor;
    emptyTitle: string;
    emptyDescription: string;
}) {
    if (posts.length === 0) {
        return <EmptyState title={emptyTitle} description={emptyDescription} />;
    }

    const cards: FeedPost[] = posts.flatMap((p) => {
        const postAuthor = p.author ?? author;
        if (!postAuthor) return [];

        return {
            id: p.id,
            title: p.title,
            paragraph: p.paragraph,
            img: p.img,
            tags: p.tags ?? [],
            createdAt: p.publishedAt ?? "",
            author: postAuthor,
            likecount: p.likes,
            commentcount: p.comments,
        };
    });

    return (
        <section>
            <div className="space-y-5">
                {cards.map((post, i) => (
                    <PostCard key={post.id} post={post} index={i < 8 ? i : 0} />
                ))}
            </div>
            <Sentinel {...pagination} />
        </section>
    );
}

export function PeopleCollection({
    people,
    dateLabel,
    emptyTitle,
    emptyDescription,
    ...pagination
}: PaginationProps & {
    people: Person[];
    dateLabel: string;
    emptyTitle: string;
    emptyDescription: string;
}) {
    const navigate = useNavigate();

    if (people.length === 0) {
        return <EmptyState title={emptyTitle} description={emptyDescription} />;
    }

    return (
        <section>
            <div className="divide-y divide-border/70">
                {people.map((person, i) => (
                    <button
                        key={person.id}
                        onClick={() => navigate(`/app/profile/${person.id}`)}
                        className="group enter flex w-full items-center gap-4 py-5 text-left"
                        style={{ "--i": i < 8 ? i : 0 } as React.CSSProperties}
                    >
                        <img
                            {...cld(person.img, { w: 48, h: 48 })}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="size-12 shrink-0 rounded-full object-cover ring-1 ring-border"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="font-serif text-xl font-medium tracking-tight transition-colors duration-150 group-hover:text-primary">
                                {person.username}
                            </p>
                            <p className="mt-0.5 text-[13px] text-muted-foreground">
                                {dateLabel}{" "}
                                {new Date(person.followedOn).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                })}
                            </p>
                        </div>

                        <ArrowUpRight
                            size={16}
                            aria-hidden
                            className="text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                        />
                    </button>
                ))}
            </div>
            <Sentinel {...pagination} />
        </section>
    );
}
