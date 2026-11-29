import { Request, Response } from 'express';
import uploadImage from '../../services/cloudinary.service';
import { postService } from './post.services';
import { isUuid, parseLimit, parseOffset } from '../../utils/pagination';

// Express 5 forwards rejected promises from async handlers to the global
// error handler (middleware/errorHandler.ts), so handlers don't need their own
// try/catch. Request bodies / params are validated in the route layer.

export const postController = {

    async createPost(req: Request, res: Response) {
        const { title, paragraph, tags, status } = req.body;
        const authorId = req.user!.id;

        const imgURL = req.file ? await uploadImage(req.file.buffer) : null;

        const createdPost = await postService.createPost(authorId, title, paragraph, tags, imgURL, status);

        if (!createdPost) {
            return res.status(400).json({
                success: false,
                message: "Could not create post.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Created post successfully",
            data: createdPost
        });
    },

    async editPost(req: Request, res: Response) {
        const { title, paragraph, tags, status } = req.body;
        const postId = req.params.postId as string;
        const authorId = req.user!.id;

        // Only the author may edit; checked before uploading so a rejected edit
        // never leaves an orphaned image behind in Cloudinary.
        const existing = await postService.getAccessiblePost(postId, authorId);

        if (!existing || existing.authorId !== authorId) {
            return res.status(404).json({
                success: false,
                message: "Post does not exist"
            });
        }

        const imgURL = req.file ? await uploadImage(req.file.buffer) : undefined;

        const updatedPost = await postService.updatePost(postId, authorId, { title, paragraph, tags, imgURL, status });

        if (!updatedPost) {
            return res.status(400).json({
                success: false,
                message: "Could not updated post"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Post has been updated successfully",
            data: updatedPost
        });
    },

    async deletePost(req: Request, res: Response) {
        const deletedPost = await postService.deletePost(req.user!.id, req.params.postId as string);

        if (!deletedPost) {
            return res.status(404).json({
                success: false,
                message: "Post does not exist"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Deleted Post successfully",
            data: deletedPost
        });
    },

    async getDetailedPost(req: Request, res: Response) {
        const post = await postService.getPost(req.params.postId as string, req.user!.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post does not exist"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Retrived post data successfully!!",
            data: post
        });
    },

    async getComments(req: Request, res: Response) {
        const limit = parseLimit(req.query.limit, 15, 30);
        const offset = parseOffset(req.query.offset);

        const page = await postService.getComments(req.params.postId as string, req.user!.id, limit, offset);

        return res.status(200).json({
            success: true,
            message: "Retrieved comments successfully!!",
            data: page
        });
    },

    async getAllPosts(req: Request, res: Response) {
        const cursor = req.query.cursor;

        if (cursor !== undefined && !isUuid(cursor)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cursor"
            });
        }

        const limit = parseLimit(req.query.limit, 10, 30);
        const tag = typeof req.query.tag === 'string' && req.query.tag.trim() ? req.query.tag.trim().slice(0, 50) : undefined;
        const posts = await postService.getAllPosts(cursor as string | undefined, limit, tag);

        return res.status(200).json({
            success: true,
            message: "returned all posts successfully",
            data: posts
        });
    },

    async getAllSavedPosts(req: Request, res: Response) {
        const limit = parseLimit(req.query.limit, 20, 50);
        const offset = parseOffset(req.query.offset);

        const savedPosts = await postService.getSavedPosts(req.user!.id, limit, offset);

        return res.status(200).json({
            success: true,
            message: "Retrieved saved posts successfully",
            data: savedPosts
        });
    },

    async savePost(req: Request, res: Response) {
        const postId = req.params.postId as string;
        const userId = req.user!.id;

        const post = await postService.getAccessiblePost(postId, userId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const action = await postService.toggleSavePost(userId, postId);

        return res.status(action === 'saved' ? 201 : 200).json({
            success: true,
            message: action === 'saved' ? "Saved Post successfully!" : "Post is unsaved",
            action
        });
    },

    async likePost(req: Request, res: Response) {
        const postId = req.params.postId as string;
        const authorId = req.user!.id;

        const post = await postService.getAccessiblePost(postId, authorId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const action = await postService.togglePostLike(authorId, postId);

        if (action === 'unliked') {
            return res.status(200).json({
                success: true,
                message: "Unliked post successfully",
                data: 'unliked'
            });
        }

        return res.status(201).json({
            success: true,
            message: "Liked the post successfully",
            action: 'liked'
        });
    },

    async commentOnPost(req: Request, res: Response) {
        const { comment } = req.body;
        const postId = req.params.postId as string;
        const authorId = req.user!.id;

        const post = await postService.getAccessiblePost(postId, authorId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const yourComment = await postService.commmentOnPost(authorId, postId, comment);

        return res.status(201).json({
            success: true,
            message: "you made a comment on the post successfully!",
            data: yourComment
        });
    },

    async replyToAComment(req: Request, res: Response) {
        const { comment } = req.body;
        const parentId = req.params.parentId as string;
        const postId = req.params.postId as string;
        const authorId = req.user!.id;

        const post = await postService.getAccessiblePost(postId, authorId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const reply = await postService.replyToComment(authorId, parentId, postId, comment);

        if (!reply) {
            return res.status(404).json({
                success: false,
                message: "Comment you are replying to does not exist"
            });
        }

        return res.status(201).json({
            success: true,
            message: "reply made successfully!!",
            data: reply
        });
    },

    async editComment(req: Request, res: Response) {
        const { comment } = req.body;
        const commentId = req.params.commentId as string;
        const postId = req.params.postId as string;

        const editedComment = await postService.editComment(req.user!.id, comment, postId, commentId);

        if (!editedComment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not its author"
            });
        }

        return res.status(200).json({
            success: true,
            message: "your comment has been edited successfully!!"
        });
    },

    async deleteComment(req: Request, res: Response) {
        const postId = req.params.postId as string;
        const commentId = req.params.commentId as string;

        const deletedComment = await postService.deleteComment(req.user!.id, commentId, postId);

        if (!deletedComment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not its author"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Deleted comment successfully",
            data: deletedComment
        });
    },

    async likeComment(req: Request, res: Response) {
        const commentId = req.params.commentId as string;
        const authorId = req.user!.id;

        const comment = await postService.commentExists(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        const action = await postService.toggleCommentLike(authorId, commentId);

        if (action === 'unliked') {
            return res.status(200).json({
                success: true,
                message: "Unliked comment successfully",
                data: 'unliked'
            });
        }

        return res.status(201).json({
            success: true,
            message: "Liked the comment successfully",
            action: 'liked'
        });
    },

};
