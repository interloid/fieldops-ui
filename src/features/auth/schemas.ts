import { z } from 'zod';

import { SERVICE_CATEGORIES } from '@/features/operators/data/operators';

export const loginSchema = z.object({
    email: z.string().email('Enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    remember: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
    .object({
        // Account kind — a customer (raises cases) or an operator (provides
        // service). Drives which onboarding steps show.
        orgType: z.enum(['customer', 'operator']),
        firstName: z.string().min(2, 'First name is required'),
        lastName: z.string().min(2, 'Last name is required'),
        organizationName: z.string().min(2, 'Organization name is required'),
        // Operator-only profile.
        categories: z.array(z.enum(SERVICE_CATEGORIES)).optional(),
        region: z.string().optional(),
        email: z.string().email('Enter a valid email'),
        password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                'Include upper & lower case, a number, and a special character',
            ),
        confirmPassword: z.string(),
        // Optional HQ location. Address/city are typed; lat/lng are filled by
        // the "Use my location" button (browser geolocation, consent-gated).
        address: z.string().optional(),
        city: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        // Optional first request (step 3 of onboarding) — installation/repair/etc.
        requestType: z
            .enum([
                'Installation',
                'Repair',
                'Maintenance',
                'Inspection',
                'Emergency',
            ])
            .optional(),
        requestPriority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
        requestSubject: z.string().optional(),
        requestDescription: z.string().optional(),
        acceptTerms: z.literal(true, {
            message: 'You must accept the terms to continue',
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

export type RegisterInput = z.infer<typeof registerSchema>;
