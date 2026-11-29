import { pgTable } from 'drizzle-orm/pg-core';
import { UserTable } from './users';
import { PostTable } from './posts';
import { index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { likeCommentTable } from './like.comment';

export const CommentTable = pgTable("comments", (t) => ({
    id: t.uuid("id").primaryKey().defaultRandom(),
    authorId: t.uuid("authorId").references(() => UserTable.id, { onDelete: "cascade" }).notNull(),
    postId: t.uuid("postId").references(() => PostTable.id, { onDelete: "cascade" }).notNull(),
    parentId: t.uuid("parentId").references((): any => CommentTable.id, { onDelete: "cascade" }),
    text: t.text("text").notNull(),
    createdAt: t.timestamp("createdAt").defaultNow(),
    updatedAt: t.timestamp("updatedAt").defaultNow(), 
}), table => ({
    // Every comment lookup is by post (top level) or by parent (replies).
    postIdx: index("comment_post_idx").on(table.postId, table.createdAt),
    parentIdx: index("comment_parent_idx").on(table.parentId),
}));

export const CommentRelations = relations(CommentTable, ({ one, many }) => ({
    author: one(UserTable, {
        fields: [CommentTable.authorId],
        references: [UserTable.id]
    }),
    likes: many(likeCommentTable)
}));