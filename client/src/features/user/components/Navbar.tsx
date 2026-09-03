import {
    Search,
    BellIcon,
    ChevronDown,
    User,
} from "lucide-react";

import { useAuth } from "../../../context/authContext";
import { useUserProfile } from "../queries/useProfile";

export function Navbar({ isOpen }: { isOpen: boolean }) {
    const { auth } = useAuth();
    const { data, isLoading, error } = useUserProfile(auth.user_id);
    const profile = data?.data;

    return (
        <header
            className={`
                fixed top-0 right-0 z-40 h-[72px]
                border-b border-border/60
                bg-background/92 backdrop-blur-xl
                transition-[left] duration-300 ease-out
                ${isOpen ? "left-64" : "left-[72px]"}
            `}
        >
            <div className="flex h-full w-full items-center justify-between px-5 sm:px-7 lg:px-9">
                {/* Search */}
                <div className="relative w-full max-w-[460px]">
                    <Search
                        size={16}
                        strokeWidth={1.6}
                        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                        type="search"
                        placeholder="Search stories, topics, writers..."
                        className="
                            h-9 w-full border-0 border-b border-border/80
                            bg-transparent pl-7 pr-3
                            font-sans text-[13px] text-foreground outline-none
                            transition-colors duration-200
                            placeholder:text-muted-foreground/55
                            focus:border-primary
                        "
                    />
                </div>

                {/* Right controls */}
                <div className="ml-5 flex items-center gap-1">
                    <button
                        className="
                            group relative flex size-9 items-center justify-center
                            rounded-full text-muted-foreground
                            transition-all duration-200
                            hover:bg-accent/55 hover:text-foreground
                        "
                        aria-label="Notifications"
                    >
                        <BellIcon
                            size={17}
                            strokeWidth={1.6}
                            className="transition-transform duration-200 group-hover:-rotate-6"
                        />

                        <span className="absolute right-[7px] top-[7px] size-[5px] rounded-full bg-primary ring-2 ring-background" />
                    </button>

                    <div className="mx-2 h-6 w-px bg-border/70" />

                    {isLoading ? (
                        <div className="flex items-center gap-2.5 px-2">
                            <div className="size-8 animate-pulse rounded-full bg-muted" />
                            <div className="hidden h-3 w-20 animate-pulse rounded-sm bg-muted sm:block" />
                        </div>
                    ) : error ? (
                        <div className="flex items-center gap-2 px-2 text-muted-foreground">
                            <div className="flex size-8 items-center justify-center rounded-full border border-border bg-card">
                                <User size={14} strokeWidth={1.5} />
                            </div>

                            <span className="hidden text-[12px] sm:block">
                                Profile
                            </span>
                        </div>
                    ) : (
                        <button
                            className="
                                group flex items-center gap-2.5 rounded-lg
                                px-2 py-1.5 text-left
                                transition-colors duration-200
                                hover:bg-accent/45
                            "
                            aria-label="Account menu"
                        >
                            <img
                                src={profile?.img || ""}
                                alt={profile?.username || "Profile"}
                                className="size-8 rounded-full object-cover ring-1 ring-border/70"
                            />

                            <div className="hidden min-w-0 flex-col sm:flex">
                                <span className="max-w-[120px] truncate font-serif text-[13px] leading-tight text-foreground">
                                    {profile?.username}
                                </span>

                                <span className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                                    Account
                                </span>
                            </div>

                            <ChevronDown
                                size={14}
                                strokeWidth={1.5}
                                className="text-muted-foreground transition-transform duration-200 group-hover:translate-y-px group-hover:text-foreground"
                            />
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
