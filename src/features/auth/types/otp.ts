import type { OtpPurpose } from '../constants';

export interface SendOtpRequest {
    email: string;
    purpose: OtpPurpose;
}

export interface VerifyOtpRequest {
    email: string;
    otp: string;
    purpose: OtpPurpose;
}
