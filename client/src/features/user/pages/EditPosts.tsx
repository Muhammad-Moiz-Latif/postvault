import { getErrorMessage } from "../../../lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form";
import z from "zod";
import { useParams, useNavigate } from "react-router";
import { toast } from 'sonner';
import { useDetailedPost } from "../../posts/queries/useDetailedPost";
import { useEditPost } from "../queries/useEditPost";
import { PostEditorLayout } from "../../posts/components/PostEditorLayout";
import { EmptyState, PageSkeleton, PrimaryAction } from "../../../components/PageKit";

const PostSchema = z.object({
    title: z
        .string()
        .min(10, "Title must be at least 10 characters")
        .max(60, "Title cannot be longer than 60 characters"),
    paragraph: z.string().min(20, "Paragraph must be at least 20 characters"),
    image: z
        .instanceof(FileList)
        .refine(files => files.length === 0 || files[0].size < 10_000_000, "Image must be less than 10MB")
        .refine(files => files.length === 0 || ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(files[0].type), "Only JPEG, PNG, GIF, and WEBP formats are supported")
        .optional(),
    tags: z
        .array(z.object({ value: z.string() }))
        .min(1, "At least one tag is required")
        .max(5, "Only 5 tags can be defined"),
    postId: z.string()
});

export type PostSchemaType = z.infer<typeof PostSchema>;

export const EditPost = () => {
    const params = useParams();
    const navigate = useNavigate();
    const postId = params.postId;
    const [previewUrl, setPreviewUrl] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState("");

    const { mutate: EditPost, isPending } = useEditPost(postId as string);
    const { data, isLoading } = useDetailedPost(postId as string);
    const post = data?.data;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
        watch,
    } = useForm<PostSchemaType>({
        resolver: zodResolver(PostSchema)
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'tags'
    });

    const profilePicture = watch("image");
    const title = watch("title");
    const paragraph = watch("paragraph");

    useEffect(() => {
        if (!profilePicture || profilePicture.length === 0) {
            setPreviewUrl("");
            return;
        }

        const file = profilePicture[0];
        const objectURL = URL.createObjectURL(file);
        setPreviewUrl(objectURL);

        return () => URL.revokeObjectURL(objectURL);
    }, [profilePicture]);

    useEffect(() => {
        if (!post) return;

        reset({
            title: post.title,
            paragraph: post.paragraph,
            tags: post.tags.map(tag => ({ value: tag })),
            postId: post.id,
        });

        setPreviewUrl(post.img);
    }, [post, reset]);

    const onSubmit: SubmitHandler<PostSchemaType> = (data) => {
        setErrorMessage("");
        EditPost(data, {
            onSuccess: (response) => {
                if (response.success) {
                    toast.success(response.message || "Edits saved successfully!");
                    setPreviewUrl("");
                    reset();
                }
            },
            onError: (error) => {
                setErrorMessage(getErrorMessage(error, "Could not save edits"));
                console.error("Edit error in component:", error);
            }
        });
    };

    function addTag(value: string) {
        if (fields.length >= 5) {
            toast.error("Maximum 5 tags allowed");
            return;
        }
        if (fields.some(field => field.value.toLowerCase() === value.toLowerCase())) {
            toast.error("Tag already added");
            return;
        }

        append({ value });
    }

    const titleLength = title?.length ?? 0;
    const paragraphLength = paragraph?.length ?? 0;

    if (isLoading) return <PageSkeleton />;

    if (!post) {
        return (
            <EmptyState
                title="Story not found"
                description="It may have been moved or deleted."
                action={<PrimaryAction onClick={() => navigate(-1)}>Go back</PrimaryAction>}
            />
        );
    }

    return (
        <PostEditorLayout
            heading="Edit story"
            status={{ label: post.status === "PUBLISHED" ? "Published" : "Draft", live: post.status === "PUBLISHED" }}
            submitLabel={post.status === "PUBLISHED" ? "Save changes" : "Publish"}
            pendingLabel="Saving"
            isPending={isPending}
            formId="edit-post-form"
            onSubmit={handleSubmit(onSubmit)}
            errorMessage={errorMessage}
            previewUrl={previewUrl}
            imageProps={register("image")}
            titleProps={register("title")}
            bodyProps={register("paragraph")}
            errors={{
                image: errors.image?.message,
                title: errors.title?.message,
                paragraph: errors.paragraph?.message,
                tags: errors.tags?.message,
            }}
            tags={fields.map((field) => field.value)}
            onAddTag={addTag}
            onRemoveTag={remove}
            titleLength={titleLength}
            paragraphLength={paragraphLength}
        />
    );
};
