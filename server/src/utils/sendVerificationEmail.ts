import crypto from 'crypto';
import { authService } from "../modules/auth/auth.service";
import { deliverEmail } from './mailer';

export async function sendVerificationEmail(userId: string, email: string) {

    // Cryptographically random, always exactly 6 digits (the previous
    // Math.random() version could produce fewer digits and was predictable).
    const otp = crypto.randomInt(100000, 1000000).toString();

    const token = await authService.createVerificationToken(userId, otp, "EMAIL_VERIFICATION");

    if (!token) {
        throw new Error("Failed to create verification token");
    }

    await deliverEmail(email, "Email Verification", `
                <!DOCTYPE html>
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background: #f5f5f5; padding: 30px; border-radius: 10px;">
                        <h1 style="color: #333;">Verify Your Email</h1>
                        <p style="font-size: 16px; color: #666;">
                            Thank you for signing up! Your verification code is:
                        </p>
                        <div style="background: white; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #007bff; border-radius: 5px; margin: 20px 0;">
                            ${otp}
                        </div>
                        <p style="font-size: 14px; color: #999;">
                            This code will expire in 10 minutes.
                        </p>
                        <p style="font-size: 14px; color: #999;">
                            If you didn't request this, please ignore this email.
                        </p>
                    </div>
                </body>
                </html>
                `);

    return token.id; // Return only the ID
};
