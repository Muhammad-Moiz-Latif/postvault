import "dotenv/config";
import bcrypt from 'bcrypt';
import { and, eq } from 'drizzle-orm';
import { db } from '../../db';
import { UserTable } from '../../db/schema/users';
import { verificationTokenTable } from '../../db/schema/verify.token';

const BCRYPT_ROUNDS = 10;

type TokenType = "EMAIL_VERIFICATION" | "PASSWORD_RESET";

// How long each kind of token stays valid. These match what the emails promise.
const TOKEN_TTL_MS: Record<TokenType, number> = {
    EMAIL_VERIFICATION: 10 * 60 * 1000, // 10 minutes
    PASSWORD_RESET: 60 * 60 * 1000,     // 1 hour
};

// Never hand the password hash (or other internals) back to a controller that
// might serialise it into a response.
const publicUserColumns = {
    id: UserTable.id,
    username: UserTable.username,
    email: UserTable.email,
    img: UserTable.img,
    createdAt: UserTable.createdAt,
};

export const authService = {

    async createUserAccount(name: string, email: string, password: string, imgURL: string | null) {
        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const [user] = await db.insert(UserTable).values({
            username: name,
            email,
            password: hashedPassword,
            img: imgURL
        }).returning();
        return user;
    },

    // Someone who signed up but never verified is re-submitting the form: keep
    // what they typed this time rather than silently discarding it.
    async refreshPendingAccount(userId: string, name: string, password: string, imgURL: string | null) {
        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const [user] = await db.update(UserTable).set({
            username: name,
            password: hashedPassword,
            ...(imgURL ? { img: imgURL } : {}),
        }).where(and(
            eq(UserTable.id, userId),
            eq(UserTable.status, 'PENDING')
        )).returning();
        return user;
    },

    async createGoogleUser(email: string, username: string, img: string | null) {
        const [user] = await db.insert(UserTable).values({
            username,
            email,
            img,
            authType: "GOOGLE",
            status: "VERIFIED"
        }).returning();
        return user;
    },

    // Attach Google to an existing email/password account.
    //  - username / img are left alone (the user may have customised them);
    //    the Google avatar is only used when the account has none.
    //  - If the credentials account was never verified, its password was set by
    //    someone who never proved they own the email, so it is discarded. This
    //    stops "pre-registration" account takeover.
    async linkGoogleToAccount(user: { id: string; status: string; img: string | null }, googleImg: string | null) {
        const wasVerified = user.status === 'VERIFIED';

        const [linked] = await db.update(UserTable).set({
            authType: wasVerified ? 'BOTH' : 'GOOGLE',
            status: 'VERIFIED',
            ...(wasVerified ? {} : { password: null }),
            ...(!user.img && googleImg ? { img: googleImg } : {}),
        }).where(eq(UserTable.id, user.id)).returning();

        return linked;
    },

    // Replaces any older token of the same type for this user, so only the most
    // recent OTP / reset link is ever valid.
    async createVerificationToken(userId: string, token: string, type: TokenType) {
        await db.delete(verificationTokenTable).where(and(
            eq(verificationTokenTable.userId, userId),
            eq(verificationTokenTable.type, type)
        ));

        const [created] = await db.insert(verificationTokenTable).values({
            userId,
            token,
            createdAt: new Date(),
            type,
            expiresAt: new Date(Date.now() + TOKEN_TTL_MS[type])
        }).returning();

        return created;
    },

    async findEmailVerificationToken(tokenId: string) {
        const [token] = await db.select().from(verificationTokenTable).where(and(
            eq(verificationTokenTable.id, tokenId),
            eq(verificationTokenTable.type, 'EMAIL_VERIFICATION')
        )).limit(1);

        return token;
    },

    async findResetToken(resetToken: string) {
        const [token] = await db.select().from(verificationTokenTable).where(and(
            eq(verificationTokenTable.token, resetToken),
            eq(verificationTokenTable.type, 'PASSWORD_RESET'),
        )).limit(1);

        return token;
    },

    async deleteToken(tokenId: string) {
        await db.delete(verificationTokenTable).where(eq(verificationTokenTable.id, tokenId));
    },

    async updatePassword(userId: string, password: string) {
        const hashPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const [user] = await db.update(UserTable).set({
            password: hashPassword
        }).where(eq(UserTable.id, userId)).returning(publicUserColumns);

        return user;
    },

    // Resolves the user a verification token belongs to (token id -> user).
    async getUserThroughEmailToken(tokenId: string) {
        const [row] = await db.select({
            id: UserTable.id,
            email: UserTable.email,
            status: UserTable.status,
        }).from(verificationTokenTable)
            .innerJoin(UserTable, eq(UserTable.id, verificationTokenTable.userId))
            .where(and(
                eq(verificationTokenTable.id, tokenId),
                eq(verificationTokenTable.type, 'EMAIL_VERIFICATION')
            ))
            .limit(1);

        return row;
    },

    async updateUserAccount(userId: string) {
        const [user] = await db.update(UserTable).set({ status: 'VERIFIED' }).where(
            eq(UserTable.id, userId)
        ).returning(publicUserColumns);

        return user;
    },

    async verifyUser(email: string) {
        const [user] = await db
            .select()
            .from(UserTable)
            .where(eq(UserTable.email, email))
            .limit(1);

        return user;
    }
};
