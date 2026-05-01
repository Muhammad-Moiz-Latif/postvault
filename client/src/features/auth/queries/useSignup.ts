import { useMutation } from "@tanstack/react-query"
import { signup } from "../apis/signup"

export const useSignup = () => {
    return useMutation({
        mutationFn: signup,
        onError: (error: any) => {
            console.error(error);
        }
    });
};