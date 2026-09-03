import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router"
import z from "zod";
import { useReset } from "../queries/useReset";
import { toast } from 'sonner';
import { KeyRound, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

const resetPasswordSchema = z.object({
    password: z.string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
    confirm_password: z.string()
        .min(1, "Confirm password is required")
}).refine(data => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"]
});

export type resetPasswordType = z.infer<typeof resetPasswordSchema>;

export const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const [token, setToken] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const { reset, handleSubmit, register, watch, formState: { errors } } = useForm<resetPasswordType>({
        resolver: zodResolver(resetPasswordSchema)
    });

    const { mutate, isPending } = useReset();
    const navigate = useNavigate();

    const password = watch("password");
    const confirmPassword = watch("confirm_password");

    useEffect(() => {
        const getToken = searchParams.get('token');
        if (getToken) {
            setToken(getToken)
        } else {
            console.error('No reset token found in URL');
        }
    }, [searchParams]);

    const onSubmit: SubmitHandler<resetPasswordType> = (data) => {
        setErrorMessage("");

        mutate({
            password: data.password,
            resetToken: token
        }, {
            onSuccess: (response) => {
                if (response.success) {
                    setIsSuccess(true);
                    toast.success(response.message);
                    reset();
                    setTimeout(() => {
                        navigate('/auth');
                    }, 2000);
                };
            },
            onError: (error) => {
                setErrorMessage(error.response?.data?.message || "Something went wrong. Please try again.");
                console.error(error);
            }
        })
    };

    const isPasswordValid = password?.length >= 8;
    const doPasswordsMatch = password === confirmPassword && password?.length > 0;

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-background flex items-center justify-center p-4">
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

            {/* Ambient glow */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="glow-breathe absolute -left-40 top-[-15rem] size-[35rem] rounded-full bg-primary/[0.035] blur-3xl" />
                <div className="glow-breathe absolute -right-40 bottom-[-15rem] size-[35rem] rounded-full bg-primary/[0.025] blur-3xl" />
            </div>

            {/* Paper texture */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-[url('/paper-noise.png')] opacity-[0.018] mix-blend-soft-light" />

            <div className="relative z-10 w-full max-w-md">
                {/* Back button */}
                <button
                    onClick={() => navigate('/auth')}
                    className="mb-6 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-foreground transition-colors group"
                >
                    <ArrowRight size={13} className="rotate-180 transition-transform group-hover:-translate-x-0.5" />
                    Back to login
                </button>

                <div className="relative bg-background rounded-2xl border border-border/60 shadow-2xl p-8 sm:p-10 overflow-hidden rise-in">
                    {/* Decorative elements */}
                    <div className="absolute -top-24 -right-24 size-48 rounded-full bg-primary/[0.03] blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 size-48 rounded-full bg-primary/[0.03] blur-3xl" />

                    {/* Subtle texture */}
                    <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
                    }} />

                    <div className="relative z-10 flex flex-col items-center">
                        {/* Icon */}
                        <div className="relative mb-6">
                            <div className="absolute -inset-4 rounded-full bg-primary/10 blur-xl animate-pulse" />
                            <div className="relative size-14 rounded-full border border-border/60 bg-card flex items-center justify-center">
                                <KeyRound size={20} strokeWidth={1.5} className="text-primary" />
                            </div>
                        </div>

                        {/* Success state */}
                        {isSuccess ? (
                            <div className="text-center space-y-4">
                                <div className="flex items-center justify-center gap-2">
                                    <CheckCircle2 size={20} className="text-emerald-500" />
                                    <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400">
                                        Password reset
                                    </span>
                                </div>
                                <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                                    Password updated
                                </h1>
                                <p className="text-sm text-muted-foreground font-sans leading-relaxed max-w-xs mx-auto">
                                    Your password has been successfully reset. Redirecting you to login...
                                </p>
                                <div className="flex justify-center">
                                    <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Header */}
                                <div className="text-center mb-6">
                                    <div className="flex items-center justify-center gap-2 mb-3">
                                        <span className="size-1.5 rounded-full bg-primary" />
                                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary/80">
                                            Reset Password
                                        </span>
                                    </div>
                                    <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                                        Set new password
                                    </h1>
                                    <p className="text-sm text-muted-foreground mt-2 font-sans leading-relaxed">
                                        Must be at least 8 characters.
                                    </p>
                                </div>

                                {/* Error message */}
                                {errorMessage && (
                                    <div className="w-full mb-4 flex items-start gap-3 border-l-2 border-destructive bg-destructive/[0.04] px-4 py-3 text-xs text-destructive">
                                        <span className="mt-1 size-1.5 shrink-0 rounded-full bg-destructive" />
                                        <span>{errorMessage}</span>
                                    </div>
                                )}

                                {/* Form */}
                                <form className="w-full space-y-4" onSubmit={handleSubmit(onSubmit)}>
                                    {/* Password */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="password" className="font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                            New password
                                        </label>

                                        <div className="relative">
                                            <KeyRound
                                                size={15}
                                                strokeWidth={1.4}
                                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
                                            />

                                            <input
                                                id="password"
                                                type="password"
                                                {...register("password")}
                                                placeholder="Enter your new password"
                                                className={`w-full pl-9 pr-4 py-3 text-sm bg-background text-foreground font-sans outline-none transition-all border rounded-xl placeholder:text-muted-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/10 ${errors.password ? 'border-destructive' : 'border-border/60'
                                                    }`}
                                            />
                                        </div>

                                        {errors.password && (
                                            <p className="text-[10px] text-destructive font-sans">{errors.password.message}</p>
                                        )}

                                        {/* Password strength indicator */}
                                        {password && (
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className={`flex-1 h-1 rounded-full transition-colors ${isPasswordValid ? 'bg-emerald-500' : 'bg-muted'
                                                    }`} />
                                                <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60">
                                                    {isPasswordValid ? 'Strong' : '8+ characters required'}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="confirm_password" className="font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                                            Confirm password
                                        </label>

                                        <div className="relative">
                                            <KeyRound
                                                size={15}
                                                strokeWidth={1.4}
                                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
                                            />

                                            <input
                                                id="confirm_password"
                                                type="password"
                                                {...register("confirm_password")}
                                                placeholder="Confirm your password"
                                                className={`w-full pl-9 pr-4 py-3 text-sm bg-background text-foreground font-sans outline-none transition-all border rounded-xl placeholder:text-muted-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/10 ${errors.confirm_password ? 'border-destructive' : 'border-border/60'
                                                    }`}
                                            />
                                        </div>

                                        {errors.confirm_password && (
                                            <p className="text-[10px] text-destructive font-sans">{errors.confirm_password.message}</p>
                                        )}

                                        {/* Password match indicator */}
                                        {confirmPassword && doPasswordsMatch && (
                                            <div className="flex items-center gap-2 mt-1">
                                                <CheckCircle2 size={12} className="text-emerald-500" />
                                                <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                                                    Passwords match
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="w-full group py-3.5 rounded-xl bg-foreground text-background font-sans text-sm font-semibold hover:bg-foreground/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                                    >
                                        {isPending ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                                                Resetting...
                                            </>
                                        ) : (
                                            <>
                                                Reset password
                                                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            </>
                        )}

                        {/* Divider with decorative line */}
                        <div className="w-full mt-6 flex items-center gap-3">
                            <span className="h-px flex-1 bg-border/40" />
                            <Sparkles size={10} className="text-primary/30" />
                            <span className="h-px flex-1 bg-border/40" />
                        </div>

                        <p className="mt-4 text-[9px] font-mono tracking-wider text-muted-foreground/30 text-center">
                            PostVault · A calm place for your words
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ResetPassword