import { useMutation } from '@tanstack/react-query';

import { OTP_PURPOSE } from '../constants';

import { authService } from '@/services/auth.service';

export function useSendOtp() {
    return useMutation({
        mutationFn: (email: string) => authService.sendOtp(
            email,
            OTP_PURPOSE.REGISTER,
        ),
    });
}

export function useVerifyOtp() {
    return useMutation({
        mutationFn: ({
            email,
            otp,
        }: {
            email: string;
            otp: string;
        }) => authService.verifyOtp(
            email,
            otp,
            OTP_PURPOSE.REGISTER,
        )
    })
}
