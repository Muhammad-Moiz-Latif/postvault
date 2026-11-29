import { createPortal } from "react-dom";
import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import logo from "../../../assets/logo.webp";

/* Shared building blocks for every auth screen, so the forms stay small and
   look identical: field, password field, primary button, error notice, dialog. */

export function BrandMark({ className = "" }: { className?: string }) {
    return (
        <div className={`flex items-center gap-2.5 ${className}`}>
            <img src={logo} alt="" className="size-8 object-contain" />
            <span className="font-serif text-xl font-medium tracking-[-0.01em]">PostVault</span>
        </div>
    );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    error?: string;
    trailing?: ReactNode;
};

/* Underline field: the underline fills with the accent on focus. */
export const AuthField = forwardRef<HTMLInputElement, FieldProps>(function AuthField(
    { label, error, trailing, id, className = "", ...props },
    ref
) {
    const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, "-")}`;

    return (
        <div>
            <label htmlFor={fieldId} className="mb-1 block text-[13px] font-medium text-muted-foreground">
                {label}
            </label>

            <div className="relative">
                <input
                    ref={ref}
                    id={fieldId}
                    aria-invalid={!!error}
                    className={`peer w-full border-b bg-transparent py-3 pr-9 text-[15px] text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground ${error ? "border-destructive" : "border-border"} ${className}`}
                    {...props}
                />

                {!error && (
                    <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out peer-focus:scale-x-100" />
                )}

                {trailing && <div className="absolute right-0 top-1/2 -translate-y-1/2">{trailing}</div>}
            </div>

            {error && <p className="mt-1.5 text-[13px] text-destructive">{error}</p>}
        </div>
    );
});

export const PasswordField = forwardRef<HTMLInputElement, Omit<FieldProps, "type" | "trailing">>(
    function PasswordField(props, ref) {
        const [visible, setVisible] = useState(false);

        return (
            <AuthField
                ref={ref}
                type={visible ? "text" : "password"}
                placeholder="••••••••"
                trailing={
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? "Hide password" : "Show password"}
                        aria-pressed={visible}
                        className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                        {visible ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
                    </button>
                }
                {...props}
            />
        );
    }
);

export function AuthButton({
    loading,
    children,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
    return (
        <button
            {...props}
            disabled={props.disabled || loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-3.5 text-[15px] font-semibold text-background transition-colors duration-150 hover:bg-foreground/88 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}
            {children}
        </button>
    );
}

export function AuthNotice({ children }: { children: ReactNode }) {
    return (
        <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-[13px] leading-5 text-destructive"
        >
            {children}
        </div>
    );
}

/* Modal for short auth tasks (verify email, reset link). Solid scrim, not blur. */
export function AuthDialog({
    children,
    onClose,
    label,
}: {
    children: ReactNode;
    onClose?: () => void;
    label: string;
}) {
    // Portaled to <body>: an ancestor with a transform (like .enter) would otherwise
    // become the containing block for `fixed` and pull the dialog off-centre.
    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={label}>
            <div className="enter absolute inset-0 bg-foreground/45" onClick={onClose} aria-hidden />
            <div className="pop-in relative w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-[inset_0_1px_0_var(--paper-hi),0_30px_60px_-20px_rgb(36_33_29/0.5)] sm:p-10">
                {children}
            </div>
        </div>,
        document.body
    );
}

/* Opaque full-screen state shown while a sign-in completes, so the form never
   lingers underneath. */
export function SessionTransition({ message }: { message: string }) {
    return createPortal(
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-5 bg-background" role="status">
            <img src={logo} alt="" className="size-12 object-contain" />
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Loader2 size={16} className="animate-spin text-primary" aria-hidden />
                {message}
            </div>
        </div>,
        document.body
    );
}
