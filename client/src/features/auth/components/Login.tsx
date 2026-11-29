import { z } from "zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import google from "../../../assets/google.png";
import useLogin from "../queries/useLogin";
import { useAuth } from "../../../context/authContext";
import { getErrorMessage } from "../../../lib/utils";
import EnterEmail from "./ui/input-email";
import { AuthButton, AuthDialog, AuthField, AuthNotice, PasswordField, SessionTransition } from "./AuthKit";

const loginSchema = z.object({
    email: z
        .email("Please enter a valid email")
        .min(1, "Email is required")
        .trim(),

    password: z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
});

export type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const [isReset, setReset] = useState(false);
    const [signedIn, setSignedIn] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const { mutate, isPending } = useLogin();
    const { auth, setAuth } = useAuth();
    const navigate = useNavigate();

    // Leave only once the session is actually in context. Navigating in the same
    // tick as setAuth can reach /app before it has the token and bounce back here.
    useEffect(() => {
        if (signedIn && auth.access_token) {
            navigate("/app", { replace: true });
        }
    }, [signedIn, auth.access_token, navigate]);

    const onSubmit: SubmitHandler<LoginForm> = (data) => {
        setErrorMessage("");

        mutate(data, {
            onSuccess: (response) => {
                if (!response.success) return;

                // Cover the form with an opaque screen right away: no timer and no
                // half-visible login page while the app route loads.
                setSignedIn(true);
                setAuth({
                    access_token: response.access_token!,
                    user_id: response.data?._id ?? "",
                });
                toast.success("Welcome back");
            },

            onError: (error) => {
                setErrorMessage(getErrorMessage(error));
                console.error("Login error in component:", error);
            },
        });
    };

    return (
        <>
            {signedIn && <SessionTransition message="Signing you in…" />}

            {isReset && (
                <AuthDialog label="Reset password" onClose={() => setReset(false)}>
                    <EnterEmail setReset={setReset} />
                </AuthDialog>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                {errorMessage && <AuthNotice>{errorMessage}</AuthNotice>}

                <AuthField
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    error={errors.email?.message}
                    {...register("email")}
                />

                <PasswordField
                    label="Password"
                    autoComplete="current-password"
                    error={errors.password?.message}
                    {...register("password")}
                />

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => setReset(true)}
                        className="text-[13px] text-muted-foreground transition-colors duration-150 hover:text-primary"
                    >
                        Forgot password?
                    </button>
                </div>

                <AuthButton type="submit" loading={isPending}>
                    {isPending ? "Opening your journal…" : "Enter your journal"}
                </AuthButton>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-[13px] text-muted-foreground">or</span>
                    <div className="h-px flex-1 bg-border" />
                </div>

                <button
                    type="button"
                    onClick={() => {
                        window.location.href = `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`;
                    }}
                    className="flex w-full items-center justify-center gap-3 rounded-lg border border-border px-5 py-3 text-[14px] font-medium transition-colors duration-150 hover:border-foreground/25 hover:bg-secondary/40"
                >
                    <img src={google} className="size-4" alt="" />
                    Continue with Google
                </button>
            </form>
        </>
    );
}
