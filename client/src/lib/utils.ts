import { isAxiosError } from "axios"
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// Pulls the server's { message } out of a failed request, with a safe fallback,
// so error handlers don't need `error: any`.
export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
    if (isAxiosError(error)) {
        const message = error.response?.data?.message
        if (typeof message === "string" && message) return message
    }
    return fallback
}
