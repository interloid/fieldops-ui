'use client';

import { HoverPreviewTrigger } from '@/components/ui/hover-preview-card';
import { cn } from '@/lib/cn';

export function initialsOf(name: string) {
    return (
        name
            .split(' ')
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'A'
    );
}

type UserAvatarProps = Readonly<{
    name: string;
    src?: string | null;
    /** Diameter in px. */
    size?: number;
    className?: string;
    previewOnHover?: boolean;
}>;

export function UserAvatar({
    name,
    src,
    size = 40,
    className,
    previewOnHover = true,
}: UserAvatarProps) {
    const initials = initialsOf(name);
    const showPreview = previewOnHover && Boolean(src) && size < 72;

    const badge = (
        <span
            className={cn(
                'relative flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-primary font-semibold text-white',
                className,
            )}
            style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
        >
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt={name}
                    className="h-full w-full object-cover"
                    draggable={false}
                />
            ) : (
                initials
            )}
        </span>
    );

    if (!showPreview) return badge;

    return (
        <HoverPreviewTrigger
            name={name}
            imageUrl={src}
            initials={initials}
            enabled={showPreview}
        >
            {badge}
        </HoverPreviewTrigger>
    );
}
