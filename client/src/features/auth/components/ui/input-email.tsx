import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import z from "zod"
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useForgot } from "../../queries/useForgot";
import { AuthButton, AuthField } from "../AuthKit";

const resetEmailSchema = z.object({
    email: z.email("Please enter a valid email").min(1, "Email is required").trim()
});

export type resetEmailType = z.infer<typeof resetEmailSchema>;

export default function EnterEmail({ setReset }: { setReset: React.Dispatch<React.SetStateAction<boolean>> }) {
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: zodResolver(resetEmailSchema)
    });
    const { mutate, isPending } = useForgot();

    const onSubmit: SubmitHandler<resetEmailType> = (data) => {
        setMessage(null);
        mutate(data.email, {
            onSuccess: (response) => {
                if (response.success) {
                    setMessage({ ok: true, text: "We've sent a reset link to your email. It's valid for one hour." });
                    reset();
                }
            },
            onError: (error) => {
                setMessage({ ok: false, text: "Couldn't send the reset link. Check the address and try again." });
                console.error(error);
            }
        });
    };

    return (
        <div>
            <h2 className="font-serif text-3xl font-medium tracking-tight">Forgot your password?</h2>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                Enter your email and we'll send you a link to reset it.
            </p>

            {message && (
                <p
                    role={message.ok ? "status" : "alert"}
                    className={`mt-5 rounded-lg border px-4 py-3 text-[13px] leading-5 ${message.ok
                        ? "border-primary/30 bg-primary/[0.06] text-foreground"
                        : "border-destructive/30 bg-destructive/[0.06] text-destructive"}`}
                >
                    {message.text}
                </p>
            )}

            <form className="mt-6 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
                <AuthField
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    error={errors.email?.message}
                    {...register("email")}
                />

                <AuthButton type="submit" loading={isPending}>
                    {isPending ? "Sending…" : "Send reset link"}
                </AuthButton>
            </form>

            <button
                onClick={() => setReset(false)}
                className="mt-6 inline-flex items-center gap-2 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
                <ArrowLeft size={14} aria-hidden />
                Back to log in
            </button>
        </div>
    )
}
