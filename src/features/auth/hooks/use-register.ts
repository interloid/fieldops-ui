import { useMutation } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";

import type { RegisterInput } from "../schemas";


export function useRegister() {
    return useMutation({
        mutationFn: (input: RegisterInput) => authService.register(input),
    });
}
