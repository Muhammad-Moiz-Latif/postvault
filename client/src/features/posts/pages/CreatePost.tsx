import { getErrorMessage } from "../../../lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form";
import z from "zod";
import { useBlocker, useNavigate } from "react-router";
import { useDraftPost } from "../queries/useDraftPost";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { usePublishPost } from "../queries/usePublishPost";
import {
    ArrowLeft,
    Check,
    ImagePlus,
    Loader2,
    PenLine,
    Tag,
    X,
} from "lucide-react";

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
    const navigate = useNavigate();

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

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Publishing header */}
            <header className="sticky top-0 z-30 h-[72px] border-b border-border/60 bg-background/90 backdrop-blur-xl">
                <div className="h-full max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="size-9 rounded-full border border-border/70 bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
                            aria-label="Go back"
                        >
                            <ArrowLeft size={16} />
                        </button>

                        <div className="hidden sm:block">
                            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                                PostVault
                            </p>
                            <p className="font-serif text-base leading-none mt-1">
                                New story
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
                            <span className="size-1.5 rounded-full bg-primary" />
                            Drafting
                        </div>

                        <button
                            type="submit"
                            form="post-form"
                            disabled={isPending}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 disabled:opacity-50 transition-opacity"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    Publishing
                                </>
                            ) : (
                                <>
                                    <Check size={14} />
                                    Publish
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-10 xl:gap-16">
                    {/* Editor */}
                    <div className="min-w-0">
                        <div className="max-w-3xl mx-auto">
                            {errorMessage && (
                                <div className="mb-8 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3">
                                    <p className="text-xs text-destructive font-sans">
                                        {errorMessage}
                                    </p>
                                </div>
                            )}

                            <form
                                id="post-form"
                                onSubmit={handleSubmit(onSubmit)}
                                className="space-y-10"
                            >
                                {/* Cover */}
                                <section>
                                    <div className="flex items-end justify-between mb-3">
                                        <div>
                                            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-primary mb-1">
                                                01 · Cover
                                            </p>
                                            <h2 className="font-serif text-lg font-semibold">
                                                Give your story a face
                                            </h2>
                                        </div>
                                        <span className="text-[10px] text-muted-foreground font-mono">
                                            Optional visually · Required to publish
                                        </span>
                                    </div>

                                    <label
                                        htmlFor="profile-picture"
                                        className="group relative block cursor-pointer overflow-hidden rounded-2xl border border-border/70 bg-card transition-all hover:border-primary/40"
                                    >
                                        <div className="aspect-[16/7] min-h-[210px] flex items-center justify-center overflow-hidden">
                                            {previewUrl ? (
                                                <>
                                                    <img
                                                        src={previewUrl}
                                                        alt="Preview"
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                                    <div className="absolute bottom-4 right-4 rounded-full bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] font-sans font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                                                        Change image
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="text-center px-6">
                                                    <div className="mx-auto mb-3 size-11 rounded-full border border-border bg-background flex items-center justify-center">
                                                        <ImagePlus
                                                            size={18}
                                                            className="text-primary"
                                                            strokeWidth={1.5}
                                                        />
                                                    </div>
                                                    <p className="font-serif text-lg font-semibold">
                                                        Choose a cover image
                                                    </p>
                                                    <p className="text-xs text-muted-foreground font-sans mt-1.5">
                                                        JPG, PNG, GIF or WEBP · less than 10MB
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <input
                                            {...register("image")}
                                            id="profile-picture"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                        />
                                    </label>

                                    {errors.image && (
                                        <p className="mt-2 text-xs text-destructive font-sans">
                                            {errors.image.message}
                                        </p>
                                    )}
                                </section>

                                {/* Story */}
                                <section className="pt-4">
                                    <div className="flex items-end justify-between mb-7">
                                        <div>
                                            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-primary mb-1">
                                                02 · Story
                                            </p>
                                            <h2 className="font-serif text-lg font-semibold">
                                                Write something worth reading
                                            </h2>
                                        </div>
                                    </div>

                                    <div className="border-y border-border/60">
                                        <div className="relative py-7">
                                            <input
                                                {...register("title")}
                                                placeholder="Your title..."
                                                className="w-full bg-transparent outline-none font-serif text-4xl sm:text-5xl lg:text-[3.7rem] font-semibold leading-[1.02] tracking-[-0.035em] placeholder:text-muted-foreground/35"
                                            />
                                            <span className="absolute right-0 bottom-2 text-[9px] font-mono text-muted-foreground">
                                                {titleLength}/60
                                            </span>
                                        </div>

                                        {errors.title && (
                                            <p className="pb-3 text-xs text-destructive font-sans">
                                                {errors.title.message}
                                            </p>
                                        )}

                                        <div className="border-t border-border/50 py-7">
                                            <textarea
                                                rows={16}
                                                {...register("paragraph")}
                                                placeholder="Begin your story..."
                                                className="w-full bg-transparent outline-none resize-none font-serif text-[1.08rem] sm:text-[1.15rem] leading-[1.9] text-foreground placeholder:text-muted-foreground/35"
                                            />
                                            <div className="flex items-center justify-between mt-2">
                                                {errors.paragraph ? (
                                                    <p className="text-xs text-destructive font-sans">
                                                        {errors.paragraph.message}
                                                    </p>
                                                ) : (
                                                    <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground/60">
                                                        Take your time
                                                    </span>
                                                )}
                                                <span className="text-[9px] font-mono text-muted-foreground">
                                                    {paragraphLength} chars
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Tags */}
                                <section className="pt-3">
                                    <div className="mb-5">
                                        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-primary mb-1">
                                            03 · Classification
                                        </p>
                                        <h2 className="font-serif text-lg font-semibold">
                                            Help readers find it
                                        </h2>
                                    </div>

                                    <div className="relative">
                                        <Tag
                                            size={16}
                                            strokeWidth={1.5}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />
                                        <input
                                            type="text"
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    const value = e.currentTarget.value.trim();
                                                    if (!value) return;
                                                    if (fields.length >= 5) return;
                                                    append({ value });
                                                    e.currentTarget.value = "";
                                                }
                                            }}
                                            placeholder="Type a tag and press Enter"
                                            className="w-full h-12 pl-11 pr-4 rounded-xl border border-border/70 bg-card outline-none text-sm font-sans focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                                        />
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {fields.map((field, index) => (
                                            <div
                                                key={field.id}
                                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-sans"
                                            >
                                                <span>#{field.value}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => remove(index)}
                                                    className="size-4 rounded-full flex items-center justify-center hover:bg-background hover:text-destructive transition-colors"
                                                    aria-label={`Remove ${field.value}`}
                                                >
                                                    <X size={11} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {errors.tags && (
                                        <p className="mt-3 text-xs text-destructive font-sans">
                                            {errors.tags.message}
                                        </p>
                                    )}
                                </section>
                            </form>
                        </div>
                    </div>

                    {/* Desktop writing guide */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-[104px] space-y-7">
                            <div>
                                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-primary mb-2">
                                    Editor's desk
                                </p>
                                <h3 className="font-serif text-2xl font-semibold leading-tight">
                                    Make it feel like yours.
                                </h3>
                            </div>

                            <div className="space-y-5 text-xs font-sans text-muted-foreground leading-relaxed">
                                <div className="flex gap-3">
                                    <PenLine size={15} className="shrink-0 text-primary mt-0.5" strokeWidth={1.5} />
                                    <p>Lead with a title that creates curiosity without giving everything away.</p>
                                </div>
                                <div className="flex gap-3">
                                    <ImagePlus size={15} className="shrink-0 text-primary mt-0.5" strokeWidth={1.5} />
                                    <p>Choose a cover that adds atmosphere rather than simply repeating the title.</p>
                                </div>
                                <div className="flex gap-3">
                                    <Tag size={15} className="shrink-0 text-primary mt-0.5" strokeWidth={1.5} />
                                    <p>Use a few precise tags so the right readers can discover your work.</p>
                                </div>
                            </div>

                            <div className="border-t border-border/60 pt-5">
                                <p className="font-serif italic text-sm leading-relaxed text-muted-foreground">
                                    “A calm place for your words.”
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/60 bg-card p-4">
                                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground mb-2">
                                    Story checklist
                                </p>
                                <div className="space-y-2.5 text-xs font-sans">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Title</span>
                                        <span className={titleLength >= 10 ? "text-primary" : "text-muted-foreground"}>
                                            {titleLength >= 10 ? "Ready" : "10+ chars"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Body</span>
                                        <span className={paragraphLength >= 20 ? "text-primary" : "text-muted-foreground"}>
                                            {paragraphLength >= 20 ? "Ready" : "20+ chars"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Tags</span>
                                        <span className={fields.length > 0 ? "text-primary" : "text-muted-foreground"}>
                                            {fields.length}/5
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>

            {blocker.state === "blocked" && (
                <ConfirmDialog
                    onSave={onSave}
                    onCancel={onCancel}
                    onDiscard={onDiscard}
                    isPending={DraftPending}
                />
            )}
        </div>
    );
};
