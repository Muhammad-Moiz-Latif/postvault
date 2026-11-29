import { Router } from 'express';
import { z } from 'zod';
import { userController } from './user.controller';
import { postController } from '../post/post.controllers';
import { verifyJWT } from '../../middleware/verifyJWT';
import { validate, uuidParams } from '../../utils/validate';

export const router = Router();

const userParam = validate(uuidParams('userId'), 'params');

// ---- a profile (any user) ----
router.get('/profile/:userId', verifyJWT, userParam, userController.getUserProfile);

router.get('/profile/:userId/posts', verifyJWT, userParam, userController.getProfilePosts);

router.get('/profile/:userId/followers', verifyJWT, userParam, userController.getFollowers);

router.get('/profile/:userId/following', verifyJWT, userParam, userController.getFollowings);

// ---- the signed-in user ----
router.get('/posts', verifyJWT, userController.getUserPosts);

// Same data as /api/post/get-saved-posts; kept so both URLs keep working.
router.get('/saved-posts', verifyJWT, postController.getAllSavedPosts);

router.get('/liked-posts', verifyJWT, userController.getLikedPosts);

router.get('/followers', verifyJWT, userController.getFollowers);

router.get('/following', verifyJWT, userController.getFollowings);

router.post(
    '/follow',
    verifyJWT,
    validate(z.object({ followingId: z.uuid({ error: 'Invalid user id' }) })),
    userController.FollowUser
);
