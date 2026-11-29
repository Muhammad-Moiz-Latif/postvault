import { useEffect } from "react";
import { useAuth } from "../context/authContext";
import { privateApi } from "../app/axios";

const REFRESH_URL = '/api/auth/refresh';

// Shared by every failing request, so N parallel 401s trigger ONE refresh and
// all of them are retried with the same new token (instead of polling).
let refreshPromise: Promise<{ token: string, userId: string }> | null = null;

async function refreshAccessToken() {
    const res = await privateApi.get(REFRESH_URL);

    if (!res.data.access_token || !res.data.success) {
        throw new Error('No valid token received');
    }

    return {
        token: res.data.access_token as string,
        userId: (res.data.data?.userId || '') as string
    };
}

export const useAxiosInterceptors = () => {
    const { setAuth } = useAuth();

    useEffect(() => {
        const requestInterceptor = privateApi.interceptors.request.use(
            function (config) {
                const token = localStorage.getItem('access_token');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                };
                return config;
            },
            function (error) {
                return Promise.reject(error);
            }
        );

        const responseInterceptor = privateApi.interceptors.response.use(
            function (response) {
                return response
            },
            async function (error) {
                const originalRequest = error.config;
                const status = error.response?.status;

                // Only expired / invalid tokens (401 / 403) are worth a refresh, and never
                // for the refresh call itself (that would loop forever).
                const isAuthError = status === 401 || status === 403;
                const isRefreshCall = originalRequest?.url?.includes(REFRESH_URL);

                if (!isAuthError || !originalRequest || originalRequest._retry || isRefreshCall) {
                    return Promise.reject(error);
                }

                originalRequest._retry = true;

                try {
                    refreshPromise ??= refreshAccessToken().finally(() => {
                        refreshPromise = null;
                    });

                    const { token, userId } = await refreshPromise;

                    // Written synchronously so requests retried right now already see it.
                    localStorage.setItem('access_token', token);
                    localStorage.setItem('user_id', userId);

                    setAuth({ access_token: token, user_id: userId });

                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return privateApi(originalRequest);

                } catch (refreshError) {
                    // Refresh failed: clear everything and force re-login
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('user_id');
                    setAuth({ access_token: '', user_id: '' });
                    return Promise.reject(refreshError);
                }
            }
        );

        return () => {
            privateApi.interceptors.request.eject(requestInterceptor);
            privateApi.interceptors.response.eject(responseInterceptor);
        };

    }, [setAuth]);

};
