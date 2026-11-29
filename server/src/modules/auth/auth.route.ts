import 'dotenv/config';
import { Router } from 'express';
import passport from "passport";
import { authController } from './auth.controller';
import { upload } from '../../middleware/multer';
import { validate, uuidParams } from '../../utils/validate';
import { emailLimiter, loginLimiter, otpLimiter } from '../../middleware/rateLimit';
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupSchema, verifyOtpSchema } from './auth.schemas';

export const router = Router();

const tokenParam = validate(uuidParams('tokenId'), 'params');

router.post('/signup', emailLimiter, upload.single('image'), validate(signupSchema), authController.createUserAccount);

router.post('/verify/:tokenId', otpLimiter, tokenParam, validate(verifyOtpSchema), authController.verifyEmailOTP);

// Initiates Google OAuth flow
router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
        session: false // We're using JWT, not sessions
    }));

// Google redirects here after authentication
router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        // must point at the frontend (a relative URL would resolve against the API host)
        failureRedirect: `${process.env.FRONTEND_URL}/auth?error=google_auth_failed`
    }),
    authController.googleAuthCallback);

router.post('/resend-email-token/:tokenId', emailLimiter, tokenParam, authController.resendEmailToken);

router.post('/login', loginLimiter, validate(loginSchema), authController.loginUser);

router.get('/refresh', authController.verifyRefreshToken);

router.post('/forgot-password', emailLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

router.post('/reset-password', otpLimiter, validate(resetPasswordSchema), authController.resetPassword);

router.get('/logout', authController.handleLogout);
