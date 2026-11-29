import { relations, sql } from "drizzle-orm";
import { pgTable } from "drizzle-orm/pg-core";
import { UserTable } from "./users";
import { pgEnum } from "drizzle-orm/pg-core";
import { index } from "drizzle-orm/pg-core";
import { likePostTable } from "./like.post";
import { CommentTable } from "./comments";

export const PostStatus = pgEnum("postStatus", ["DRAFT", "PUBLISHED"]);

export const PostTable = pgTable("posts", (t) => ({
    id: t.uuid("id").primaryKey().defaultRandom(),
    authorId: t.uuid('authorId').references(() => UserTable.id, {
        onDelete: "cascade"
    }),
    title: t.varchar("title", { length: 255 }).notNull(),
    img: t.varchar("img").default(""),
    paragraph: t.text("paragraph").notNull(),
    tags: t.text("tags").array().notNull().default(sql`ARRAY[]::text[]`),
    status: PostStatus("status").default("DRAFT").notNull(),
    createdAt: t.timestamp("createdAt").defaultNow().notNull(),
    updatedAt: t.timestamp("updatedAt").defaultNow().notNull(),
    publishedAt: t.timestamp("publishedAt").defaultNow()
}), table => {
    return {
        // Feed: WHERE status = 'PUBLISHED' ORDER BY createdAt DESC, id DESC
        feedIndex: index("post_feed_idx").on(table.status, table.createdAt.desc(), table.id.desc()),
        // "My posts": WHERE authorId = ? ORDER BY createdAt DESC
        authorFeedIndex: index("post_author_created_idx").on(table.authorId, table.createdAt.desc(), table.id.desc()),
    }
});

export const postRelations = relations(PostTable, ({ one, many }) => ({
    author: one(UserTable, {
        fields: [PostTable.authorId],
        references: [UserTable.id]
    }),
    comments: many(CommentTable),
    likes: many(likePostTable)
}));