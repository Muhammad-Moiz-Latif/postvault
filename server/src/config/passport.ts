// config/passport.config.ts
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { authService } from "../modules/auth/auth.service";
import uploadImage from "../services/cloudinary.service";

// The avatar is mirrored into Cloudinary once. If that fails, signing in must
// still work, so we fall back to Google's own image URL.
const mirrorAvatar = async (url: string | undefined): Promise<string | null> => {
    if (!url) return null;

    try {
        return await uploadImage(url);
    } catch (error) {
        console.error("Could not mirror Google avatar, using the original URL:", error);
        return url;
    }
};

export const configurePassport = () => {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID!,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
                callbackURL: process.env.GOOGLE_CALLBACK_URL!,
            },
            async (_accessToken, _refreshToken, profile, done) => {
                try {
                    // This callback runs AFTER Google authenticates the user
                    // profile contains: id, displayName, emails, photos
                    const email = profile.emails?.[0]?.value;

                    if (!email) {
                        return done(new Error("No email from Google"), undefined);
                    }

                    let user = await authService.verifyUser(email);

                    if (!user) {
                        // First time here: create the account (and upload the avatar once).
                        const imgURL = await mirrorAvatar(profile.photos?.[0]?.value);
                        user = await authService.createGoogleUser(email, profile.displayName, imgURL);
                    } else if (user.authType === 'CREDENTIALS') {
                        // Link the Google identity to the existing email/password account.
                        // Only fetch an avatar if the account doesn't already have one.
                        const imgURL = user.img ? null : await mirrorAvatar(profile.photos?.[0]?.value);
                        user = await authService.linkGoogleToAccount(user, imgURL);
                    }
                    // Returning GOOGLE / BOTH users: nothing to write, no upload.

                    // Transform database user to Passport user format
                    const passportUser = {
                        id: user.id,
                        name: user.username,  // Map 'username' to 'name'
                        email: user.email
                    };
                    // Pass user to the next middleware
                    return done(null, passportUser);

                } catch (error) {
                    return done(error as Error, undefined);
                }
            }
        )
    );
};
