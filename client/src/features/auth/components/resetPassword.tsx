import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useReset } from "../queries/useReset";
import { getErrorMessage } from "../../../lib/utils";
import { AuthButton, AuthField, AuthNotice, BrandMark, PasswordField } from "./AuthKit";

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
    const token = searchParams.get("token");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const { reset, handleSubmit, register, formState: { errors } } = useForm<resetPasswordType>({
        resolver: zodResolver(resetPasswordSchema)
    });

    const { mutate, isPending } = useReset();
    const navigate = useNavigate();

    const onSubmit: SubmitHandler<resetPasswordType> = (data) => {
        setErrorMessage("");

        mutate({ password: data.password, resetToken: token }, {
            onSuccess: (response) => {
                if (!response.success) return;

                setIsSuccess(true);
                toast.success(response.message);
                reset();
                setTimeout(() => navigate("/auth", { replace: true }), 1400);
            },
            onError: (error) => {
                setErrorMessage(getErrorMessage(error));
                console.error(error);
            }
        });
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
            <div className="enter w-full max-w-md">
                <BrandMark className="mb-10 justify-center" />

                <div className="rounded-2xl border border-border bg-card p-8 sm:p-10">
                    {isSuccess ? (
                        <div className="text-center" role="status">
                            <CheckCircle2 size={40} strokeWidth={1.5} className="mx-auto text-primary" aria-hidden />
                            <h1 className="mt-5 font-serif text-3xl font-medium tracking-tight">Password updated</h1>
                            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">Taking you to the login page…</p>
                        </div>
                    ) : !token ? (
                        <div className="text-center">
                            <h1 className="font-serif text-3xl font-medium tracking-tight">This link isn't valid</h1>
                            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                                Reset links work once and expire after an hour. Request a new one from the login page.
                            </p>
                        </div>
                    ) : (
                        <>
                            <h1 className="font-serif text-3xl font-medium tracking-tight">Set a new password</h1>
                            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">Use at least 8 characters.</p>

                            <form className="mt-7 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
                                {errorMessage && <AuthNotice>{errorMessage}</AuthNotice>}

                                <PasswordField
                                    label="New password"
                                    autoComplete="new-password"
                                    error={errors.password?.message}
                                    {...register("password")}
                                />

                                <AuthField
                                    label="Confirm password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="••••••••"
                                    error={errors.confirm_password?.message}
                                    {...register("confirm_password")}
                                />

                                <AuthButton type="submit" loading={isPending}>
                                    {isPending ? "Resetting…" : "Reset password"}
                                </AuthButton>
                            </form>
                        </>
                    )}
                </div>

                <button
                    onClick={() => navigate("/auth")}
                    className="mx-auto mt-6 flex items-center gap-2 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                    <ArrowLeft size={14} aria-hidden />
                    Back to log in
                </button>
            </div>
        </main>
    );
};

export default ResetPassword;
