import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod";
import { Camera } from "lucide-react";
import google from "../../../assets/google.png";
import { useSignup } from "../queries/useSignup";
import { getErrorMessage } from "../../../lib/utils";
import { VerifyEmail } from "./verifyEmail";
import { AuthButton, AuthDialog, AuthField, AuthNotice, PasswordField } from "./AuthKit";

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

export const SignUp = ({ setLogin }: { setLogin: React.Dispatch<React.SetStateAction<boolean>> }) => {
    const [verificationTokenId, setVerificationTokenId] = useState<string | null>(null);
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");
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

        const objectURL = URL.createObjectURL(profilePicture[0]);
        setPreviewUrl(objectURL);

        return () => URL.revokeObjectURL(objectURL);
    }, [profilePicture]);

    const onSubmit: SubmitHandler<signupType> = (data) => {
        setErrorMessage("");

        mutate(data, {
            onSuccess: (response) => {
                if (response.success) {
                    setVerificationTokenId(response.data!);
                    setShowVerifyModal(true);
                    reset();
                    setPreviewUrl("");
                }
            },
            onError: (error) => {
                setErrorMessage(getErrorMessage(error));
                console.error("Signup error in component:", error);
            }
        });
    };

    return (
        <>
            {showVerifyModal && (
                <AuthDialog label="Verify your email">
                    <VerifyEmail tokenId={verificationTokenId} setVerifyModal={setShowVerifyModal} setIsLogin={setLogin} />
                </AuthDialog>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                {errorMessage && <AuthNotice>{errorMessage}</AuthNotice>}

                <div className="flex items-center gap-4">
                    <label className="group relative shrink-0 cursor-pointer">
                        <div className="flex size-16 items-center justify-center overflow-hidden rounded-full border border-dashed border-border bg-card transition-colors duration-150 group-hover:border-primary/60">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Profile preview" className="size-full object-cover" />
                            ) : (
                                <Camera size={20} strokeWidth={1.5} className="text-muted-foreground" aria-hidden />
                            )}
                        </div>
                        <input type="file" accept="image/*" {...register("image")} className="sr-only" />
                    </label>

                    <div>
                        <p className="text-[14px] font-medium text-foreground">Add a photo</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">So others can recognise you</p>
                        {errors.image && <p className="mt-1 text-[13px] text-destructive">{errors.image.message}</p>}
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    <AuthField
                        label="Username"
                        autoComplete="username"
                        placeholder="johndoe"
                        error={errors.username?.message}
                        {...register("username")}
                    />
                    <AuthField
                        label="Email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        error={errors.email?.message}
                        {...register("email")}
                    />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    <PasswordField
                        label="Password"
                        autoComplete="new-password"
                        error={errors.password?.message}
                        {...register("password")}
                    />
                    <PasswordField
                        label="Confirm"
                        autoComplete="new-password"
                        error={errors.confirmPassword?.message}
                        {...register("confirmPassword")}
                    />
                </div>

                <AuthButton type="submit" loading={isPending}>
                    {isPending ? "Creating your account…" : "Create your account"}
                </AuthButton>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-[13px] text-muted-foreground">or</span>
                    <div className="h-px flex-1 bg-border" />
                </div>

                <button
                    type="button"
                    onClick={() => { window.location.href = `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`; }}
                    className="flex w-full items-center justify-center gap-3 rounded-lg border border-border px-5 py-3 text-[14px] font-medium transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/40"
                >
                    <img src={google} className="size-4" alt="" />
                    Continue with Google
                </button>
            </form>
        </>
    );
};
