import { Request, Response } from 'express';
import { MyPostsStatus, userService } from './user.service';
import { isUuid, parseLimit, parseOffset } from '../../utils/pagination';

// Async handlers: rejected promises reach the global error handler
// (Express 5), and params / bodies are validated in user.route.ts.

const page = (req: Request, fallbackLimit = 20) => ({
    limit: parseLimit(req.query.limit, fallbackLimit, 50),
    offset: parseOffset(req.query.offset),
});

const toStatus = (value: unknown): MyPostsStatus =>
    value === 'DRAFT' || value === 'PUBLISHED' ? value : 'ALL';

export const userController = {

    // GET /user/posts?status=ALL|DRAFT|PUBLISHED&cursor=<postId>&limit=
    async getUserPosts(req: Request, res: Response) {
        const userId = req.user!.id;
        const cursor = req.query.cursor;

        if (cursor !== undefined && !isUuid(cursor)) {
            return res.status(400).json({ success: false, message: "Invalid cursor" });
        }

        const limit = parseLimit(req.query.limit, 12, 30);
        const status = toStatus(req.query.status);

        // Totals only travel with the first page; later pages are just rows.
        const [posts, stats] = await Promise.all([
            userService.getUserPosts(userId, status, limit, cursor as string | undefined),
            cursor ? Promise.resolve(undefined) : userService.getUserPostStats(userId),
        ]);

        return res.status(200).json({
            success: true,
            message: "retrieved user posts successfully",
            data: { ...posts, stats }
        });
    },

    async getUserProfile(req: Request, res: Response) {
        const profile = await userService.getUserProfile(req.params.userId as string, req.user!.id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "retrieved user profile succssfully",
            data: profile
        });
    },

    async getProfilePosts(req: Request, res: Response) {
        const { limit, offset } = page(req);
        const data = await userService.getProfilePosts(req.params.userId as string, limit, offset);

        return res.status(200).json({ success: true, message: "Retrieved posts successfully", data });
    },

    // Liked posts are private to the signed-in user.
    async getLikedPosts(req: Request, res: Response) {
        const { limit, offset } = page(req);
        const data = await userService.getLikedPosts(req.user!.id, limit, offset);

        return res.status(200).json({ success: true, message: "Retrieved liked posts successfully", data });
    },

    async FollowUser(req: Request, res: Response) {
        const { followingId } = req.body;
        const userId = req.user!.id;

        if (followingId === userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself"
            });
        }

        const target = await userService.userExists(followingId);

        if (!target) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const action = await userService.toggleFollow(userId, followingId);

        return res.status(200).json({
            success: true,
            action,
            message: action === 'Followed' ? "Started following account" : "Account has been unfollowed"
        });
    },

    // `/followers` and `/following` act on the signed-in user, while
    // `/profile/:userId/followers` acts on whichever profile is being viewed.
    async getFollowers(req: Request, res: Response) {
        const { limit, offset } = page(req);
        const userId = (req.params.userId as string | undefined) ?? req.user!.id;
        const data = await userService.getFollowers(userId, limit, offset);

        return res.status(200).json({ success: true, message: "Retrieved followers", data });
    },

    async getFollowings(req: Request, res: Response) {
        const { limit, offset } = page(req);
        const userId = (req.params.userId as string | undefined) ?? req.user!.id;
        const data = await userService.getFollowings(userId, limit, offset);

        return res.status(200).json({ success: true, message: "Retrieved accounts followed", data });
    },

};
