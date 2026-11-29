import { z } from 'zod';

// Tags arrive as a JSON string inside multipart/form-data (or as a real array).
const tags = z.preprocess((value) => {
    if (value === undefined || value === null || value === '') return [];
    if (typeof value === 'string') {
        try {
            return JSON.parse(value);
        } catch {
            return value; // fails the array check below with a clear message
        }
    }
    return value;
}, z.array(z.string().trim().min(1).max(30, 'Tags can be at most 30 characters'), { error: 'Tags must be a list' })
    .max(5, 'Only 5 tags can be defined'));

const postFields = {
    // Drafts may legitimately be empty, so the minimums are enforced for
    // published posts only (see `requireContentWhenPublished`).
    title: z.string({ error: 'Title is required' }).trim().max(255, 'Title is too long').default(''),
    paragraph: z.string({ error: 'Paragraph is required' }).max(100_000, 'Paragraph is too long').default(''),
    tags,
};

type PublishCheck = { status?: 'DRAFT' | 'PUBLISHED'; title: string; paragraph: string };

const requireContentWhenPublished = (data: PublishCheck, ctx: z.RefinementCtx) => {
    if (data.status !== 'PUBLISHED') return;

    if (!data.title.trim()) {
        ctx.addIssue({ code: 'custom', path: ['title'], message: 'Title is required' });
    }
    if (!data.paragraph.trim()) {
        ctx.addIssue({ code: 'custom', path: ['paragraph'], message: 'Paragraph is required' });
    }
};

export const createPostSchema = z.object({
    ...postFields,
    status: z.enum(['DRAFT', 'PUBLISHED'], { error: 'Status must be DRAFT or PUBLISHED' }).default('DRAFT'),
}).superRefine(requireContentWhenPublished);

export const editPostSchema = z.object({
    ...postFields,
    status: z.enum(['DRAFT', 'PUBLISHED'], { error: 'Status must be DRAFT or PUBLISHED' }).optional(),
}).superRefine((data, ctx) => {
    if (!data.title.trim() || !data.paragraph.trim()) {
        ctx.addIssue({ code: 'custom', path: ['title'], message: 'Title, paragraph and tags are required' });
    }
    requireContentWhenPublished(data, ctx);
});

export const commentSchema = z.object({
    comment: z.string({ error: 'Comment is required' }).trim().min(1, 'Comment is required').max(2000, 'Comment is too long'),
});
