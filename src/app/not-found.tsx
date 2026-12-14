import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-(--border) bg-surface p-8 text-center shadow-[0_4px_24px_-6px_rgba(15,23,42,0.08)]">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                    <Compass size={28} />
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-primary">
                    404 · Page Not Found
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-(--text-primary)">
                    We couldn&apos;t find that page
                </h1>
                <p className="mt-2 text-sm text-(--text-secondary)">
                    The route you requested doesn&apos;t exist or may have been moved.
                </p>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                    <Link
                        href="/dashboard"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-95"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
