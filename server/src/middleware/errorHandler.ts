import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

export const notFound = (_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'Route not found' });
};

// Last-resort handler so no error ever leaks a stack trace or an HTML page.
export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof multer.MulterError) {
        const message = error.code === 'LIMIT_FILE_SIZE' ? 'Image must be smaller than 10MB' : error.message;
        return res.status(400).json({ success: false, message });
    }

    if (error instanceof Error && error.message === 'only image file types are allowed') {
        return res.status(400).json({ success: false, message: error.message });
    }

    if (error instanceof Error && error.message.startsWith('CORS blocked')) {
        return res.status(403).json({ success: false, message: 'Origin not allowed' });
    }

    if (error instanceof SyntaxError && 'body' in error) {
        return res.status(400).json({ success: false, message: 'Malformed JSON body' });
    }

    console.error(error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
};
