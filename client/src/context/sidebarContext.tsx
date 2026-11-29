import { createContext, useContext, useState, type Dispatch, type SetStateAction } from "react";


interface SideBarContextType {
    isOpen: boolean,
    setIsOpen: Dispatch<SetStateAction<boolean>>
};

const SidebarContext = createContext<SideBarContextType | undefined>(undefined);

export const SideBarProvider = ({ children }: { children: React.ReactNode }) => {
    // Open as a docked sidebar on desktop; closed (off-canvas) on phones and tablets.
    const [isOpen, setIsOpen] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
    return (
        <SidebarContext.Provider value={{ isOpen, setIsOpen }}>
            {children}
        </SidebarContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSidebar = () => {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within SidebarProvider");
    }
    return context;
};


