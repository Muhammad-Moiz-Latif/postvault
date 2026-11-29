import { Request, Response } from 'express';
import "dotenv/config";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import uploadImage from '../../services/cloudinary.service';
import { authService } from './auth.service';
import { sendVerificationEmail } from '../../utils/sendVerificationEmail';
import { sendResetEmail } from '../../utils/sendResetEmail';
import { refreshCookieMaxAge, refreshCookieOptions, signAccessToken, signRefreshToken } from '../../utils/tokens';

// Async handlers: rejected promises reach the global error handler (Express 5),
// and request bodies are validated in auth.route.ts before they get here.

export const authController = {

    async createUserAccount(req: Request, res: Response) {
        const { name, email, password } = req.body;

        const existing = await authService.verifyUser(email);

        // Already registered and verified: nothing to do.
        if (existing && existing.status === 'VERIFIED') {
            return res.status(400).json({
                success: false,
                message: "User with these credentials already exists"
            });
        }

        // Only upload the avatar once we know the signup will go ahead, so
        // rejected requests don't leave orphaned images in Cloudinary.
        const imgURL = req.file ? await uploadImage(req.file.buffer) : null;

        let userId: string;
        let userEmail: string;

        if (existing) {
            // Signed up before but never verified: keep the details they just
            // submitted and send a fresh OTP.
            const refreshed = await authService.refreshPendingAccount(existing.id, name, password, imgURL);
            userId = existing.id;
            userEmail = refreshed?.email ?? existing.email;
        } else {
            const created = await authService.createUserAccount(name, email, password, imgURL);

            if (!created) {
                return res.status(500).json({
                    success: false,
                    message: "Could not create user account"
                });
            }

            userId = created.id;
            userEmail = created.email;
        }

        const tokenId = await sendVerificationEmail(userId, userEmail);

        return res.status(200).json({
            success: true,
            message: "OTP sent to your email",
            data: tokenId
        });
    },

    async googleAuthCallback(req: Request, res: Response) {
        try {
            const user = req.user;

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication failed"
                });
            }

            const access_token = signAccessToken(user);
            const refresh_token = signRefreshToken(user);

            res.cookie("refresh_token", refresh_token, { ...refreshCookieOptions, maxAge: refreshCookieMaxAge });

            // A redirect can't carry JSON, so the access token travels as a query
            // param and the frontend's /auth/success page picks it up.
            return res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${access_token}&userId=${user.id}`);

        } catch (error) {
            console.error(error);
            return res.redirect(`${process.env.FRONTEND_URL}/auth?error=server_error`);
        }
    },

    async verifyEmailOTP(req: Request, res: Response) {
        const { otp } = req.body;
        const tokenId = req.params.tokenId as string;

        const token = await authService.findEmailVerificationToken(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Token has expired or does not exist"
            });
        }

        if (!token.expiresAt || new Date() > token.expiresAt) {
            await authService.deleteToken(token.id);
            return res.status(400).json({
                success: false,
                message: "Verification code has expired. Please sign up again to get a new one."
            });
        }

        const given = Buffer.from(otp);
        const actual = Buffer.from(token.token);

        if (given.length !== actual.length || !crypto.timingSafeEqual(given, actual)) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification code"
            });
        }

        const user = await authService.updateUserAccount(token.userId);
        await authService.deleteToken(token.id);

        return res.status(200).json({
            success: true,
            message: "Account verified successully!",
            data: user
        });
    },

    async forgotPassword(req: Request, res: Response) {
        const { email } = req.body;

        const user = await authService.verifyUser(email);

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exist"
            });
        }

        if (user.authType === 'GOOGLE') {
            return res.status(400).json({
                success: false,
                message: "This account uses Google Sign-In and doesn't have a password. Please login with Google."
            });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        await authService.createVerificationToken(user.id, resetToken, "PASSWORD_RESET");

        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        await sendResetEmail(user.username, user.email, resetLink);

        return res.status(200).json({
            success: true,
            message: "sent reset link to your email"
        });
    },

    async resetPassword(req: Request, res: Response) {
        const { resetToken, password } = req.body;

        const token = await authService.findResetToken(resetToken);

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Invalid reset token"
            });
        }

        if (!token.expiresAt || new Date() > token.expiresAt) {
            await authService.deleteToken(token.id);
            return res.status(400).json({
                success: false,
                message: "Reset token has expired"
            });
        }

        const updated = await authService.updatePassword(token.userId, password);

        if (!updated) {
            return res.status(400).json({
                success: false,
                message: "Could not update password"
            });
        }

        // Reset links are single use, as the email promises.
        await authService.deleteToken(token.id);

        return res.status(200).json({
            success: true,
            message: "Password updated successfully!"
        });
    },

    async resendEmailToken(req: Request, res: Response) {
        const user = await authService.getUserThroughEmailToken(req.params.tokenId as string);

        if (!user || user.status !== 'PENDING') {
            return res.status(400).json({
                success: false,
                message: "Invalid token"
            });
        }

        const newTokenId = await sendVerificationEmail(user.id, user.email);

        return res.status(200).json({
            success: true,
            message: "OTP sent to your email",
            data: newTokenId
        });
    },

    async loginUser(req: Request, res: Response) {
        const { email, password } = req.body;

        const user = await authService.verifyUser(email);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User does not exist"
            });
        }

        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: 'This email is registered with Google. Please sign in with Google instead.'
            });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Invalid Credentials"
            });
        }

        // Correct password, but the email was never confirmed.
        if (user.status !== 'VERIFIED') {
            return res.status(403).json({
                success: false,
                message: "Please verify your email first. Sign up again with this email to get a new code."
            });
        }

        const tokenUser = { id: user.id, name: user.username };
        const access_token = signAccessToken(tokenUser);
        const refresh_token = signRefreshToken(tokenUser);

        res.cookie("refresh_token", refresh_token, { ...refreshCookieOptions, maxAge: refreshCookieMaxAge });

        return res.status(200).json({
            success: true,
            message: "User verified successfully!",
            data: {
                _id: user.id,
                username: user.username,
                img: user.img,
                email: user.email,
                createdAt: user.createdAt
            },
            access_token
        });
    },

    async verifyRefreshToken(req: Request, res: Response) {
        const { refresh_token } = req.cookies;

        if (!refresh_token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing",
            });
        }

        jwt.verify(refresh_token, process.env.refresh_secret!, { algorithms: ['HS256'] }, (err, decoded) => {
            if (err || !decoded || typeof decoded === "string") {
                return res.status(403).json({
                    success: false,
                    message: "Invalid refresh token",
                });
            }

            const access_token = signAccessToken({ id: decoded.id, name: decoded.name });

            return res.status(200).json({
                success: true,
                message: "Access token refreshed",
                data: {
                    userId: decoded.id
                },
                access_token,
            });
        });
    },

    async handleLogout(req: Request, res: Response) {
        const { refresh_token } = req.cookies;

        if (!refresh_token) {
            return res.status(200).json({
                success: true,
                message: "Refresh token already deleted. Logged out successfully",
            });
        }

        res.clearCookie("refresh_token", refreshCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Refresh token deleted. Logged out successfully"
        });
    },

};
