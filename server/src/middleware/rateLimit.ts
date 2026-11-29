import rateLimit from 'express-rate-limit';

const make = (windowMinutes: number, limit: number, message: string) =>
    rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        limit,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { success: false, message },
    });

// Credential stuffing / brute force on login.
export const loginLimiter = make(15, 20, 'Too many login attempts. Please try again in a few minutes.');

// Anything that sends an email (signup, resend, forgot password).
export const emailLimiter = make(15, 10, 'Too many requests. Please try again in a few minutes.');

// OTP / reset-token guesses.
export const otpLimiter = make(15, 10, 'Too many verification attempts. Please try again in a few minutes.');

// Generous ceiling across the whole API to blunt scraping and accidental loops.
export const apiLimiter = make(1, 300, 'Too many requests. Please slow down.');
