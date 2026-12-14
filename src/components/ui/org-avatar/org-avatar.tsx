'use client';

import { useState } from 'react';
import { HoverPreviewTrigger } from '@/components/ui/hover-preview-card';
import { initialsOf } from '@/components/ui/user-avatar';
import { cn } from '@/lib/cn';

type OrgAvatarProps = Readonly<{
    name: string;
    logoUrl?: string | null;
    size?: number;
    className?: string;
    previewOnHover?: boolean;
}>;

export function OrgAvatar({
    name,
    logoUrl,
    size = 30,
    className,
    previewOnHover = true,
}: OrgAvatarProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const initials = initialsOf(name);
    const showPreview = previewOnHover && size < 72;

    const avatar =
        logoUrl && failedUrl !== logoUrl ? (
            <span
                className={cn(
                    'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-(--border-subtle) bg-surface shadow-2xs',
                    className,
                )}
                style={{ width: size, height: size }}
                aria-label={name}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={logoUrl}
                    alt={name}
                    loading="lazy"
                    onError={() => setFailedUrl(logoUrl)}
                    className="h-full w-full object-cover"
                />
            </span>
        ) : (
            <span
                className={cn(
                    'relative inline-flex shrink-0 select-none items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_25%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface))] font-bold text-primary shadow-2xs',
                    className,
                )}
                style={{
                    width: size,
                    height: size,
                    fontSize: Math.max(9, Math.round(size * 0.38)),
                }}
                aria-label={name}
            >
                {initials}
            </span>
        );

    return (
        <HoverPreviewTrigger
            name={name}
            imageUrl={logoUrl}
            initials={initials}
            enabled={showPreview}
        >
            {avatar}
        </HoverPreviewTrigger>
    );
}
