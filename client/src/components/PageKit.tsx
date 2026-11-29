import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { Words } from "./Fx";

/* Shared page furniture for the app screens, so headers, empty states, dialogs
   and loading skeletons behave the same everywhere. */

export function PageHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <header className="hero-wash mb-6 flex flex-col gap-6 rounded-2xl border border-border px-6 py-8 shadow-[inset_0_1px_0_var(--paper-hi),0_12px_30px_-18px_rgb(36_33_29/0.25)] sm:flex-row sm:items-end sm:justify-between sm:px-9 sm:py-10">
            <div>
                <h1 className="font-serif text-[clamp(2.6rem,5.6vw,4.5rem)] font-normal leading-[0.98] tracking-[-0.035em]">
                    <Words text={title} />
                </h1>
                {description && (
                    <p className="enter mt-4 max-w-xl text-[15px] leading-6 text-foreground/70" style={{ "--i": 3 } as React.CSSProperties}>
                        {description}
                    </p>
                )}
            </div>
            {action}
        </header>
    );
}

export function EmptyState({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="hero-wash mt-8 rounded-2xl border border-dashed border-primary/30 px-6 py-20 text-center">
            <h2 className="font-serif text-4xl font-normal tracking-[-0.025em]">{title}</h2>
            {description && (
                <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 text-muted-foreground">{description}</p>
            )}
            {action && <div className="mt-6 flex justify-center">{action}</div>}
        </div>
    );
}

export function PrimaryAction({
    children,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-b from-[#B8603F] to-[#963F25] px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_20px_-10px_rgb(143_69_41/0.7)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_16px_26px_-10px_rgb(143_69_41/0.75)]"
        >
            {children}
        </button>
    );
}

export function RowSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="divide-y divide-border/70" role="status" aria-label="Loading">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="flex gap-8 py-8">
                    <div className="min-w-0 flex-1 space-y-3">
                        <div className="skeleton h-4 w-40" />
                        <div className="skeleton h-7 w-4/5" />
                        <div className="skeleton h-4 w-full" />
                        <div className="skeleton h-4 w-2/3" />
                    </div>
                    <div className="skeleton hidden h-[120px] w-[168px] shrink-0 sm:block" />
                </div>
            ))}
        </div>
    );
}

export function PageSkeleton() {
    return (
        <div className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 lg:px-10" role="status" aria-label="Loading">
            <div className="skeleton mb-4 h-14 w-2/3 max-w-md" />
            <div className="skeleton mb-10 h-5 w-80 max-w-full" />
            <RowSkeleton />
        </div>
    );
}

/* Centered dialog with a solid scrim (no blur). */
export function Dialog({
    title,
    description,
    children,
    onClose,
}: {
    title: string;
    description?: string;
    children: ReactNode;
    onClose: () => void;
}) {
    // Portaled to <body> so a transformed ancestor can never un-centre it.
    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
            <div className="enter absolute inset-0 bg-foreground/45" onClick={onClose} aria-hidden />
            <div className="pop-in relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[inset_0_1px_0_var(--paper-hi),0_30px_60px_-20px_rgb(36_33_29/0.5)] sm:p-7">
                <h2 className="font-serif text-3xl font-normal tracking-[-0.02em]">{title}</h2>
                {description && <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{description}</p>}
                <div className="mt-6">{children}</div>
            </div>
        </div>,
        document.body
    );
}

/* A real confirmation dialog instead of window.confirm(). */
export function ConfirmModal({
    title,
    description,
    confirmLabel,
    destructive,
    pending,
    onConfirm,
    onClose,
}: {
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    pending?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}) {
    return (
        <Dialog title={title} description={description} onClose={onClose}>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                    onClick={onClose}
                    className="rounded-full px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                >
                    Cancel
                </button>
                <button
                    onClick={onConfirm}
                    disabled={pending}
                    className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-150 disabled:opacity-60 ${destructive
                        ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        : "bg-foreground text-background hover:bg-foreground/88"}`}
                >
                    {pending && <Loader2 size={14} className="animate-spin" aria-hidden />}
                    {confirmLabel}
                </button>
            </div>
        </Dialog>
    );
}
