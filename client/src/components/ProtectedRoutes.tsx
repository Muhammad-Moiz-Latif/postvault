import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/authContext";
import { useAuthRedirect } from "../hooks/useAuthRedirect";
import { SessionTransition } from "../features/auth/components/AuthKit";

export function ProtectedRoute() {
    const { auth } = useAuth();
    const { isChecking } = useAuthRedirect();

    if (isChecking) {
        return <SessionTransition message="Opening PostVault…" />;
    }

    if (!auth.access_token) {
        return <Navigate to="/auth" replace />;
    }

    return <Outlet />;
}
