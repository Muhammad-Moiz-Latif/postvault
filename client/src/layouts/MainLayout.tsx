import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { Navbar } from "../features/user/components/Navbar";
import { SideBar } from "../features/user/components/Sidebar";
import { useSidebar } from "../context/sidebarContext";

export const MainLayout = () => {
    const { isOpen, setIsOpen } = useSidebar();
    const { pathname } = useLocation();

    // On small screens the sidebar is a drawer: close it once a destination is chosen.
    useEffect(() => {
        if (!window.matchMedia("(min-width: 1024px)").matches) {
            setIsOpen(false);
        }
    }, [pathname, setIsOpen]);

    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <SideBar isOpen={isOpen} setIsOpen={setIsOpen} />
            <Navbar isOpen={isOpen} />

            {isOpen && (
                <div
                    className="enter fixed inset-0 z-[45] bg-foreground/30 lg:hidden"
                    onClick={() => setIsOpen(false)}
                    aria-hidden
                />
            )}

            <main
                className={`
                    min-h-screen pt-[72px]
                    transition-[padding] duration-300 ease-out
                    ${isOpen ? "lg:pl-64" : "lg:pl-[72px]"}
                `}
            >
                <Outlet />
            </main>
        </div>
    );
};
