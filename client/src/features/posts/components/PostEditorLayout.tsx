import { useEffect, useState, type ComponentProps, type FormEventHandler } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Check, ImagePlus, Loader2, X } from "lucide-react";

/* The writing screen, shared by "new story" and "edit story". The pages keep
   their own form logic and pass in the pieces; this component is only layout. */

type Props = {
    heading: string;
    /** Small status next to the publish button, e.g. "Draft". */
    status?: { label: string; live: boolean };
    submitLabel: string;
    pendingLabel: string;
    isPending: boolean;
    formId: string;
    onSubmit: FormEventHandler<HTMLFormElement>;
    errorMessage: string;
    previewUrl: string;
    imageProps: ComponentProps<"input">;
    titleProps: ComponentProps<"textarea">;
    bodyProps: ComponentProps<"textarea">;
    errors: { image?: string; title?: string; paragraph?: string; tags?: string };
    tags: string[];
    onAddTag: (value: string) => void;
    onRemoveTag: (index: number) => void;
    titleLength: number;
    paragraphLength: number;
    children?: React.ReactNode;
};

export function PostEditorLayout({
    heading,
    status,
    submitLabel,
    pendingLabel,
    isPending,
    formId,
    onSubmit,
    errorMessage,
    previewUrl,
    imageProps,
    titleProps,
    bodyProps,
    errors,
    tags,
    onAddTag,
    onRemoveTag,
    titleLength,
    paragraphLength,
    children,
}: Props) {
    const navigate = useNavigate();
    const [tagInput, setTagInput] = useState("");

    // Grow the title field with its text (also covers a title pre-filled by the edit screen).
    useEffect(() => {
        const el = document.getElementById("story-title");
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    }, [titleLength]);

    const commitTag = () => {
        const value = tagInput.trim();
        if (!value) return;
        onAddTag(value);
        setTagInput("");
    };

    const checklist = [
        { label: "Title", ready: titleLength >= 10, hint: "10+ characters" },
        { label: "Story", ready: paragraphLength >= 20, hint: "20+ characters" },
        { label: "Tags", ready: tags.length > 0, hint: `${tags.length}/5` },
    ];

    return (
        <div className="hero-wash min-h-screen text-foreground">
            <header className="sticky top-[72px] z-30 h-16 border-b border-border bg-background">
                <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                            aria-label="Go back"
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <h1 className="font-serif text-xl font-medium tracking-tight">{heading}</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {status && (
                            <span
                                className={`hidden items-center gap-2 text-[13px] font-medium md:flex ${status.live ? "text-primary" : "text-muted-foreground"}`}
                            >
                                <span className={`size-1.5 rounded-full ${status.live ? "bg-primary" : "bg-muted-foreground"}`} />
                                {status.label}
                            </span>
                        )}

                        <button
                            type="submit"
                            form={formId}
                            disabled={isPending}
                            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#B8603F] to-[#963F25] px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_20px_-10px_rgb(143_69_41/0.7)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 disabled:opacity-60"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 size={15} className="animate-spin" aria-hidden />
                                    {pendingLabel}
                                </>
                            ) : (
                                <>
                                    <Check size={15} aria-hidden />
                                    {submitLabel}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_240px] xl:gap-16">
                    <div className="mx-auto w-full min-w-0 max-w-3xl">
                        {errorMessage && (
                            <div role="alert" className="mb-8 rounded-lg border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-[13px] text-destructive">
                                {errorMessage}
                            </div>
                        )}

                        <form id={formId} onSubmit={onSubmit} className="space-y-10" noValidate>
                            <section>
                                <label
                                    htmlFor="cover-image"
                                    className="group relative block cursor-pointer overflow-hidden rounded-xl border border-border bg-card transition-colors duration-150 hover:border-primary/40"
                                >
                                    <div className="flex aspect-[16/7] min-h-[200px] items-center justify-center overflow-hidden">
                                        {previewUrl ? (
                                            <>
                                                <img src={previewUrl} alt="Cover preview" className="size-full object-cover" />
                                                <span className="absolute bottom-4 right-4 rounded-full bg-background px-3 py-1.5 text-[13px] font-medium opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100">
                                                    Change image
                                                </span>
                                            </>
                                        ) : (
                                            <div className="px-6 text-center">
                                                <ImagePlus size={26} strokeWidth={1.4} className="mx-auto text-muted-foreground" aria-hidden />
                                                <p className="mt-3 text-[15px] font-medium">Add a cover image</p>
                                                <p className="mt-1 text-[13px] text-muted-foreground">JPG, PNG, GIF or WEBP, under 10MB</p>
                                            </div>
                                        )}
                                    </div>

                                    <input {...imageProps} id="cover-image" type="file" accept="image/*" className="sr-only" />
                                </label>

                                {errors.image && <p className="mt-2 text-[13px] text-destructive">{errors.image}</p>}
                            </section>

                            <section className="rounded-2xl border border-border bg-card px-6 shadow-[inset_0_1px_0_var(--paper-hi),0_20px_44px_-24px_rgb(36_33_29/0.35)] sm:px-10">
                                <div className="relative py-7">
                                    <label htmlFor="story-title" className="sr-only">Title</label>
                                    <textarea
                                        {...titleProps}
                                        id="story-title"
                                        rows={1}
                                        placeholder="Title"
                                        // A title is one paragraph that wraps; Enter must not add a line break.
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") e.preventDefault();
                                        }}
                                        className="block w-full resize-none overflow-hidden bg-transparent font-serif text-4xl font-normal leading-[1.02] tracking-[-0.035em] outline-none placeholder:text-muted-foreground/70 sm:text-5xl lg:text-[3.5rem]"
                                    />
                                    <span className="tnum absolute bottom-2 right-0 text-[13px] text-muted-foreground">{titleLength}/60</span>
                                </div>

                                {errors.title && <p className="pb-3 text-[13px] text-destructive">{errors.title}</p>}

                                <div className="border-t border-border/70 py-7">
                                    <label htmlFor="story-body" className="sr-only">Story</label>
                                    <textarea
                                        rows={16}
                                        {...bodyProps}
                                        id="story-body"
                                        placeholder="Start writing…"
                                        className="w-full resize-none bg-transparent font-serif text-[1.2rem] leading-[1.75] text-foreground outline-none placeholder:text-muted-foreground/70"
                                    />
                                    <div className="mt-2 flex items-center justify-between">
                                        {errors.paragraph ? (
                                            <p className="text-[13px] text-destructive">{errors.paragraph}</p>
                                        ) : (
                                            <span />
                                        )}
                                        <span className="tnum text-[13px] text-muted-foreground">{paragraphLength} characters</span>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <label htmlFor="story-tags" className="mb-2 block text-[15px] font-medium">
                                    Tags
                                </label>
                                <input
                                    id="story-tags"
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            commitTag();
                                        }
                                    }}
                                    placeholder="Type a tag and press Enter (up to 5)"
                                    className="h-12 w-full rounded-lg border border-border bg-card px-4 text-[15px] outline-none transition-colors duration-150 placeholder:text-muted-foreground focus:border-primary/60"
                                />

                                {tags.length > 0 && (
                                    <ul className="mt-4 flex flex-wrap gap-2">
                                        {tags.map((tag, index) => (
                                            <li
                                                key={tag}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-muted py-1.5 pl-3 pr-1.5 text-[13px] font-medium text-foreground/80"
                                            >
                                                {tag}
                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveTag(index)}
                                                    className="flex size-5 items-center justify-center rounded-full transition-colors duration-150 hover:bg-background hover:text-destructive"
                                                    aria-label={`Remove ${tag}`}
                                                >
                                                    <X size={12} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {errors.tags && <p className="mt-3 text-[13px] text-destructive">{errors.tags}</p>}
                            </section>

                            {children}
                        </form>
                    </div>

                    <aside className="hidden lg:block">
                        <div className="sticky top-[152px]">
                            <h2 className="mb-3 font-sans text-[13px] font-semibold tracking-normal text-muted-foreground">Before you publish</h2>
                            <ul className="space-y-2.5 text-[14px]">
                                {checklist.map((item) => (
                                    <li key={item.label} className="flex items-center justify-between gap-3">
                                        <span className="text-foreground/80">{item.label}</span>
                                        <span className={`tnum inline-flex items-center gap-1.5 ${item.ready ? "text-primary" : "text-muted-foreground"}`}>
                                            {item.ready && <Check size={14} aria-hidden />}
                                            {item.ready ? "Ready" : item.hint}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}
