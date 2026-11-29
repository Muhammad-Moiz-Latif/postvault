import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAuth } from "../../../../context/authContext";
import { SessionTransition } from "../AuthKit";

/* Landing page for the Google redirect. It is its own opaque full-screen route
   (not drawn over the login page), and hands straight off to the app. */
export const GoogleSuccess = () => {
    const [searchParams] = useSearchParams();
    const { auth, setAuth } = useAuth();
    const navigate = useNavigate();

    const accessToken = searchParams.get("token");
    const userId = searchParams.get("userId");

    useEffect(() => {
        if (!accessToken || !userId) {
            toast.error("Could not sign you in with Google");
            navigate("/auth", { replace: true });
            return;
        }

        setAuth({ access_token: accessToken, user_id: userId });
    }, [accessToken, userId, setAuth, navigate]);

    // Hand off to the app only once the session is in context (see Login.tsx).
    // replace: the token-bearing URL must not stay in the history.
    useEffect(() => {
        if (accessToken && auth.access_token === accessToken) {
            toast.success("Welcome back");
            navigate("/app", { replace: true });
        }
    }, [accessToken, auth.access_token, navigate]);

    return <SessionTransition message="Signing you in…" />;
};
