import { Outlet } from "react-router";
import { Navbar } from "../features/user/components/Navbar";
import { SideBar } from "../features/user/components/Sidebar";
import { useSidebar } from "../context/sidebarContext";

export const MainLayout = () => {
    const { isOpen, setIsOpen } = useSidebar();

    return (
        <div className="min-h-screen w-full bg-background text-foreground">
            <SideBar isOpen={isOpen} setIsOpen={setIsOpen} />
            <Navbar isOpen={isOpen} />

            <main
                className={`
                    min-h-screen pt-[72px]
                    transition-[padding] duration-300 ease-out
                    ${isOpen ? "pl-64" : "pl-[72px]"}
                `}
            >
                <Outlet />
            </main>
        </div>
    );
};
