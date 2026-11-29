import { useCallback, useState } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../components/ui/input-otp";
import { useEmailVerify } from "../queries/useEmailVerify";
import { getErrorMessage } from "../../../lib/utils";
import { AuthButton, AuthNotice } from "./AuthKit";

export const VerifyEmail = ({
    tokenId,
    setVerifyModal,
    setIsLogin,
}: {
    tokenId: string | null;
    setVerifyModal: React.Dispatch<React.SetStateAction<boolean>>;
    setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
    const [value, setValue] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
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
                if (!response.success) return;

                setIsSuccess(true);
                toast.success(response.message);

                // Hand over to the login form once the confirmation has been seen.
                setTimeout(() => {
                    setVerifyModal(false);
                    setIsLogin(true);
                }, 1400);
            },
            onError: (error) => {
                const message = getErrorMessage(error, "Verification failed. Please try again.");
                setErrorMessage(message);
                setValue("");
            }
        });
    }, [tokenId, mutate, setVerifyModal, setIsLogin]);

    if (isSuccess) {
        return (
            <div className="py-4 text-center" role="status">
                <CheckCircle2 size={40} strokeWidth={1.5} className="mx-auto text-primary" aria-hidden />
                <h2 className="mt-5 font-serif text-3xl font-medium tracking-tight">Email confirmed</h2>
                <p className="mx-auto mt-2 max-w-xs text-[15px] leading-6 text-muted-foreground">
                    You can log in now.
                </p>
            </div>
        );
    }

    return (
        <div className="text-center">
            <h2 className="font-serif text-3xl font-medium tracking-tight">Check your inbox</h2>
            <p className="mx-auto mt-2 max-w-xs text-[15px] leading-6 text-muted-foreground">
                Enter the 6-digit code we sent to your email. It expires in 10 minutes.
            </p>

            {errorMessage && (
                <div className="mt-6 text-left">
                    <AuthNotice>{errorMessage}</AuthNotice>
                </div>
            )}

            <div className="mt-8 flex flex-col items-center gap-6">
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
                >
                    <InputOTPGroup className="gap-2">
                        {[0, 1, 2, 3, 4, 5].map((index) => (
                            <InputOTPSlot
                                key={index}
                                index={index}
                                className={`size-12 rounded-lg border border-border bg-background text-center text-xl font-semibold transition-colors duration-150 data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/20 sm:size-14 ${errorMessage ? "border-destructive" : ""}`}
                            />
                        ))}
                    </InputOTPGroup>
                </InputOTP>

                <p className="text-[13px] text-muted-foreground">Can't find it? Check your spam folder.</p>

                <AuthButton onClick={() => handleVerify(value)} disabled={value.length !== 6} loading={isPending}>
                    {isPending ? "Verifying…" : "Verify email"}
                </AuthButton>
            </div>
        </div>
    );
};
