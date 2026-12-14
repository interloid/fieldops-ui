import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { AuthBackdrop } from './auth-backdrop';

const highlights = [
  'Real-time dispatch & technician tracking',
  'SLA monitoring and analytics',
  'Asset health & preventive maintenance',
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="dark relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#151718] p-6 text-(--text-primary)">
      <AuthBackdrop />

      <div className="relative z-10 w-full max-w-5xl">
        <div className="grid min-h-[80vh] overflow-hidden rounded-2xl bg-[#181a1b]/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36),0_24px_64px_-16px_rgba(0,0,0,0.6)] md:grid-cols-2">
          {/* Brand panel (left) */}
          <div className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-[var(--sidebar-dark)] p-12 text-white md:flex">
            <div className="relative flex items-center gap-3">
              <div>
                <img
                  src="/Fieldops_logo_sm.webp"
                  alt="FieldOps"
                  className="h-10 w-10 shrink-0 rounded-4xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
                />
              </div>
              <span className="text-xl font-bold tracking-tight">FieldOps</span>
            </div>

            <div className="relative space-y-5">
              <h1 className="text-3xl font-bold leading-tight">
                Field service operations, unified.
              </h1>
              <ul className="space-y-3">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-sm text-white/80"
                  >
                    <CheckCircle2 size={18} className="shrink-0 text-white" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Form panel (right) */}
          <div className="auth-fields flex flex-col justify-center bg-[#181a1b] p-8 sm:p-12">
            {/* compact brand for mobile (left panel is hidden) */}
            <div className="mb-6 flex items-center gap-2.5 md:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-4xl bg-primary text-white">
                <img
                  src="/Fieldops_logo_sm.webp"
                  alt="FieldOps"
                  className="h-8 w-8 shrink-0 rounded-4xl bg-white/15 object-contain p-0.5 ring-1 ring-white/20"
                />
              </div>
              <span className="text-lg font-bold tracking-tight text-(--text-primary)">
                FieldOps
              </span>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
