import { useMutation } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";

import type { LoginInput } from "../schemas";

export function useLogin() {
    return useMutation({
        mutationFn: (input: LoginInput) => 
            authService.login(input),
    })
}
