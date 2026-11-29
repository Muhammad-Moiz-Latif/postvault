
export type ApiResponse<T> = {
    success: boolean,
    message: string,
    data?: T,
    access_token?: string,
    action?: string
};

export type SignupResponse = ApiResponse<string>;

export type VerifyEmailResponse = ApiResponse<unknown>;

export type LoginResponse = ApiResponse<{
    _id: string,
    username: string,
    img: string,
    email: string,
    createdAt: string
}>;

export type RefreshTokenResponse = ApiResponse<{ userId: string }>;

export interface FeedPost {
    id: string,
    title: string,
    paragraph: string,
    createdAt: string,
    img: string,
    tags: Array<string>,
    author: {
        id: string,
        username: string,
        img: string
    },
    commentcount: number,
    likecount: number
};

export type AllPostsResponse = ApiResponse<{
    posts: FeedPost[],
    nextCursor: string | null,
    hasMore: boolean
}>;

export type CreatePostResponse = ApiResponse<{
    id: string,
    authorId: string,
    title: string,
    img: string,
    paragraph: string,
    tags: string[],
    status: string,
    createdAt: string,
    updatedAt: string,
    publishedAt: string
}>;

export interface CommentsinDetailedPost {
    id: string,
    text: string,
    createdAt: string,
    author: {
        username: string,
        email: string,
        img: string,
        id: string
    },
    likes: number,
    likedByMe: boolean,
    replies: CommentsinDetailedPost[]
};

export type DetailedPostResponse = ApiResponse<{
    id: string,
    title: string,
    paragraph: string,
    img: string,
    tags: string[],
    createdAt: string,
    author: {
        username: string,
        email: string,
        img: string,
        id: string
    },
    likes: number,
    status: "DRAFT" | "PUBLISHED",
    likedbyme: boolean,
    savedbyme: boolean,
    followedbyme: boolean,
    commentcount: number
}>;

export type CommentsPageResponse = OffsetPageResponse<CommentsinDetailedPost>;

export type LikeUnlikePostResponse = ApiResponse<null>;


export type MyPost = {
    id: string,
    title: string,
    paragraph: string,
    img: string,
    tags: string[],
    status: "DRAFT" | "PUBLISHED",
    createdAt: string,
    updatedAt: string,
    publishedAt: string,
    comments: number,
    likes: number,
    likedbyme: boolean,
    savedbyme: boolean
};

export type MyPostsStats = {
    total: number,
    published: number,
    drafts: number,
    totalLikes: number,
    totalComments: number
};

// GET /api/user/posts - keyset paginated. `stats` only comes with the first page.
export type MyPostsResponse = ApiResponse<{
    posts: MyPost[],
    nextCursor: string | null,
    hasMore: boolean,
    stats?: MyPostsStats
}>;

export type ProfileCounts = {
    followers: number,
    followings: number,
    posts: number,
    likedPosts: number,
    savedPosts: number,
    totalLikes: number,
    totalComments: number
};

// GET /api/user/profile/:userId - a slim header plus counts. The lists
// (posts, followers, ...) are fetched, page by page, from their own endpoints.
export type ProfileResponse = ApiResponse<{
    id: string,
    username: string,
    email: string,
    img: string,
    createdAt: string,
    followedbyme: boolean,
    counts: ProfileCounts
}>;

export type MyProfileResponse = ProfileResponse;

export type UserProfileResponse = ProfileResponse;

// Offset paginated lists (saved, liked, profile posts, followers, followings).
export type OffsetPageResponse<T> = ApiResponse<{
    items: T[],
    nextOffset: number | null
}>;

export type PostAuthor = {
    id: string,
    username: string,
    img: string
};

export type ProfilePost = {
    id: string,
    title: string,
    paragraph: string,
    img: string,
    tags: string[],
    publishedAt: string,
    likes: number,
    comments: number
};

export type SavedPost = ProfilePost & { author: PostAuthor };

export type LikedPost = SavedPost & { likedAt: string };

export type Person = {
    id: string,
    username: string,
    img: string,
    followedOn: string
};

export type MySavedPostsResponse = OffsetPageResponse<SavedPost>;

export type ProfilePostsResponse = OffsetPageResponse<ProfilePost>;

export type LikedPostsResponse = OffsetPageResponse<LikedPost>;

export type PeopleResponse = OffsetPageResponse<Person>;
