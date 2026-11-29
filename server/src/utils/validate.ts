import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

type Source = 'body' | 'params' | 'query';

// Validates req[source] against a zod schema. Failures answer 400 with the
// same { success, message } shape the client already understands.
// Parsed `body` replaces req.body (trimmed / coerced); params and query are
// only checked, because Express 5 exposes them as read-only getters.
export const validate = (schema: z.ZodType, source: Source = 'body') =>
    (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req[source] ?? {});

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.error.issues[0]?.message ?? 'Invalid request',
            });
        }

        if (source === 'body') {
            req.body = result.data;
        }

        next();
    };

export const uuidParams = (...keys: string[]) =>
    z.object(Object.fromEntries(keys.map((key) => [key, z.uuid({ error: `Invalid ${key}` })])));
