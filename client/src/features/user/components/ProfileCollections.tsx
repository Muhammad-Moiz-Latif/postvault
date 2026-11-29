import type { ReactNode } from "react";
import { ArrowUpRight, Bookmark, Heart } from "lucide-react";
import { InfiniteSentinel } from "../../../components/InfiniteSentinel";
import type { Person, PostAuthor } from "../../types";

// Shared by MyProfile and PublicProfile (they previously each carried an
// identical copy of these two components).

type PaginationProps = {
    hasNextPage?: boolean;
    isFetchingNextPage?: boolean;
    fetchNextPage?: () => unknown;
};

type CollectionHeaderProps = {
    eyebrow: string;
    title: string;
    description: string;
    emptyIcon: ReactNode;
    emptyTitle: string;
    emptyDescription: string;
};

type CollectionPost = {
    id: string;
    title: string;
    paragraph: string;
    img: string;
    tags?: string[];
    author?: PostAuthor;
    publishedAt?: string;
    likedAt?: string;
};

function EmptyState({ eyebrow, emptyIcon, emptyTitle, emptyDescription }: CollectionHeaderProps) {
    return (
        <div className="border-b border-border/60 py-24 text-center sm:py-28">
            <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full border border-border bg-card text-primary">
                {emptyIcon}
            </div>

            <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-muted-foreground">
                {eyebrow}
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
                {emptyTitle}
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                {emptyDescription}
            </p>
        </div>
    );
}

function SectionHeader({ eyebrow, title, description }: Pick<CollectionHeaderProps, "eyebrow" | "title" | "description">) {
    return (
        <div className="flex flex-col justify-between gap-4 border-b border-border/60 py-7 sm:flex-row sm:items-end">
            <div>
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-primary">
                    {eyebrow}
                </p>

                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                    {title}
                </h2>
            </div>

            <p className="max-w-xs text-xs leading-5 text-muted-foreground sm:text-right">
                {description}
            </p>
        </div>
    );
}

/* ================================================================
   POST COLLECTION
================================================================ */

type PostCollectionProps = CollectionHeaderProps & PaginationProps & {
    posts: CollectionPost[];
    onNavigate: (path: string) => void;
    formatDate: (date: string) => string;
    dateKey: "publishedAt" | "likedAt";
    /** Show the author row (name + date). Otherwise a "Saved" / "Liked" row is shown. */
    showAuthor: boolean;
    /** Used when posts carry no author of their own (e.g. a profile's own posts). */
    author?: PostAuthor;
    liked?: boolean;
};

export function PostCollection({
    posts,
    onNavigate,
    formatDate,
    dateKey,
    showAuthor,
    author,
    liked = false,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    ...header
}: PostCollectionProps) {
    if (posts.length === 0) {
        return <EmptyState {...header} />;
    }

    return (
        <section>
            <SectionHeader {...header} />

            <div className="divide-y divide-border/60">
                {posts.map((post) => {
                    const postAuthor = author ?? post.author;
                    const date = post[dateKey] ?? "";

                    return (
                        <article
                            key={post.id}
                            onClick={() => onNavigate(`/app/${post.id}`)}
                            className="group relative cursor-pointer py-7 sm:py-8"
                        >
                            <div className="absolute inset-y-3 -inset-x-4 -z-10 rounded-2xl bg-primary/[0.025] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                            <div className="flex gap-5 sm:gap-8">
                                <div className="min-w-0 flex-1">
                                    {showAuthor && postAuthor && (
                                        <div className="mb-3 flex items-center gap-2">
                                            <img
                                                src={postAuthor.img}
                                                alt={postAuthor.username}
                                                loading="lazy"
                                                decoding="async"
                                                className="size-6 rounded-full object-cover ring-1 ring-border"
                                            />

                                            <span className="text-[10px] font-semibold text-foreground">
                                                {postAuthor.username}
                                            </span>

                                            <span className="text-muted-foreground/35">·</span>

                                            <span className="text-[9px] font-mono text-muted-foreground">
                                                {formatDate(date)}
                                            </span>
                                        </div>
                                    )}

                                    {!showAuthor && (
                                        <div className="mb-3 flex items-center gap-2">
                                            {liked ? (
                                                <Heart size={12} className="text-primary" fill="currentColor" />
                                            ) : (
                                                <Bookmark size={12} className="text-primary" fill="currentColor" />
                                            )}

                                            <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
                                                {liked ? "Liked" : "Saved"} {formatDate(date)}
                                            </span>
                                        </div>
                                    )}

                                    <h3 className="font-serif text-xl font-semibold leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-primary sm:text-2xl">
                                        {post.title}
                                    </h3>

                                    <p className="mt-2.5 max-w-2xl line-clamp-2 text-sm leading-6 text-muted-foreground">
                                        {post.paragraph}
                                    </p>

                                    <div className="mt-4 flex items-center gap-2">
                                        {post.tags?.slice(0, 2).map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-muted/70 px-2.5 py-1 text-[9px] font-medium text-muted-foreground"
                                            >
                                                #{tag}
                                            </span>
                                        ))}

                                        <span className="ml-auto hidden items-center gap-1 text-[9px] font-mono uppercase tracking-[0.16em] text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                                            Read
                                            <ArrowUpRight size={11} />
                                        </span>
                                    </div>
                                </div>

                                {post.img && (
                                    <div className="relative mt-1 hidden h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-muted sm:block sm:h-28 sm:w-40">
                                        <img
                                            src={post.img}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                                        />

                                        {liked && (
                                            <div className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-background/85 backdrop-blur">
                                                <Heart size={11} className="text-primary" fill="currentColor" />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>

            {fetchNextPage && (
                <InfiniteSentinel
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage ?? false}
                    fetchNextPage={fetchNextPage}
                />
            )}
        </section>
    );
}

/* ================================================================
   PEOPLE COLLECTION
================================================================ */

type PeopleCollectionProps = CollectionHeaderProps & PaginationProps & {
    people: Person[];
    navigate: (path: string) => void;
    dateLabel: string;
};

export function PeopleCollection({
    people,
    navigate,
    dateLabel,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    ...header
}: PeopleCollectionProps) {
    if (people.length === 0) {
        return <EmptyState {...header} />;
    }

    return (
        <section>
            <SectionHeader {...header} />

            <div className="divide-y divide-border/60">
                {people.map((person) => (
                    <button
                        key={person.id}
                        onClick={() => navigate(`/app/profile/${person.id}`)}
                        className="group flex w-full items-center gap-4 py-6 text-left transition-all"
                    >
                        <img
                            src={person.img}
                            alt={person.username}
                            loading="lazy"
                            decoding="async"
                            className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border transition-all group-hover:ring-primary/40"
                        />

                        <div className="min-w-0 flex-1">
                            <h3 className="font-serif text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">
                                {person.username}
                            </h3>

                            <p className="mt-1 text-[10px] font-mono text-muted-foreground">
                                {dateLabel}{" "}
                                {new Date(person.followedOn).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                })}
                            </p>
                        </div>

                        <span className="hidden items-center gap-1 text-[9px] font-mono uppercase tracking-[0.16em] text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                            Visit
                            <ArrowUpRight size={11} />
                        </span>
                    </button>
                ))}
            </div>

            {fetchNextPage && (
                <InfiniteSentinel
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage ?? false}
                    fetchNextPage={fetchNextPage}
                />
            )}
        </section>
    );
}
