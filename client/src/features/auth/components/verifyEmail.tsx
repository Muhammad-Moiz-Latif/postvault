import { getErrorMessage } from "../../../lib/utils";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "../components/ui/input-otp"
import { useState, useCallback } from "react";
import { toast } from 'sonner';
import { useEmailVerify } from "../queries/useEmailVerify";
import { useNavigate } from "react-router";
import { Mail, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";

export const VerifyEmail = ({
    tokenId,
    setVerifyModal,
    setIsLogin
}: {
    tokenId: string | null;
    setVerifyModal: React.Dispatch<React.SetStateAction<boolean>>;
    setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
    const [value, setValue] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState("");
    const { mutate, isPending } = useEmailVerify();

    const handleVerify = useCallback((otp: string) => {
        if (otp.length !== 6) {
            toast.error("Please enter all 6 digits");
            return;
        }

        setErrorMessage("");

        mutate({ otp, tokenId }, {
            onSuccess: (response) => {
                if (response.success) {
                    setIsSuccess(true);
                    toast.success(response.message);

                    setTimeout(() => {
                        setVerifyModal(false);
                        setIsLogin(true);
                        setValue("");
                        navigate('/auth');
                    }, 2000);
                };
            },
            onError: (error) => {
                const message = getErrorMessage(error, "Verification failed. Please try again.");
                setErrorMessage(message);
                toast.error(message);
                setValue("");
            }
        });
    }, [tokenId, mutate, navigate, setVerifyModal, setIsLogin]);

    return (
        <div className="relative w-full max-w-md mx-auto bg-background rounded-2xl border border-border/60 shadow-2xl p-8 sm:p-10 overflow-hidden">
            <style>{`
                @keyframes rise-in {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes glow-breathe {
                    0%, 100% { opacity: 0.6; }
                    50% { opacity: 1; }
                }
                @keyframes pulse-ring {
                    0% { transform: scale(0.95); opacity: 0.7; }
                    50% { transform: scale(1.05); opacity: 0.3; }
                    100% { transform: scale(0.95); opacity: 0.7; }
                }
                .rise-in { animation: rise-in 700ms cubic-bezier(0.16,1,0.3,1) both; }
                .glow-breathe { animation: glow-breathe 8s ease-in-out infinite; }
                .pulse-ring { animation: pulse-ring 2s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .rise-in, .glow-breathe, .pulse-ring { animation: none !important; }
                }
            `}</style>

            {/* Decorative elements */}
            <div className="absolute -top-24 -right-24 size-48 rounded-full bg-primary/[0.03] blur-3xl" />
            <div className="absolute -bottom-24 -left-24 size-48 rounded-full bg-primary/[0.03] blur-3xl" />

            {/* Subtle texture */}
            <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
            }} />

            <div className="relative z-10 flex flex-col items-center">
                {/* Success state */}
                {isSuccess ? (
                    <div className="text-center space-y-4">
                        <div className="relative">
                            <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
                            <div className="relative size-14 rounded-full border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
                                <CheckCircle2 size={24} className="text-emerald-500" />
                            </div>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400">
                                Verified
                            </span>
                        </div>
                        <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                            Email confirmed
                        </h1>
                        <p className="text-sm text-muted-foreground font-sans leading-relaxed max-w-xs mx-auto">
                            Your email has been successfully verified. Redirecting you to login...
                        </p>
                        <div className="flex justify-center">
                            <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Icon */}
                        <div className="relative mb-6">
                            <div className="absolute -inset-4 rounded-full bg-primary/10 blur-xl animate-pulse" />
                            <div className="relative size-14 rounded-full border border-border/60 bg-card flex items-center justify-center">
                                <Mail size={20} strokeWidth={1.5} className="text-primary" />
                            </div>
                        </div>

                        {/* Header */}
                        <div className="text-center mb-6">
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <span className="size-1.5 rounded-full bg-primary" />
                                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-primary/80">
                                    Verify Email
                                </span>
                            </div>
                            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                                Check your inbox
                            </h1>
                            <p className="text-sm text-muted-foreground mt-2 font-sans leading-relaxed max-w-xs mx-auto">
                                Enter the 6-digit code sent to your email address.
                            </p>
                        </div>

                        {/* Error message */}
                        {errorMessage && (
                            <div className="w-full mb-4 flex items-start gap-3 border-l-2 border-destructive bg-destructive/[0.04] px-4 py-3 text-xs text-destructive">
                                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-destructive" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* OTP Input */}
                        <div className="w-full flex flex-col items-center space-y-6">
                            <InputOTP
                                id="digits-only"
                                maxLength={6}
                                pattern={REGEXP_ONLY_DIGITS}
                                value={value}
                                // Verify automatically as soon as the 6th digit is entered
                                onComplete={(otp) => { if (!isPending && !isSuccess) handleVerify(otp); }}
                                onChange={(e) => {
                                    setValue(e);
                                    setErrorMessage("");
                                }}
                                className="gap-3"
                            >
                                <InputOTPGroup className="gap-2">
                                    {[0, 1, 2, 3, 4, 5].map((index) => (
                                        <InputOTPSlot
                                            key={index}
                                            index={index}
                                            className={`
                                                size-14 sm:size-16
                                                text-center text-xl font-semibold
                                                border-2 border-border/60
                                                rounded-xl
                                                bg-background
                                                transition-all duration-200
                                                focus:border-primary focus:ring-2 focus:ring-primary/20
                                                data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/20
                                                ${errorMessage ? 'border-destructive' : ''}
                                            `}
                                        />
                                    ))}
                                </InputOTPGroup>
                            </InputOTP>

                            {/* OTP hint */}
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60 font-mono">
                                <span>Enter the 6-digit code</span>
                                <span className="size-1 rounded-full bg-muted-foreground/30" />
                                <span>Check your spam folder if you don't see it</span>
                            </div>

                            {/* Resend hint */}
                            <p className="text-[10px] text-muted-foreground/40 font-mono">
                                Didn't receive the code? Check your spam or try again.
                            </p>

                            {/* Verify Button */}
                            <button
                                onClick={() => handleVerify(value)}
                                disabled={isPending || value.length !== 6}
                                className="w-full group py-3.5 rounded-xl bg-foreground text-background font-sans text-sm font-semibold hover:bg-foreground/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isPending ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    <>
                                        Verify email
                                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                                    </>
                                )}
                            </button>
                        </div>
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
    )
};