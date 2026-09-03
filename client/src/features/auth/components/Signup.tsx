import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react"
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod";
import { VerifyEmail } from "./verifyEmail";
import logo from '../../../assets/logo.png';
import google from '../../../assets/google.png';
import show from '../../../assets/show.png';
import hide from '../../../assets/eye.png';
import bg from '../../../assets/bg1.jfif';
import { Camera, ArrowRight } from "lucide-react";
import { EditorialPanel } from "./EditorialPanel";
import { useSignup } from "../queries/useSignup";


const signupSchema = z.object({
    username: z.string().min(8, "Minimum 8 characters are required").max(25, "username is too long"),
    email: z.email("Please enter a valid email").trim(),
    image: z.instanceof(FileList)
        .refine(files => files.length > 0, "Please select a profile image")
        .refine(files => files.length > 0 && files[0].size < 10_000_000, "Image must be less than 10MB")
        .refine(files => files.length > 0 && ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(files[0].type), "Only JPEG, PNG, GIF, and WEBP formats are supported"),
    password: z.string().min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string()
        .min(1, "Please confirm your password")
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
});

export type signupType = z.infer<typeof signupSchema>;

/* ================================================================
   DATELINE — same journal-entry footer treatment as Login.tsx
================================================================ */
function getDateline() {
    return new Date()
        .toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "2-digit",
        })
        .replace(",", "")
        .replace(" ", " · ")
        .toUpperCase();
}

export const SignUp = ({ isLogin, setLogin }: { isLogin: boolean, setLogin: React.Dispatch<React.SetStateAction<boolean>> }) => {
    const [verificationTokenId, setVerificationTokenId] = useState<string | null>(null);
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [Visible, setVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");
    const [dateline] = useState(getDateline);
    const { mutate, isPending } = useSignup();
    const { handleSubmit, register, watch, reset, formState: { errors } } = useForm<signupType>({
        resolver: zodResolver(signupSchema)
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

    const onSubmit: SubmitHandler<signupType> = (data) => {
        mutate(data, {
            onSuccess: (response) => {
                if (response.success) {
                    setVerificationTokenId(response.data!);
                    setShowVerifyModal(true);
                    reset();
                    setPreviewUrl("");
                }
            },
            onError: (error: any) => {
                setErrorMessage(error.response.data.message);
                console.error("Signup error in component:", error);
            }
        });
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-background">
            <style>{`
                @keyframes rise-in {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes glow-breathe {
                    0%, 100% { opacity: 0.6; }
                    50% { opacity: 1; }
                }
                .rise-in { animation: rise-in 700ms cubic-bezier(0.16,1,0.3,1) both; }
                .glow-breathe { animation: glow-breathe 8s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .rise-in, .glow-breathe { animation: none !important; }
                }
            `}</style>

            {/* ========================================= */}
            {/* PAPER ATMOSPHERE */}
            {/* ========================================= */}

            <div className="pointer-events-none fixed inset-0 z-50 bg-[url('/paper-noise.png')] opacity-[0.018] mix-blend-soft-light" />

            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="glow-breathe absolute -left-40 top-[-15rem] size-[35rem] rounded-full bg-primary/[0.035] blur-3xl" />

                <div className="glow-breathe absolute -right-40 bottom-[-15rem] size-[35rem] rounded-full bg-primary/[0.025] blur-3xl" />
            </div>

            {/* ========================================= */}
            {/* VERIFY EMAIL */}
            {/* ========================================= */}

            {showVerifyModal && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />

                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <VerifyEmail tokenId={verificationTokenId} setVerifyModal={setShowVerifyModal} setIsLogin={setLogin} />
                    </div>
                </>
            )}

            {/* ========================================= */}
            {/* MAIN */}
            {/* ========================================= */}

            <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
                {/* ===================================== */}
                {/* LEFT — EDITORIAL */}
                {/* ===================================== */}

                <div className="hidden min-h-screen p-3 lg:block">
                    <EditorialPanel bg={bg} />
                </div>

                {/* ===================================== */}
                {/* RIGHT — ENTRY */}
                {/* ===================================== */}

                <section className="relative flex min-h-screen items-center justify-center overflow-y-auto px-6 py-10 sm:px-10 lg:px-16">
                    {/* Vertical editorial rule */}
                    <div className="pointer-events-none absolute left-0 top-0 hidden h-full w-px bg-border lg:block" />

                    {/* Ghost P */}
                    <span className="pointer-events-none absolute -bottom-24 right-[-2rem] select-none font-serif text-[20rem] font-bold leading-none text-primary/[0.025]">
                        P
                    </span>

                    <div className="rise-in relative z-10 w-full max-w-[440px] py-6">
                        {/* ================================= */}
                        {/* BRAND */}
                        {/* ================================= */}

                        <div className="mb-10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img
                                    src={logo}
                                    alt="PostVault"
                                    className="size-8 object-contain"
                                />

                                <div>
                                    <p className="font-serif text-lg font-semibold leading-none">
                                        PostVault
                                    </p>

                                    <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.25em] text-muted-foreground">
                                        The Journal
                                    </p>
                                </div>
                            </div>

                            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                                Vol. I
                            </span>
                        </div>

                        {/* ================================= */}
                        {/* HEADER */}
                        {/* ================================= */}

                        <header className="mb-9">
                            <div className="mb-5 flex items-center gap-3">
                                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary">
                                    Begin writing
                                </span>

                                <span className="h-px w-8 bg-primary/40" />
                            </div>

                            <h1 className="font-serif text-[2.9rem] font-semibold leading-[0.95] tracking-[-0.05em] sm:text-[3.4rem]">
                                Make room
                                <br />
                                for a thought.
                            </h1>

                            <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
                                Create a quiet place for your ideas to take shape.
                            </p>
                        </header>

                        {/* ================================= */}
                        {/* LOGIN / SIGNUP */}
                        {/* ================================= */}

                        <div className="mb-9 flex items-center gap-6 border-b border-border">
                            <button
                                type="button"
                                onClick={() => setLogin(true)}
                                className={`relative pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${isLogin
                                    ? "text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Login

                                {isLogin && (
                                    <span className="absolute bottom-[-1px] left-0 h-px w-full bg-primary" />
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => setLogin(false)}
                                className={`relative pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${!isLogin
                                    ? "text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Sign up

                                {!isLogin && (
                                    <span className="absolute bottom-[-1px] left-0 h-px w-full bg-primary" />
                                )}
                            </button>
                        </div>

                        {/* ================================= */}
                        {/* FORM */}
                        {/* ================================= */}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
                            {/* ERROR */}
                            {errorMessage && (
                                <div className="flex items-start gap-3 border-l-2 border-destructive bg-destructive/[0.04] px-4 py-3 text-xs text-destructive">
                                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-destructive" />

                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            {/* PROFILE PICTURE */}
                            <div className="flex items-center gap-4">
                                <label className="group relative cursor-pointer">
                                    <div className="flex size-16 items-center justify-center overflow-hidden rounded-full border border-dashed border-border bg-card transition-colors group-hover:border-primary/60">
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Preview" className="size-full object-cover" />
                                        ) : (
                                            <Camera size={18} strokeWidth={1.5} className="text-muted-foreground/60" />
                                        )}
                                    </div>

                                    <div className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border border-background bg-primary text-[11px] font-bold text-primary-foreground shadow-sm">
                                        +
                                    </div>

                                    <input type="file" accept="image/*" {...register("image")} className="hidden" />
                                </label>

                                <div>
                                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-foreground">
                                        Add a photo
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        This helps others recognize you
                                    </p>
                                    {errors.image && (
                                        <p className="mt-1 font-mono text-[9px] text-destructive">{errors.image.message}</p>
                                    )}
                                </div>
                            </div>

                            {/* USERNAME + EMAIL — ink-fill underline on focus */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="group">
                                    <label className="mb-2 block font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                        Username
                                    </label>

                                    <div className="relative">
                                        <input
                                            {...register("username")}
                                            type="text"
                                            placeholder="johndoe"
                                            className={`peer w-full border-b bg-transparent py-3 pr-2 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/35 ${errors.username ? "border-destructive" : "border-border"
                                                }`}
                                        />

                                        {!errors.username && (
                                            <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out peer-focus:scale-x-100" />
                                        )}
                                    </div>

                                    {errors.username && (
                                        <p className="mt-2 font-mono text-[9px] text-destructive">{errors.username.message}</p>
                                    )}
                                </div>

                                <div className="group">
                                    <label className="mb-2 block font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                        Email
                                    </label>

                                    <div className="relative">
                                        <input
                                            {...register("email")}
                                            type="email"
                                            placeholder="you@example.com"
                                            className={`peer w-full border-b bg-transparent py-3 pr-2 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/35 ${errors.email ? "border-destructive" : "border-border"
                                                }`}
                                        />

                                        {!errors.email && (
                                            <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out peer-focus:scale-x-100" />
                                        )}
                                    </div>

                                    {errors.email && (
                                        <p className="mt-2 font-mono text-[9px] text-destructive">{errors.email.message}</p>
                                    )}
                                </div>
                            </div>

                            {/* PASSWORD + CONFIRM — ink-fill underline on focus */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="group">
                                    <label className="mb-2 block font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                        Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            {...register("password")}
                                            type={isVisible ? "text" : "password"}
                                            placeholder="••••••••"
                                            className={`peer w-full border-b bg-transparent py-3 pr-8 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/35 ${errors.password ? "border-destructive" : "border-border"
                                                }`}
                                        />

                                        {!errors.password && (
                                            <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out peer-focus:scale-x-100" />
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setIsVisible(prev => !prev)}
                                            className="absolute right-0 top-1/2 -translate-y-1/2 opacity-50 transition-opacity hover:opacity-100"
                                        >
                                            <img src={isVisible ? hide : show} className="size-4" alt="Toggle password visibility" />
                                        </button>
                                    </div>

                                    {errors.password && (
                                        <p className="mt-2 font-mono text-[9px] text-destructive">{errors.password.message}</p>
                                    )}
                                </div>

                                <div className="group">
                                    <label className="mb-2 block font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                        Confirm
                                    </label>

                                    <div className="relative">
                                        <input
                                            {...register("confirmPassword")}
                                            type={Visible ? "text" : "password"}
                                            placeholder="••••••••"
                                            className={`peer w-full border-b bg-transparent py-3 pr-8 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/35 ${errors.confirmPassword ? "border-destructive" : "border-border"
                                                }`}
                                        />

                                        {!errors.confirmPassword && (
                                            <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out peer-focus:scale-x-100" />
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setVisible(prev => !prev)}
                                            className="absolute right-0 top-1/2 -translate-y-1/2 opacity-50 transition-opacity hover:opacity-100"
                                        >
                                            <img src={Visible ? hide : show} className="size-4" alt="Toggle password visibility" />
                                        </button>
                                    </div>

                                    {errors.confirmPassword && (
                                        <p className="mt-2 font-mono text-[9px] text-destructive">{errors.confirmPassword.message}</p>
                                    )}
                                </div>
                            </div>

                            {/* SUBMIT — warm lamplight glow on hover, echoing the panel */}
                            <button
                                type="submit"
                                disabled={isPending}
                                className="group flex w-full items-center justify-between rounded-md border border-foreground bg-foreground px-5 py-4 text-background  transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 hover:cursor-pointer"
                            >
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                                    {isPending ? "Creating your account..." : "Create your account"}
                                </span>

                                <ArrowRight
                                    size={16}
                                    strokeWidth={1.5}
                                    className="transition-transform duration-300 group-hover:translate-x-1"
                                />
                            </button>

                            {/* DIVIDER */}
                            <div className="flex items-center gap-4 py-1">
                                <div className="h-px flex-1 bg-border" />

                                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted-foreground">
                                    Or
                                </span>

                                <div className="h-px flex-1 bg-border" />
                            </div>

                            {/* GOOGLE */}
                            <button
                                type="button"
                                onClick={() => { window.location.href = `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`; }}
                                className="group flex w-full items-center justify-center gap-3 rounded-md border border-border bg-transparent px-5 py-3.5 transition-all duration-300 hover:border-foreground/20 hover:cursor-pointer hover:bg-secondary/30"
                            >
                                <img src={google} className="size-4" alt="Google" />

                                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.15em]">
                                    Continue with Google
                                </span>
                            </button>
                        </form>

                        {/* ================================= */}
                        {/* FOOTER — dated like a journal entry */}
                        {/* ================================= */}

                        <div className="mt-12 border-t border-border pt-5">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted-foreground/60">
                                    PostVault
                                </span>

                                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted-foreground/60">
                                    {dateline}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};