import type { ReactNode } from "react";
import { formatLongDate } from "../../../lib/format";
import { cld } from "../../../lib/image";

type Tab<T extends string> = { id: T; label: string; count: number };

/* Header + tab bar shared by the two profile pages. */
export function ProfileShell<T extends string>({
    profile,
    action,
    tabs,
    active,
    onTab,
    children,
}: {
    profile: { username: string; img: string; email: string; createdAt: string };
    action?: ReactNode;
    tabs: Tab<T>[];
    active: T;
    onTab: (id: T) => void;
    children: ReactNode;
}) {
    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto w-full max-w-[1100px] px-5 pb-28 pt-10 sm:px-8 sm:pt-14 lg:px-10">
                <header className="hero-wash mb-6 flex flex-col gap-6 rounded-2xl border border-border px-6 py-8 shadow-[inset_0_1px_0_var(--paper-hi),0_12px_30px_-18px_rgb(36_33_29/0.25)] sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-10">
                    <div className="flex items-center gap-5 sm:gap-7">
                        <img
                            {...cld(profile.img, { w: 112, h: 112 })}
                            alt=""
                            className="size-20 shrink-0 rounded-full object-cover ring-4 ring-card shadow-[0_14px_28px_-10px_rgb(36_33_29/0.5)] sm:size-28"
                        />
                        <div className="min-w-0">
                            <h1 className="truncate font-serif text-[clamp(2.4rem,5.4vw,4.25rem)] font-normal leading-[1] tracking-[-0.035em]">
                                {profile.username}
                            </h1>
                            <p className="mt-2 text-[15px] text-muted-foreground">
                                Joined {formatLongDate(profile.createdAt)}
                                <span aria-hidden> · </span>
                                <span className="break-all">{profile.email}</span>
                            </p>
                        </div>
                    </div>
                    {action}
                </header>

                <nav aria-label="Profile sections" role="tablist" className="flex gap-7 overflow-x-auto border-b border-border scrollbar-none">
                    {tabs.map((tab) => {
                        const isActive = tab.id === active;

                        return (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => onTab(tab.id)}
                                className={`-mb-px flex shrink-0 items-center gap-2 border-b-[3px] py-4 text-[15px] font-semibold transition-colors duration-150 ${isActive
                                    ? "border-primary text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                {tab.label}
                                <span className="tnum text-[13px] font-medium text-muted-foreground">{tab.count}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="pt-8">{children}</div>
            </div>
        </main>
    );
}
