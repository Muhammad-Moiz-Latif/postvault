import { Router } from 'express';
import { verifyJWT } from '../../middleware/verifyJWT';
import { postController } from './post.controllers';
import { upload } from '../../middleware/multer';
import { validate, uuidParams } from '../../utils/validate';
import { commentSchema, createPostSchema, editPostSchema } from './post.schemas';

export const router = Router();

const postParam = validate(uuidParams('postId'), 'params');

router.get('/all-posts', postController.getAllPosts);

router.get('/get-saved-posts', verifyJWT, postController.getAllSavedPosts);

router.get('/:postId', verifyJWT, postParam, postController.getDetailedPost);

router.get('/:postId/comments', verifyJWT, postParam, postController.getComments);

router.post('/create', verifyJWT, upload.single("image"), validate(createPostSchema), postController.createPost);

router.post('/save/:postId', verifyJWT, postParam, postController.savePost);

router.put('/edit/:postId', verifyJWT, postParam, upload.single("image"), validate(editPostSchema), postController.editPost);

router.delete('/delete/:postId', verifyJWT, postParam, postController.deletePost);

router.post('/like/:postId', verifyJWT, postParam, postController.likePost);

router.post('/comment/:postId', verifyJWT, postParam, validate(commentSchema), postController.commentOnPost);

router.post('/reply/:parentId/:postId', verifyJWT, validate(uuidParams('parentId', 'postId'), 'params'), validate(commentSchema), postController.replyToAComment);

router.put('/edit/:commentId/:postId', verifyJWT, validate(uuidParams('commentId', 'postId'), 'params'), validate(commentSchema), postController.editComment);

router.delete('/delete/:commentId/:postId', verifyJWT, validate(uuidParams('commentId', 'postId'), 'params'), postController.deleteComment);

router.post('/like-comment/:commentId', verifyJWT, validate(uuidParams('commentId'), 'params'), postController.likeComment);
