import { getErrorMessage } from "../../../lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form";
import z from "zod";
import { useBlocker } from "react-router";
import { useDraftPost } from "../queries/useDraftPost";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PostEditorLayout } from "../components/PostEditorLayout";
import { usePublishPost } from "../queries/usePublishPost";
const PostSchema = z.object({
    title: z
        .string()
        .min(10, "Title must be at least 10 characters")
        .max(60, "Title cannot be longer than 60 characters"),
    paragraph: z.string().min(20, "Paragraph must be at least 20 characters"),
    image: z
        .instanceof(FileList)
        .refine((files) => files.length > 0, "Please select an image for your post")
        .refine(
            (files) => files.length > 0 && files[0].size < 10_000_000,
            "Image must be less than 10MB"
        )
        .refine(
            (files) =>
                files.length > 0 &&
                ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(files[0].type),
            "Only JPEG, PNG, GIF, and WEBP formats are supported"
        ),
    tags: z
        .array(z.object({ value: z.string() }))
        .min(1, "At least one tag is required")
        .max(5, "Only 5 tags can be defined"),
});

export type PostSchemaType = z.infer<typeof PostSchema>;

export const CreatePost = () => {
    const [previewUrl, setPreviewUrl] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState("");

    const queryClient = useQueryClient();
    const { mutate: PublishPost, isPending } = usePublishPost();
    const { mutate: SaveDraft, isPending: DraftPending } = useDraftPost();

    const {
        register,
        handleSubmit,
        control,
        reset,
        getValues,
        formState: { errors, isDirty },
        watch,
    } = useForm<PostSchemaType>({
        resolver: zodResolver(PostSchema),
        defaultValues: {
            title: "",
            paragraph: "",
            tags: [],
        },
    });

    const formValues = watch();

    const hasContent = () => {
        return (
            (formValues.title && formValues.title.trim().length > 0) ||
            (formValues.paragraph && formValues.paragraph.trim().length > 0) ||
            (formValues.image && formValues.image.length > 0) ||
            (formValues.tags && formValues.tags.length > 0)
        );
    };

    const blocker = useBlocker(isDirty && hasContent());

    const { fields, append, remove } = useFieldArray({
        control,
        name: "tags",
    });

    const profilePicture = watch("image");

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

    const onSubmit: SubmitHandler<PostSchemaType> = (data) => {
        setErrorMessage("");

        PublishPost(data, {
            onSuccess: (response) => {
                if (response.success) {
                    toast.success(response.message);
                    queryClient.invalidateQueries({ queryKey: ["all-posts"] });
                    setPreviewUrl("");
                    reset();
                }
            },
            onError: (error) => {
                setErrorMessage(getErrorMessage(error));
                console.error("Publish error in component:", error);
            },
        });
    };

    function onSave() {
        const currentFormData = getValues();

        SaveDraft(currentFormData, {
            onSuccess: (response) => {
                if (response.success) {
                    blocker.proceed?.();
                }
            },
            onError: (error) => {
                toast.error("Failed to save draft");
                console.error("Draft error in component:", getErrorMessage(error));
            },
        });
    }

    function onCancel() {
        blocker.reset?.();
    }

    function onDiscard() {
        blocker.proceed?.();
    }

    const titleLength = formValues.title?.length ?? 0;
    const paragraphLength = formValues.paragraph?.length ?? 0;

    function addTag(value: string) {
        if (fields.length >= 5) {
            toast.error("Maximum 5 tags allowed");
            return;
        }
        if (fields.some((field) => field.value.toLowerCase() === value.toLowerCase())) {
            toast.error("Tag already added");
            return;
        }
        append({ value });
    }

    return (
        <>
            <PostEditorLayout
                heading="New story"
                status={{ label: "Draft", live: false }}
                submitLabel="Publish"
                pendingLabel="Publishing"
                isPending={isPending}
                formId="post-form"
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

            {blocker.state === "blocked" && (
                <ConfirmDialog
                    onSave={onSave}
                    onCancel={onCancel}
                    onDiscard={onDiscard}
                    isPending={DraftPending}
                />
            )}
        </>
    );
};
