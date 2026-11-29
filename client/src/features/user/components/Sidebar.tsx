import { useNavigate, NavLink, useLocation } from "react-router";
import { useAuth } from "../../../context/authContext";
import { useLogout } from "../../auth/queries/useLogout";
import { toast } from "sonner";
import logo from "../../../assets/logo.webp";

import {
    PanelLeftClose,
    PanelRightOpen,
    LogOut,
    SquarePlus,
    Home,
    FileText,
    User2,
    ChevronDown,
    FileCheck,
    FilePenLine,
    Bookmark,
} from "lucide-react";

import type React from "react";
import { useUserProfile } from "../queries/useProfile";
import { useState } from "react";

const NAV_ITEMS = [
    { icon: Home, label: "Home", to: "/app" },
    { icon: Bookmark, label: "Saved", to: "/app/saved" },
    { icon: User2, label: "Profile", to: "/app/profile" },
];

const POSTS_SUBITEMS = [
    {
        icon: FileCheck,
        label: "Published",
        to: "/app/posts?filter=published",
        filterParam: "published",
    },
    {
        icon: FilePenLine,
        label: "Drafts",
        to: "/app/posts?filter=drafts",
        filterParam: "drafts",
    },
];

export function SideBar({
    isOpen,
    setIsOpen,
}: {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
    const { mutate, isPending } = useLogout();
    const { auth, setAuth } = useAuth();

    const { data, isLoading, error } = useUserProfile(auth.user_id);
    const user = data?.data;

    const navigate = useNavigate();
    const location = useLocation();

    const isPostsActive = location.pathname.startsWith("/app/posts");
    const shouldAutoOpen = isPostsActive && isOpen;

    const [isPostsOpen, setIsPostsOpen] = useState(shouldAutoOpen);
    const [wasAutoOpen, setWasAutoOpen] = useState(shouldAutoOpen);

    // Expand the "Posts" group when the user navigates into it (or opens the
    // sidebar while on it). Adjusting state while rendering - instead of in an
    // effect - avoids an extra render pass; collapsing it by hand still works.
    if (shouldAutoOpen !== wasAutoOpen) {
        setWasAutoOpen(shouldAutoOpen);
        if (shouldAutoOpen) setIsPostsOpen(true);
    }

    function handleLogout() {
        // Leave first, then clear the session, whether or not the server call
        // succeeds: no timers, and the app is never half-visible behind the login page.
        const finish = () => {
            navigate("/auth", { replace: true });
            setAuth({ access_token: "", user_id: "" });
            toast.success("Signed out");
        };

        mutate(undefined, { onSuccess: finish, onError: finish });
    }

    const tooltip =
        "absolute left-full ml-3 z-50 whitespace-nowrap rounded-md border border-border/70 bg-foreground px-3 py-1.5 text-xs text-background shadow-lg opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100";

    return (
        <aside
            className={`
                fixed inset-y-0 left-0 z-50
                flex h-screen shrink-0 flex-col
                overflow-hidden
                border-r border-border/60
                bg-sidebar
                transition-[width,transform] duration-300 ease-out
                ${isOpen ? "w-64 max-lg:shadow-2xl" : "w-[72px] max-lg:-translate-x-full"}
            `}
        >
            {/* Identity */}
            <div
                className={`
                    shrink-0 border-b border-border/60
                    ${isOpen ? "px-5 py-5" : "flex h-[72px] items-center justify-center"}
                `}
            >
                {isOpen ? (
                    <div className="flex h-8 items-center gap-3">
                        <NavLink
                            to="/app"
                            className="group flex min-w-0 flex-1 items-center gap-3"
                        >
                            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card shadow-xs">
                                <img
                                    src={logo}
                                    alt="PostVault"
                                    className="size-7 object-contain transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>

                            {isLoading ? (
                                <div className="flex min-w-0 flex-col gap-1.5">
                                    <div className="skeleton h-3 w-20" />
                                    <div className="skeleton h-2.5 w-28" />
                                </div>
                            ) : error ? (
                                <div className="min-w-0">
                                    <p className="font-serif text-[15px] leading-tight text-foreground">
                                        User
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                        Profile unavailable
                                    </p>
                                </div>
                            ) : (
                                <div className="min-w-0">
                                    <p className="truncate font-serif text-[15px] leading-tight text-foreground">
                                        {user?.username}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs tracking-wide text-muted-foreground">
                                        {user?.email}
                                    </p>
                                </div>
                            )}
                        </NavLink>

                        <button
                            onClick={() => setIsOpen((prev) => !prev)}
                            className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
                            aria-label="Collapse sidebar"
                        >
                            <PanelLeftClose size={17} strokeWidth={1.7} />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setIsOpen((prev) => !prev)}
                        className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
                        aria-label="Expand sidebar"
                    >
                        <PanelRightOpen size={18} strokeWidth={1.7} />
                    </button>
                )}
            </div>

            {/* Create */}
            <div className={`${isOpen ? "px-4 pt-5 pb-5" : "px-3 pt-5 pb-4"}`}>
                <NavLink
                    to="/app/posts/new"
                    className={`
                        group relative flex h-11 items-center rounded-lg
                        bg-gradient-to-b from-[#B8603F] to-[#963F25] text-primary-foreground
                        shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_20px_-10px_rgb(143_69_41/0.7)]
                        transition-[transform,box-shadow] duration-300
                        hover:-translate-y-0.5
                        ${isOpen ? "justify-between px-3.5" : "justify-center"}
                    `}
                >
                    {isOpen ? (
                        <>
                            <span className="text-[14px] font-medium">
                                Write something
                            </span>
                            <SquarePlus size={17} strokeWidth={1.8} />
                        </>
                    ) : (
                        <>
                            <SquarePlus size={18} strokeWidth={1.8} />
                            <span className={tooltip}>Write something</span>
                        </>
                    )}
                </NavLink>
            </div>

            {/* Navigation */}
            <nav
                className={`
                    flex-1 overflow-y-auto overflow-x-hidden
                    scrollbar-thin
                    ${isOpen ? "px-3.5" : "px-3"}
                `}
            >
                {isOpen && (
                    <div className="mb-2 px-2.5 text-[13px] font-medium text-muted-foreground">
                        Library
                    </div>
                )}

                <div className="space-y-0.5">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === "/app"}
                                className={({ isActive }) => `
                                    group relative flex h-10 items-center rounded-md
                                    text-[13px] font-medium
                                    transition-colors duration-150
                                    ${isOpen ? "gap-3 px-2.5" : "justify-center"}
                                    ${isActive
                                        ? "bg-card text-foreground shadow-[inset_0_1px_0_var(--paper-hi),0_3px_10px_-4px_rgb(36_33_29/0.25)]"
                                        : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                                    }
                                `}
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon
                                            size={17}
                                            strokeWidth={isActive ? 2 : 1.7}
                                            className="shrink-0"
                                        />

                                        {isOpen && (
                                            <span className="flex-1">{item.label}</span>
                                        )}

                                        {!isOpen && (
                                            <span className={tooltip}>{item.label}</span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </div>

                {/* Writing */}
                <div className="mt-7">
                    {isOpen && (
                        <div className="mb-2 px-2.5 text-[13px] font-medium text-muted-foreground">
                            Writing
                        </div>
                    )}

                    <div>
                        <NavLink
                            to="/app/posts"
                            end
                            className={({ isActive }) => `
                                group relative flex h-10 items-center rounded-md
                                text-[13px] font-medium
                                transition-all duration-150
                                ${isOpen ? "gap-3 px-2.5" : "justify-center"}
                                ${isActive || isPostsActive
                                    ? "bg-accent/55 text-foreground"
                                    : "text-muted-foreground hover:bg-accent/35 hover:text-foreground"
                                }
                            `}
                        >
                            {({ isActive }) => (
                                <>
                                    <FileText
                                        size={17}
                                        strokeWidth={isActive || isPostsActive ? 2 : 1.7}
                                    />

                                    {isOpen ? (
                                        <>
                                            <span className="flex-1 text-left">Posts</span>

                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setIsPostsOpen((prev) => !prev);
                                                }}
                                                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                                aria-label={
                                                    isPostsOpen
                                                        ? "Collapse posts menu"
                                                        : "Expand posts menu"
                                                }
                                            >
                                                <ChevronDown
                                                    size={14}
                                                    strokeWidth={1.7}
                                                    className={`transition-transform duration-200 ${isPostsOpen ? "rotate-180" : ""
                                                        }`}
                                                />
                                            </button>
                                        </>
                                    ) : (
                                        <span className={tooltip}>Posts</span>
                                    )}
                                </>
                            )}
                        </NavLink>

                        {isOpen && isPostsOpen && (
                            <div className="ml-[28px] mt-1 space-y-0.5 border-l border-border/70 pl-3">
                                {POSTS_SUBITEMS.map((subitem) => {
                                    const SubIcon = subitem.icon;
                                    const searchParams = new URLSearchParams(location.search);
                                    const currentFilter = searchParams.get("filter");

                                    const isActive =
                                        location.pathname === "/app/posts" &&
                                        currentFilter === subitem.filterParam;

                                    return (
                                        <NavLink
                                            key={subitem.to}
                                            to={subitem.to}
                                            className={`
                                                flex h-8.5 items-center gap-2.5 rounded-md px-2
                                                text-[12px] transition-colors duration-150
                                                ${isActive
                                                    ? "bg-accent/45 text-foreground"
                                                    : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                                                }
                                            `}
                                        >
                                            <SubIcon
                                                size={14}
                                                strokeWidth={isActive ? 2 : 1.7}
                                            />
                                            <span>{subitem.label}</span>
                                        </NavLink>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Footer */}
            <div className="shrink-0 border-t border-border/60 px-3 py-4">
                <button
                    onClick={handleLogout}
                    disabled={isPending}
                    className={`
                        group relative flex h-9 w-full items-center rounded-md
                        text-[12px] text-muted-foreground
                        transition-all duration-150
                        hover:bg-destructive/8 hover:text-destructive
                        disabled:cursor-not-allowed disabled:opacity-50
                        ${isOpen ? "gap-3 px-2.5" : "justify-center"}
                    `}
                >
                    <LogOut size={16} strokeWidth={1.7} />

                    {isOpen && (
                        <span>{isPending ? "Logging out..." : "Log out"}</span>
                    )}

                    {!isOpen && !isPending && (
                        <span className={tooltip}>Log out</span>
                    )}
                </button>
            </div>
        </aside>
    );
}
