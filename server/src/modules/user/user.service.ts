import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db';
import { UserTable } from '../../db/schema/users';
import { FollowUserTable } from '../../db/schema/follow.user';
import { toOffsetPage } from '../../utils/pagination';

const likeCountOf = sql`(SELECT COUNT(*)::int FROM likepost lp WHERE lp."postId" = p.id)`;
const commentCountOf = sql`(SELECT COUNT(*)::int FROM comments c WHERE c."postId" = p.id)`;

export type MyPostsStatus = 'ALL' | 'DRAFT' | 'PUBLISHED';

export const userService = {

    async userExists(id: string) {
        const [user] = await db.select({ id: UserTable.id })
            .from(UserTable)
            .where(eq(UserTable.id, id))
            .limit(1);

        return user;
    },

    // ---- the signed-in user's own posts (keyset paginated) ----

    async getUserPosts(userId: string, status: MyPostsStatus, limit: number, cursor?: string) {
        const statusFilter = status === 'ALL' ? sql`` : sql`AND p.status = ${status}`;
        const cursorFilter = cursor
            ? sql`AND (p."createdAt", p.id) < (SELECT c."createdAt", c.id FROM posts c WHERE c.id = ${cursor} AND c."authorId" = ${userId})`
            : sql``;

        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p.tags,
                p.status,
                p."createdAt",
                p."updatedAt",
                p."publishedAt",
                ${commentCountOf} AS comments,
                ${likeCountOf} AS likes,
                EXISTS (
                    SELECT 1 FROM likepost lp
                    WHERE lp."authorId" = ${userId} AND lp."postId" = p.id
                ) AS likedbyme,
                EXISTS (
                    SELECT 1 FROM saved_posts sp
                    WHERE sp."userId" = ${userId} AND sp."postId" = p.id
                ) AS savedbyme
            FROM posts p
            WHERE p."authorId" = ${userId} ${statusFilter} ${cursorFilter}
            ORDER BY p."createdAt" DESC NULLS LAST, p.id DESC NULLS LAST
            LIMIT ${limit + 1}
        `);

        const hasMore = result.rows.length > limit;
        const posts = hasMore ? result.rows.slice(0, limit) : result.rows;
        const nextCursor = hasMore ? (posts[posts.length - 1].id as string) : null;

        return { posts, nextCursor, hasMore };
    },

    // Totals for the "my posts" header. Computed in SQL over ALL of the user's
    // posts so they stay correct no matter how many pages the client has loaded.
    async getUserPostStats(userId: string) {
        const result = await db.execute(sql`
            SELECT
                COUNT(*)::int AS total,
                (COUNT(*) FILTER (WHERE p.status = 'PUBLISHED'))::int AS published,
                (COUNT(*) FILTER (WHERE p.status = 'DRAFT'))::int AS drafts,
                COALESCE(SUM(${likeCountOf}), 0)::int AS "totalLikes",
                COALESCE(SUM(${commentCountOf}), 0)::int AS "totalComments"
            FROM posts p
            WHERE p."authorId" = ${userId}
        `);

        return result.rows[0];
    },

    // ---- profile: a slim header + counts; the lists have their own endpoints ----

    async getUserProfile(userId: string, viewerId: string) {
        const result = await db.execute(sql`
            SELECT
                u.id,
                u.username,
                u.email,
                u.img,
                u."createdAt",

                -- does the VIEWER follow this profile?
                EXISTS (
                    SELECT 1 FROM follows f
                    WHERE f."followerId" = ${viewerId} AND f."followingId" = u.id
                ) AS followedbyme,

                json_build_object(
                    'followers', (SELECT COUNT(*)::int FROM follows f WHERE f."followingId" = u.id),
                    'followings', (SELECT COUNT(*)::int FROM follows f WHERE f."followerId" = u.id),
                    'posts', (SELECT COUNT(*)::int FROM posts p
                              WHERE p."authorId" = u.id AND p.status = 'PUBLISHED'),
                    'likedPosts', (SELECT COUNT(*)::int FROM likepost lp
                                   JOIN posts p ON p.id = lp."postId"
                                   WHERE lp."authorId" = u.id AND p.status = 'PUBLISHED'),
                    'savedPosts', (SELECT COUNT(*)::int FROM saved_posts sp
                                   WHERE sp."userId" = u.id),
                    'totalLikes', (SELECT COUNT(*)::int FROM likepost lp
                                   JOIN posts p ON p.id = lp."postId"
                                   WHERE p."authorId" = u.id AND p.status = 'PUBLISHED'),
                    'totalComments', (SELECT COUNT(*)::int FROM comments c
                                      JOIN posts p ON p.id = c."postId"
                                      WHERE p."authorId" = u.id AND p.status = 'PUBLISHED')
                ) AS counts

            FROM users u
            WHERE u.id = ${userId}
        `);

        return result.rows[0] || null;
    },

    async getProfilePosts(userId: string, limit: number, offset: number) {
        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p.tags,
                p."publishedAt",
                ${likeCountOf} AS likes,
                ${commentCountOf} AS comments
            FROM posts p
            WHERE p."authorId" = ${userId} AND p.status = 'PUBLISHED'
            ORDER BY p."publishedAt" DESC NULLS LAST, p.id DESC
            LIMIT ${limit + 1} OFFSET ${offset}
        `);

        return toOffsetPage(result.rows, limit, offset);
    },

    async getLikedPosts(userId: string, limit: number, offset: number) {
        const result = await db.execute(sql`
            SELECT
                p.id,
                p.title,
                p.paragraph,
                p.img,
                p.tags,
                p."publishedAt",
                lp."createdAt" AS "likedAt",
                ${likeCountOf} AS likes,
                ${commentCountOf} AS comments,
                json_build_object(
                    'id', au.id,
                    'username', au.username,
                    'img', au.img
                ) AS author
            FROM likepost lp
            JOIN posts p ON p.id = lp."postId"
            JOIN users au ON au.id = p."authorId"
            WHERE lp."authorId" = ${userId} AND p.status = 'PUBLISHED'
            ORDER BY lp."createdAt" DESC, p.id DESC
            LIMIT ${limit + 1} OFFSET ${offset}
        `);

        return toOffsetPage(result.rows, limit, offset);
    },

    // ---- follows ----

    // Atomic toggle: removes the follow if it exists, otherwise creates it.
    async toggleFollow(userId: string, followingId: string): Promise<'Followed' | 'Unfollowed'> {
        const removed = await db.delete(FollowUserTable).where(and(
            eq(FollowUserTable.followerId, userId),
            eq(FollowUserTable.followingId, followingId)
        )).returning({ followingId: FollowUserTable.followingId });

        if (removed.length > 0) return 'Unfollowed';

        await db.insert(FollowUserTable).values({
            followerId: userId,
            followingId
        }).onConflictDoNothing();

        return 'Followed';
    },

    async getFollowers(userId: string, limit: number, offset: number) {
        const result = await db.execute(sql`
            SELECT
                u.id,
                u.username,
                u.img,
                f."createdAt" AS "followedOn"
            FROM follows f
            JOIN users u ON u.id = f."followerId"
            WHERE f."followingId" = ${userId}
            ORDER BY f."createdAt" DESC, u.id
            LIMIT ${limit + 1} OFFSET ${offset}
        `);

        return toOffsetPage(result.rows, limit, offset);
    },

    async getFollowings(userId: string, limit: number, offset: number) {
        const result = await db.execute(sql`
            SELECT
                u.id,
                u.username,
                u.img,
                f."createdAt" AS "followedOn"
            FROM follows f
            JOIN users u ON u.id = f."followingId"
            WHERE f."followerId" = ${userId}
            ORDER BY f."createdAt" DESC, u.id
            LIMIT ${limit + 1} OFFSET ${offset}
        `);

        return toOffsetPage(result.rows, limit, offset);
    },

};
