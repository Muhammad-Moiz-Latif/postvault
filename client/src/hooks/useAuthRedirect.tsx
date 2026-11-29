import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/authContext";
import { RefreshAccessToken } from "../features/user/apis/refreshToken";
import { useNavigate } from "react-router";

export function useAuthRedirect() {
    const { auth, setAuth } = useAuth();
    const [isChecking, setIsChecking] = useState(!auth.access_token);
    const navigate = useNavigate();
    // The refresh-cookie check is only for a fresh page load. Without this guard,
    // signing out (token cleared) would fire a pointless refresh request mid-redirect.
    const checkedOnce = useRef(false);

    useEffect(() => {
        // If we already have a token (from localStorage), no need to check
        if (auth.access_token) {
            setIsChecking(false);
            return;
        }

        if (checkedOnce.current) return;
        checkedOnce.current = true;

        // No token in context/localStorage, try to get one from refresh cookie
        async function tryRefresh() {
            try {
                const response = await RefreshAccessToken();
                if (response.access_token) {
                    setAuth({
                        access_token: response.access_token,
                        user_id: response.data?.userId ?? ""
                    });
                } else {
                    // No token, redirect to auth
                    navigate('/auth', { replace: true });
                }
            } catch (error) {
                // Refresh failed, user needs to login
                console.error("Token refresh failed:", error);
                navigate('/auth', { replace: true });
            } finally {
                setIsChecking(false);
            }
        }

        tryRefresh();
    }, [auth.access_token, navigate, setAuth]);

    return { isChecking };
}