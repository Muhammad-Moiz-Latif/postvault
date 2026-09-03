import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod"
import { useForgot } from "../../queries/useForgot";
import { useState } from "react";
import { MoveLeft, Mail, KeyRound, Sparkles } from "lucide-react";

const resetEmailSchema = z.object({
    email: z.email("Please enter a valid email").min(1, "Email is required").trim()
});

export type resetEmailType = z.infer<typeof resetEmailSchema>;

export default function EnterEmail({ setReset }: { setReset: React.Dispatch<React.SetStateAction<boolean>> }) {
    const [Message, setMessage] = useState("");
    const { register, handleSubmit, reset, formState: {
        errors
    } } = useForm({
        resolver: zodResolver(resetEmailSchema)
    });
    const { mutate, isPending } = useForgot();

    const onSubmit: SubmitHandler<resetEmailType> = async (data) => {
        setMessage("");
        mutate(data.email, {
            onSuccess: (response) => {
                if (response.success) {
                    setMessage("A verification link has been sent to your email");
                    reset()
                }
            },
            onError: (response) => {
                setMessage("Could not send verification link");
                console.error(response.message);
            }
        })
    };

    return (
        <div className="relative w-full max-w-md mx-auto bg-background rounded-2xl border border-border/60 shadow-2xl p-8 sm:p-10 overflow-hidden">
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

                {/* Header */}
                <div className="text-center mb-2">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <span className="size-1.5 rounded-full bg-primary" />
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary/80">
                            Password Reset
                        </span>
                    </div>
                    <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                        Forgot your password?
                    </h1>
                    <p className="text-sm text-muted-foreground mt-2 font-sans leading-relaxed max-w-xs mx-auto">
                        No worries. We'll send you instructions to reset your password.
                    </p>
                </div>

                {/* Success message */}
                {Message && (
                    <div className="w-full mt-4 flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 px-4 py-2.5 rounded-xl">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        {Message}
                    </div>
                )}

                {/* Form */}
                <form className="w-full mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
                    <div className="space-y-1.5">
                        <label htmlFor="email" className="font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                            Email address
                        </label>

                        <div className="relative">
                            <Mail
                                size={15}
                                strokeWidth={1.4}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
                            />

                            <input
                                id="email"
                                {...register("email")}
                                placeholder="you@example.com"
                                className={`w-full pl-9 pr-4 py-3 text-sm bg-background text-foreground font-sans outline-none transition-all border rounded-xl placeholder:text-muted-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/10 ${errors.email ? 'border-destructive' : 'border-border/60'
                                    }`}
                            />
                        </div>

                        {errors.email && (
                            <p className="text-[10px] text-destructive font-sans">{errors.email.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full group py-3.5 rounded-xl bg-foreground text-background font-sans text-sm font-semibold hover:bg-foreground/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                Send reset link
                                <Mail size={14} className="transition-transform group-hover:translate-x-0.5" />
                            </>
                        )}
                    </button>
                </form>

                {/* Back button */}
                <button
                    className="mt-6 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors group"
                    onClick={() => setReset(prev => !prev)}
                >
                    <MoveLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
                    Back to log in
                </button>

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
    )
}