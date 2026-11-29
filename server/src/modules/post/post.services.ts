import { eq, and, or, sql } from 'drizzle-orm';
import { db } from '../../db';
import { PostTable } from '../../db/schema/posts';
import { CommentTable } from '../../db/schema/comments';
import { likeCommentTable } from '../../db/schema/like.comment';
import { likePostTable } from '../../db/schema/like.post';
import { savedPostTable } from '../../db/schema/saved.posts';
import { toOffsetPage } from '../../utils/pagination';

type PostStatus = "DRAFT" | "PUBLISHED";

// Reusable SQL fragments. `p` is always the alias of the posts table.
const likeCountOf = sql`(SELECT COUNT(*)::int FROM likepost lp WHERE lp."postId" = p.id)`;
const commentCountOf = sql`(SELECT COUNT(*)::int FROM comments c WHERE c."postId" = p.id)`;

export const postService = {

    async createPost(authorId: string, title: string, paragraph: string, tags: string[], imgURL: string | null, status: PostStatus) {
        const [post] = await db.insert(PostTable).values({
            authorId,
            title,
            paragraph,
            img: imgURL,
            tags,
            status,
            publishedAt: status === 'PUBLISHED' ? new Date() : null
        }).returning();

        return post;
    },

    async updatePost(
        postId: string,
        authorId: string,
        fields: { title?: string; paragraph?: string; tags?: string[]; imgURL?: string | null; status?: PostStatus }
    ) {
        const { title, paragraph, tags, imgURL, status } = fields;

        const [post] = await db.update(PostTable).set({
            title,
            paragraph,
            tags,
            // Only touch the image when a new one was uploaded (undefined = leave as is).
            img: imgURL ?? undefined,
            status,
            updatedAt: new Date(),
            // Stamp publishedAt only when the post actually becomes published;
            // later edits of an already-published post keep the original date.
            publishedAt: status === 'PUBLISHED'
                ? sql`CASE WHEN ${PostTable.status} = 'PUBLISHED' AND ${PostTable.publishedAt} IS NOT NULL THEN ${PostTable.publishedAt} ELSE now() END`
                : undefined,
        }).where(and(
            eq(PostTable.authorId, authorId),
            eq(PostTable.id, postId)
        )).returning();

        return post;
    },

    async deletePost(authorId: string, postId: string) {
        const [post] = await db.delete(PostTable).where(and(
            eq(PostTable.authorId, authorId),
            eq(PostTable.id, postId)
        )).returning();

        return post;
    },

    // A post can be interacted with (like, save, comment) when it is published,
    // or when the viewer is its author. Drafts of other people stay invisible.
    async getAccessiblePost(postId: string, userId: string) {
        const [post] = await db.select({ id: PostTable.id, authorId: PostTable.authorId })
            .from(PostTable)
            .where(and(
                eq(PostTable.id, postId),
                or(eq(PostTable.status, 'PUBLISHED'), eq(PostTable.authorId, userId))
            ))
            .limit(1);

        return post;
    },

    async getAllPosts(cursor?: string, limit: number = 10) {
        // Keyset pagination on (createdAt, id): stable even when several posts
        // share a timestamp. NULLS LAST matches the index definition so the
        // planner can walk the index instead of sorting.
        const cursorFilter = cursor
            ? sql`AND (p."createdAt", p.id) < (SELECT c."createdAt", c.id FROM posts c WHERE c.id = ${cursor})`
            : sql``;

        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p."createdAt",
                p.tags,
                json_build_object(
                    'id', u.id,
                    'username', u.username,
                    'img', u.img
                ) AS author,
                ${commentCountOf} AS commentcount,
                ${likeCountOf} AS likecount
            FROM posts p
            LEFT JOIN users u ON p."authorId" = u.id
            WHERE p.status = 'PUBLISHED' ${cursorFilter}
            ORDER BY p."createdAt" DESC NULLS LAST, p.id DESC NULLS LAST
            LIMIT ${limit + 1}
        `);

        // We asked for one extra row purely to know whether another page exists.
        const hasMore = result.rows.length > limit;
        const posts = hasMore ? result.rows.slice(0, limit) : result.rows;
        const nextCursor = hasMore ? (posts[posts.length - 1].id as string) : null;

        return { posts, nextCursor, hasMore };
    },

    // ---- likes / saves: one atomic toggle instead of read-then-write ----

    async togglePostLike(authorId: string, postId: string): Promise<'liked' | 'unliked'> {
        const removed = await db.delete(likePostTable).where(and(
            eq(likePostTable.authorId, authorId),
            eq(likePostTable.postId, postId)
        )).returning({ id: likePostTable.id });

        if (removed.length > 0) return 'unliked';

        await db.insert(likePostTable).values({ authorId, postId }).onConflictDoNothing({
            target: [likePostTable.authorId, likePostTable.postId]
        });

        return 'liked';
    },

    async toggleCommentLike(authorId: string, commentId: string): Promise<'liked' | 'unliked'> {
        const removed = await db.delete(likeCommentTable).where(and(
            eq(likeCommentTable.authorId, authorId),
            eq(likeCommentTable.commentId, commentId)
        )).returning({ id: likeCommentTable.id });

        if (removed.length > 0) return 'unliked';

        await db.insert(likeCommentTable).values({ authorId, commentId }).onConflictDoNothing({
            target: [likeCommentTable.authorId, likeCommentTable.commentId]
        });

        return 'liked';
    },

    async toggleSavePost(userId: string, postId: string): Promise<'saved' | 'unsaved'> {
        const removed = await db.delete(savedPostTable).where(and(
            eq(savedPostTable.userId, userId),
            eq(savedPostTable.postId, postId)
        )).returning({ postId: savedPostTable.postId });

        if (removed.length > 0) return 'unsaved';

        await db.insert(savedPostTable).values({ userId, postId }).onConflictDoNothing();

        return 'saved';
    },

    async commentExists(commentId: string) {
        const [comment] = await db.select({ id: CommentTable.id })
            .from(CommentTable)
            .where(eq(CommentTable.id, commentId))
            .limit(1);

        return comment;
    },

    // ---- comments ----

    async commmentOnPost(authorId: string, postId: string, comment: string) {
        const commented = await db.insert(CommentTable).values({
            authorId,
            postId,
            text: comment,
            updatedAt: null
        }).returning();

        return commented;
    },

    // The parent must be a comment on the same post, otherwise the reply would
    // either violate a FK (500) or attach to a different post's thread.
    async replyToComment(authorId: string, parentId: string, postId: string, comment: string) {
        const [parent] = await db.select({ id: CommentTable.id }).from(CommentTable).where(and(
            eq(CommentTable.id, parentId),
            eq(CommentTable.postId, postId)
        )).limit(1);

        if (!parent) return undefined;

        const [reply] = await db.insert(CommentTable).values({
            authorId,
            parentId,
            postId,
            text: comment
        }).returning();

        return reply;
    },

    // Comments can only be edited / deleted by the person who wrote them.
    async editComment(authorId: string, comment: string, postId: string, commentId: string) {
        const [editComment] = await db.update(CommentTable).set({
            text: comment,
            updatedAt: new Date()
        }).where(and(
            eq(CommentTable.id, commentId),
            eq(CommentTable.postId, postId),
            eq(CommentTable.authorId, authorId)
        )).returning();

        return editComment;
    },

    async deleteComment(authorId: string, commentId: string, postId: string) {
        const [deletedComment] = await db.delete(CommentTable).where(and(
            eq(CommentTable.id, commentId),
            eq(CommentTable.postId, postId),
            eq(CommentTable.authorId, authorId)
        )).returning();

        return deletedComment;
    },

    // ---- saved posts (paginated) ----

    async getSavedPosts(userId: string, limit: number, offset: number) {
        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p."publishedAt",
                p.tags,
                ${likeCountOf} AS likes,
                ${commentCountOf} AS comments,
                json_build_object(
                    'id', au.id,
                    'username', au.username,
                    'img', au.img
                ) AS author
            FROM saved_posts sp
            JOIN posts p ON p.id = sp."postId"
            JOIN users au ON au.id = p."authorId"
            WHERE sp."userId" = ${userId}
            ORDER BY sp."createdAt" DESC, p.id DESC
            LIMIT ${limit + 1} OFFSET ${offset}
        `);

        return toOffsetPage(result.rows, limit, offset);
    },

    // ---- single post with its whole comment tree ----

    async getPost(postId: string, viewerId: string) {

        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p.tags,
                p.status,
                p."createdAt",

                json_build_object(
                    'username', u.username,
                    'email', u.email,
                    'img', u.img,
                    'id', u.id
                ) AS author,

                ${likeCountOf} AS likes,

                EXISTS (
                    SELECT 1 FROM likepost lp
                    WHERE lp."postId" = p.id
                    AND lp."authorId" = ${viewerId}
                ) AS likedbyme,

                EXISTS (
                    SELECT 1 FROM saved_posts sp
                    WHERE sp."postId" = p.id
                    AND sp."userId" = ${viewerId}
                ) AS savedbyme,

                -- is the viewer following THIS post's author?
                EXISTS (
                    SELECT 1 FROM follows f
                    WHERE f."followerId" = ${viewerId}
                    AND f."followingId" = p."authorId"
                ) AS followedbyme,

                COALESCE(
                    (
                    SELECT json_agg(
                        json_build_object(
                        'id', c.id,
                        'text', c.text,
                        'createdAt', c."createdAt",
                        'author', json_build_object(
                            'username', cu.username,
                            'email', cu.email,
                            'img', cu.img,
                            'id', cu.id
                        ),
                        'likes', (
                            SELECT COUNT(*)::int
                            FROM likecomment lc
                            WHERE lc."commentId" = c.id
                        ),
                        'likedByMe',
                            EXISTS (
                            SELECT 1
                            FROM likecomment lc
                            WHERE lc."authorId" = ${viewerId}
                            AND lc."commentId" = c.id
                        ),
                        'replies', (
                            COALESCE(
                                (
                                SELECT json_agg(
                                    json_build_object(
                                        'id', rc.id,
                                        'text', rc.text,
                                        'createdAt', rc."createdAt",
                                        'author', json_build_object(
                                            'username', rcu.username,
                                            'email', rcu.email,
                                            'img', rcu.img,
                                            'id', rcu.id
                                         ),
                                        'likes', (
                                            SELECT COUNT(*)::int
                                            FROM likecomment lc
                                            WHERE lc."commentId" = rc.id
                                        ),
                                        'likedByMe',
                                            EXISTS (
                                            SELECT 1
                                            FROM likecomment lc
                                            WHERE lc."authorId" = ${viewerId}
                                            AND lc."commentId" = rc.id
                                        )
                                    ) ORDER BY rc."createdAt"
                                ) FROM comments rc
                                  JOIN users rcu
                                  ON rc."authorId" = rcu.id
                                  WHERE rc."parentId" = c.id
                            ), '[]' :: json )
                        )
                        ) ORDER BY c."createdAt"
                    )
                    FROM comments c
                    JOIN users cu ON cu.id = c."authorId"
                    WHERE c."postId" = p.id
                    AND c."parentId" IS NULL
                    ),
                    '[]' :: json
                ) AS comments

            FROM posts p
            JOIN users u ON u.id = p."authorId"
            WHERE p.id = ${postId}
            -- drafts are only visible to their author
            AND (p.status = 'PUBLISHED' OR p."authorId" = ${viewerId});
        `);

        return result.rows[0] || null;
    },

};
