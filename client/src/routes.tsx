import { createBrowserRouter, Navigate } from "react-router";
import App from "./App";
import Auth from "./features/auth/pages/Auth";
import { MainLayout } from "./layouts/MainLayout";
import { GoogleSuccess } from "./features/auth/components/ui/google-success";
import { SideBarProvider } from "./context/sidebarContext";
import { ProtectedRoute } from "./components/ProtectedRoutes";
import { RouteFallback } from "./components/RouteFallback";

// The auth screens and the app shell ship in the main bundle (they are what a
// visitor sees first). Every page behind the login is split into its own chunk
// and downloaded the first time it is visited.

export const router = createBrowserRouter(
    [
        {
            path: '/',
            element: <App />,
            HydrateFallback: RouteFallback,
            errorElement: <div>404 not Found</div>,
            children: [
                {
                    index: true,
                    element: <Navigate to='/auth' replace />
                },
                {
                    path: 'auth',
                    element: <Auth />,
                    children: [
                        {
                            path: 'success',
                            element: <GoogleSuccess />,
                            index: true
                        }
                    ]
                },
                {
                    path: '/reset-password',
                    lazy: async () => ({
                        Component: (await import("./features/auth/components/resetPassword")).ResetPassword
                    })
                },
                {
                    path: "/app",
                    element: <ProtectedRoute />,
                    children: [
                        {
                            element: (
                                <SideBarProvider>
                                    <MainLayout />
                                </SideBarProvider>
                            ),
                            children: [
                                {
                                    index: true,
                                    lazy: async () => ({ Component: (await import("./features/user/pages/Home")).Home }),
                                },
                                {
                                    path: "tag/:tag",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/TagPage")).TagPage }),
                                },
                                {
                                    path: ":postId",
                                    lazy: async () => ({ Component: (await import("./features/posts/pages/DetailPost")).DetailPost }),
                                },
                                {
                                    path: "posts/new",
                                    lazy: async () => ({ Component: (await import("./features/posts/pages/CreatePost")).CreatePost }),
                                },
                                {
                                    path: "saved",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/SavedPosts")).SavedPosts }),
                                },
                                {
                                    path: "posts",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/MyPosts")).default }),
                                },
                                {
                                    path: "posts/edit/:postId",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/EditPosts")).EditPost }),
                                },
                                {
                                    path: "profile",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/MyProfile")).default }),
                                },
                                {
                                    path: "profile/:userId",
                                    lazy: async () => ({ Component: (await import("./features/user/pages/PublicProfile")).default }),
                                }
                            ],
                        },
                    ],
                }
            ]
        }
    ])
