'use client';

import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

import { cn } from '@/lib/cn';

type Props = Readonly<{
    value: string;
    onChange: (value: string) => void;
    length?: number;
    autoFocus?: boolean;
    disabled?: boolean;
    /** Called when the last digit is filled (e.g. to auto-submit). */
    onComplete?: (value: string) => void;
}>;

/** Segmented 6-box numeric code input with paste + arrow-key support. */
export function OtpInput({
    value,
    onChange,
    length = 6,
    autoFocus,
    disabled,
    onComplete,
}: Props) {
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    const digits = Array.from({ length }, (_, i) => value[i] ?? '');

    const focus = (i: number) => refs.current[i]?.focus();

    const commit = (next: string) => {
        onChange(next);
        if (next.length === length && !next.includes(' ')) onComplete?.(next);
    };

    const setAt = (i: number, digit: string) => {
        const chars = digits.slice();
        chars[i] = digit;
        commit(chars.join('').replace(/\s+$/, ''));
    };

    const handleChange = (i: number, raw: string) => {
        const only = raw.replace(/\D/g, '');
        if (!only) {
            setAt(i, '');
            return;
        }
        // Support typing/pasting multiple digits from one box.
        const chars = digits.slice();
        for (let k = 0; k < only.length && i + k < length; k++) {
            chars[i + k] = only[k];
        }
        commit(chars.join(''));
        focus(Math.min(i + only.length, length - 1));
    };

    const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace') {
            if (digits[i]) {
                setAt(i, '');
            } else if (i > 0) {
                setAt(i - 1, '');
                focus(i - 1);
            }
        } else if (e.key === 'ArrowLeft' && i > 0) {
            focus(i - 1);
        } else if (e.key === 'ArrowRight' && i < length - 1) {
            focus(i + 1);
        }
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text').replace(/\D/g, '');
        if (!text) return;
        commit(text.slice(0, length));
        focus(Math.min(text.length, length - 1));
    };

    return (
        <div className="flex items-center justify-center gap-2 sm:gap-3">
            {digits.map((d, i) => (
                <input
                    key={i}
                    ref={(el) => {
                        refs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    value={d}
                    disabled={disabled}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onPaste={handlePaste}
                    aria-label={`Digit ${i + 1}`}
                    className={cn(
                        `h-12 w-11 rounded-xl border border-transparent bg-surface text-center
                         text-lg font-semibold text-(--text-primary)
                         shadow-[0_1px_2px_rgba(16,24,40,0.06),0_6px_16px_-6px_rgba(16,24,40,0.16)]
                         transition-all duration-200 outline-none
                         focus:border-primary
                         focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]
                         disabled:cursor-not-allowed disabled:opacity-50`,
                        d && 'border-[color-mix(in_srgb,var(--primary)_40%,transparent)]',
                    )}
                />
            ))}
        </div>
    );
}
