import { z } from 'zod';

// bcrypt silently ignores everything after 72 bytes, so longer passwords give
// a false sense of security; reject them instead.
const password = z.string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters');

// Matched exactly (not lower-cased): existing accounts keep whatever casing they signed up with.
const email = z.string({ error: 'Email is required' }).trim().pipe(z.email('Please enter a valid email'));

export const signupSchema = z.object({
    name: z.string({ error: 'Name is required' }).trim().min(1, 'Name is required').max(50, 'Name is too long'),
    email,
    password,
});

// Login only needs "present" checks: stricter rules would leak the password policy.
export const loginSchema = z.object({
    email,
    password: z.string({ error: 'email and password are required' }).min(1, 'email and password are required').max(200),
});

export const forgotPasswordSchema = z.object({
    email,
});

export const resetPasswordSchema = z.object({
    resetToken: z.string({ error: 'Invalid reset token' }).min(1, 'Invalid reset token').max(255),
    password,
});

export const verifyOtpSchema = z.object({
    otp: z.string({ error: 'Invalid code' }).regex(/^\d{6}$/, 'Invalid code'),
});
