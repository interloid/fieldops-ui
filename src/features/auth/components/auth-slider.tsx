'use client';

import { useState } from 'react';
import { CheckCircle2} from 'lucide-react';

import { cn } from '@/lib/cn';

import { AuthBackdrop } from './auth-backdrop';
import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

type Mode = 'login' | 'register';

const highlights = [
    'Real-time dispatch & technician tracking',
    'SLA monitoring and analytics',
    'Asset health & preventive maintenance',
];

/**
 * Single-page auth with a sliding brand panel. Both forms stay mounted — login
 * in the right column, register in the left — and the brand panel slides across
 * to cover whichever form is inactive, so the active form swaps sides.
 */
export function AuthSlider({ initialMode = 'login' }: { readonly initialMode?: Mode }) {
    const [mode, setMode] = useState<Mode>(initialMode);
    const isLogin = mode === 'login';

    const switchTo = (next: Mode) => {
        setMode(next);
        // Keep the URL in sync without a navigation/reload.
        window.history.replaceState(null, '', next === 'login' ? '/login' : '/register');
    };

    return (
        <div className="dark relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#151718] p-6 text-(--text-primary)">
            <AuthBackdrop />

            <div className="relative z-10 w-full max-w-5xl">
                <div className="relative grid min-h-174 overflow-hidden rounded-2xl bg-[#181a1b]/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36),0_24px_64px_-16px_rgba(0,0,0,0.6)] md:grid-cols-2">
                    {/* Register form — left column */}
                    <div
                        className={cn(
                            'auth-fields flex flex-col justify-center bg-[#181a1b] p-8 transition-all duration-500 ease-in-out sm:p-12 md:col-start-1 md:row-start-1',
                            isLogin
                                ? 'hidden md:flex md:translate-x-4 md:opacity-0 md:pointer-events-none md:select-none md:delay-0'
                                : 'md:translate-x-0 md:opacity-100 md:pointer-events-auto md:delay-200',
                        )}
                        inert={isLogin ? true : undefined}
                        aria-hidden={isLogin}
                    >
                        <RegisterForm onSwitch={() => switchTo('login')} />
                    </div>

                    {/* Login form — right column */}
                    <div
                        className={cn(
                            'auth-fields flex flex-col justify-center bg-[#181a1b] p-8 transition-all duration-500 ease-in-out sm:p-12 md:col-start-2 md:row-start-1',
                            !isLogin
                                ? 'hidden md:flex md:-translate-x-4 md:opacity-0 md:pointer-events-none md:select-none md:delay-0'
                                : 'md:translate-x-0 md:opacity-100 md:pointer-events-auto md:delay-200',
                        )}
                        inert={!isLogin ? true : undefined}
                        aria-hidden={!isLogin}
                    >
                        <LoginForm onSwitch={() => switchTo('register')} />
                    </div>

                    {/* Sliding brand panel — covers the inactive form */}
                    <div
                        className={cn(
                            'absolute inset-y-0 left-0 z-10 hidden w-1/2 flex-col justify-between gap-10 overflow-hidden bg-(--sidebar-dark) p-12 text-white transition-transform duration-700 ease-in-out md:flex',
                            isLogin ? 'translate-x-0' : 'translate-x-full',
                        )}
                    >
                        <div className="relative flex items-center gap-2">
                            <div>
                                <img
                                    src="/Fieldops_logo_sm.webp"
                                    alt="FieldOps"
                                    className="h-10 w-10 shrink-0 rounded-4xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
                                />
                            </div>
                            <span className="text-xl font-bold tracking-tight">
                                FieldOps
                            </span>
                        </div>

                        <div className="relative space-y-5">
                            <h1 className="text-3xl font-bold leading-tight">
                                {isLogin
                                    ? 'Field service operations, unified.'
                                    : 'Welcome to your dispatch HQ.'}
                            </h1>
                            <ul className="space-y-3">
                                {highlights.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-center gap-3 text-sm text-white/80"
                                    >
                                        <CheckCircle2
                                            size={18}
                                            className="shrink-0 text-white"
                                        />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
