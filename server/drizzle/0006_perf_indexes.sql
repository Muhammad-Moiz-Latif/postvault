ALTER TABLE "verify_token" DROP CONSTRAINT "verify_token_token_unique";--> statement-breakpoint
DROP INDEX "comment_idx";--> statement-breakpoint
DROP INDEX "follower_idx";--> statement-breakpoint
DROP INDEX "like_comment_idx";--> statement-breakpoint
DROP INDEX "like_post_idx";--> statement-breakpoint
DROP INDEX "post_title_idx";--> statement-breakpoint
DROP INDEX "post_status_idx";--> statement-breakpoint
DROP INDEX "post_author_idx";--> statement-breakpoint
DROP INDEX "post_created_idx";--> statement-breakpoint
DROP INDEX "email_idx";--> statement-breakpoint
DROP INDEX "username_idx";--> statement-breakpoint
CREATE INDEX "comment_post_idx" ON "comments" USING btree ("postId","createdAt");--> statement-breakpoint
CREATE INDEX "comment_parent_idx" ON "comments" USING btree ("parentId");--> statement-breakpoint
CREATE INDEX "like_comment_comment_idx" ON "likecomment" USING btree ("commentId");--> statement-breakpoint
CREATE INDEX "like_post_post_idx" ON "likepost" USING btree ("postId");--> statement-breakpoint
CREATE INDEX "post_feed_idx" ON "posts" USING btree ("status","createdAt" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "post_author_created_idx" ON "posts" USING btree ("authorId","createdAt" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "saved_post_idx" ON "saved_posts" USING btree ("postId");--> statement-breakpoint
CREATE INDEX "verify_token_token_idx" ON "verify_token" USING btree ("token");--> statement-breakpoint
CREATE INDEX "verify_token_user_type_idx" ON "verify_token" USING btree ("userId","type");