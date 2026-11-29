import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { queryClient } from "../lib/queryClient";

interface AuthState {
    access_token: string,
    user_id: string
};

interface AuthContextType {
    auth: AuthState;
    setAuth: Dispatch<SetStateAction<AuthState>>;
}

const TOKEN_KEY = 'access_token';
const USER_KEY = 'user_id';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {

    const [auth, setAuthState] = useState<AuthState>(() => ({
        // Initialise from localStorage on mount
        access_token: localStorage.getItem(TOKEN_KEY) || "",
        user_id: localStorage.getItem(USER_KEY) || ""
    }));

    // Persist to localStorage. A layout effect runs before ANY passive effect,
    // so the axios interceptor can already read the new token when the first
    // queries of the next screen fire (a plain useEffect would run after the
    // children's effects, causing a pointless 401 + refresh round trip).
    useLayoutEffect(() => {
        if (auth.access_token) {
            localStorage.setItem(TOKEN_KEY, auth.access_token);
            localStorage.setItem(USER_KEY, auth.user_id);
        } else {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
        }
    }, [auth]);

    // The query cache holds per-user data (my posts, saved posts, ...) under
    // keys that don't include the user id. When the signed-in user changes or
    // signs out, throw it all away so the next user never sees stale data.
    const previousUser = useRef(auth.user_id);
    useLayoutEffect(() => {
        if (previousUser.current && previousUser.current !== auth.user_id) {
            queryClient.clear();
        }
        previousUser.current = auth.user_id;
    }, [auth.user_id]);

    const setAuth = useCallback<Dispatch<SetStateAction<AuthState>>>((value) => setAuthState(value), []);

    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    )
};

// CUSTOM HOOK
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};
