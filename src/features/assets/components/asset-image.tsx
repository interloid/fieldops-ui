'use client';

import { useState } from 'react';

import { HoverPreviewTrigger } from '@/components/ui/hover-preview-card';
import { initialsOf } from '@/components/ui/user-avatar';
import { cn } from '@/lib/cn';

import { assetPhoto, type Asset } from '../data/assets';

type Props = Readonly<{
    asset: Pick<Asset, 'name' | 'photoUrl' | 'category'>;
    className?: string;
    previewOnHover?: boolean;
}>;

/** Asset photo with graceful fallback: custom photo → category illustration. */
export function AssetImage({
    asset,
    className,
    previewOnHover = false,
}: Props) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const primarySrc = assetPhoto(asset);
    const src =
        failedSrc === primarySrc && asset.photoUrl
            ? assetPhoto({ ...asset, photoUrl: undefined })
            : primarySrc;

    const img = (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={asset.name}
            loading="lazy"
            onError={() => setFailedSrc(primarySrc)}
            className={cn('object-cover', className)}
        />
    );

    if (!previewOnHover) return img;

    return (
        <HoverPreviewTrigger
            name={asset.name}
            imageUrl={src}
            initials={initialsOf(asset.name)}
            className="h-full w-full"
        >
            {img}
        </HoverPreviewTrigger>
    );
}
