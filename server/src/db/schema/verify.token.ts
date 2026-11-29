import { pgTable, pgEnum, index } from 'drizzle-orm/pg-core';
import { UserTable } from './users';
import { relations } from 'drizzle-orm';

export const verificationTokenType = pgEnum("type", ["EMAIL_VERIFICATION", "PASSWORD_RESET"]);

export const verificationTokenTable = pgTable("verify_token", (t) => ({
    id: t.uuid("id").primaryKey().defaultRandom(),
    userId: t.uuid("userId").references(() => UserTable.id, { onDelete: "cascade" }).notNull(),
    token: t.varchar('token', { length: 255 }).notNull(),
    type: verificationTokenType("type").default("EMAIL_VERIFICATION").notNull(),
    expiresAt: t.timestamp("expiresAt").defaultNow(),
    createdAt: t.timestamp("createdAt").defaultNow()
}), table => ({
    // Short numeric OTPs are not globally unique, so the token column cannot be
    // UNIQUE (a collision would make signup fail). Lookups are by token (reset
    // links) or by user + type (invalidating older tokens).
    tokenIdx: index("verify_token_token_idx").on(table.token),
    userTypeIdx: index("verify_token_user_type_idx").on(table.userId, table.type),
}));

export const verificationTokenRelations = relations(verificationTokenTable, ({ one }) => ({
    user: one(UserTable, {
        fields: [verificationTokenTable.userId],
        references: [UserTable.id]
    })
}));