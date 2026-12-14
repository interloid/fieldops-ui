'use client';

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import {
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Images,
    Loader2,
    Plus,
    Trash2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import {
    attachmentsService,
    type Attachment,
} from '@/services/attachments.service';

import { assetPhoto, type Asset } from '../data/assets';

type GalleryItem = {
    id: string;
    url: string;
    label: string;
    source: 'primary' | 'attachment' | 'fallback';
    attachmentId?: string;
    createdAt?: string;
};

type Props = Readonly<{
    asset: Asset;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

/**
 * Right-side drawer gallery displaying all images associated with an asset:
 * primary photo (or category illustration fallback) plus uploaded image
 * attachments, with thumbnail navigation and photo upload/delete.
 */
export function AssetImagesDrawer({
    asset,
    trigger,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [pendingDelete, setPendingDelete] = useState<GalleryItem | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchGallery = useCallback(async () => {
        if (!asset.id) return;
        try {
            const list = await attachmentsService.list({ assetId: asset.id });
            setAttachments(list.filter((a) => a.mimeType.startsWith('image/')));
        } catch {
            // Seeded / offline assets may not have server attachment records
            setAttachments([]);
        } finally {
            setLoading(false);
        }
    }, [asset.id]);

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        (async () => {
            try {
                const list = await attachmentsService.list({ assetId: asset.id });
                if (!cancelled) {
                    setAttachments(
                        list.filter((a) => a.mimeType.startsWith('image/')),
                    );
                }
            } catch {
                if (!cancelled) setAttachments([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [open, asset.id]);

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setActiveIndex(0);
            setLoading(true);
        }
        setOpen(nextOpen);
    };

    const images = useMemo<GalleryItem[]>(() => {
        const items: GalleryItem[] = [];
        const seenUrls = new Set<string>();

        if (asset.photoUrl) {
            items.push({
                id: 'primary-photo',
                url: asset.photoUrl,
                label: 'Primary Equipment Photo',
                source: 'primary',
            });
            seenUrls.add(asset.photoUrl);
        }

        for (const att of attachments) {
            if (!att.signedUrl || seenUrls.has(att.signedUrl)) continue;
            seenUrls.add(att.signedUrl);
            items.push({
                id: att.id,
                url: att.signedUrl,
                label: att.fileName,
                source: 'attachment',
                attachmentId: att.id,
                createdAt: att.createdAt,
            });
        }

        if (items.length === 0) {
            items.push({
                id: 'category-fallback',
                url: assetPhoto(asset),
                label: `${asset.category ?? 'Equipment'} Illustration`,
                source: 'fallback',
            });
        }

        return items;
    }, [asset, attachments]);

    const safeIndex = Math.min(activeIndex, Math.max(0, images.length - 1));
    const current = images[safeIndex];

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0) return;

        setUploading(true);
        try {
            let uploadedCount = 0;
            for (const file of files) {
                if (!file.type.startsWith('image/')) continue;
                await attachmentsService.upload(file, 'asset', asset.id, 'photo');
                uploadedCount += 1;
            }
            if (uploadedCount > 0) {
                toast.success(
                    uploadedCount === 1
                        ? 'Asset photo uploaded'
                        : `${uploadedCount} asset photos uploaded`,
                );
                await fetchGallery();
            }
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'Failed to upload image',
            );
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const confirmDelete = async () => {
        if (!pendingDelete?.attachmentId) return;
        const targetId = pendingDelete.attachmentId;
        setPendingDelete(null);
        try {
            await attachmentsService.delete(targetId);
            setAttachments((prev) => prev.filter((a) => a.id !== targetId));
            setActiveIndex(0);
            toast.success('Photo removed');
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'Failed to remove photo',
            );
        }
    };

    return (
        <>
            <Drawer open={open} onOpenChange={handleOpenChange}>
                {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
                <DrawerContent className="max-w-xl sm:max-w-2xl">
                    <DrawerHeader>
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                                    <Images size={18} />
                                </div>
                                <div className="min-w-0">
                                    <DrawerTitle className="truncate">
                                        {asset.name}
                                    </DrawerTitle>
                                    <DrawerDescription className="truncate">
                                        {asset.category ?? 'Asset'} · {asset.serial} ·{' '}
                                        {images.length}{' '}
                                        {images.length === 1 ? 'image' : 'images'}
                                    </DrawerDescription>
                                </div>
                            </div>

                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={handleUpload}
                                />
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={uploading}
                                    leftIcon={
                                        uploading ? (
                                            <Loader2 size={14} className="animate-spin" />
                                        ) : (
                                            <Plus size={14} />
                                        )
                                    }
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    Add Photo
                                </Button>
                            </div>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="space-y-5">
                        {/* Featured Large Image Stage */}
                        {current && (
                            <div className="relative overflow-hidden rounded-2xl border border-(--border) bg-(--surface-muted)">
                                <div className="relative flex h-72 w-full items-center justify-center bg-black/5 sm:h-80">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={current.url}
                                        alt={current.label}
                                        className="h-full w-full object-contain"
                                    />

                                    {images.length > 1 && (
                                        <>
                                            <button
                                                type="button"
                                                aria-label="Previous image"
                                                onClick={() =>
                                                    setActiveIndex((i) =>
                                                        i === 0 ? images.length - 1 : i - 1,
                                                    )
                                                }
                                                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--border) bg-surface/90 text-(--text-primary) shadow-md backdrop-blur-sm transition-transform hover:scale-105"
                                            >
                                                <ChevronLeft size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label="Next image"
                                                onClick={() =>
                                                    setActiveIndex((i) =>
                                                        i === images.length - 1 ? 0 : i + 1,
                                                    )
                                                }
                                                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--border) bg-surface/90 text-(--text-primary) shadow-md backdrop-blur-sm transition-transform hover:scale-105"
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </>
                                    )}

                                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                        <Badge variant="neutral">
                                            {safeIndex + 1} / {images.length}
                                        </Badge>
                                        {current.source === 'primary' && (
                                            <Badge variant="primary">Primary</Badge>
                                        )}
                                    </div>

                                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                        <a
                                            href={current.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Open full image in new tab"
                                            className="flex h-8 w-8 items-center justify-center rounded-full border border-(--border) bg-surface/90 text-(--text-primary) shadow-sm transition-colors hover:text-primary"
                                        >
                                            <ExternalLink size={14} />
                                        </a>
                                        {current.source === 'attachment' && (
                                            <button
                                                type="button"
                                                onClick={() => setPendingDelete(current)}
                                                title="Delete image"
                                                className="flex h-8 w-8 items-center justify-center rounded-full border border-(--border) bg-surface/90 text-danger shadow-sm transition-colors hover:bg-danger hover:text-white"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-(--border-subtle) bg-surface px-4 py-2.5 text-xs">
                                    <span className="truncate font-medium text-(--text-primary)">
                                        {current.label}
                                    </span>
                                    {current.createdAt && (
                                        <span className="shrink-0 text-(--text-secondary)">
                                            {new Date(current.createdAt).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* All Images Grid */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                    All Asset Images ({images.length})
                                </p>
                                {loading && (
                                    <span className="inline-flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                        <Loader2 size={12} className="animate-spin" />
                                        Loading gallery…
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                                {images.map((img, idx) => {
                                    const active = idx === safeIndex;
                                    return (
                                        <button
                                            key={img.id}
                                            type="button"
                                            onClick={() => setActiveIndex(idx)}
                                            className={cn(
                                                'group relative aspect-square overflow-hidden rounded-xl border bg-(--surface-muted) transition-all',
                                                active
                                                    ? 'border-primary ring-2 ring-(--primary-soft)'
                                                    : 'border-(--border-subtle) hover:border-primary/50',
                                            )}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={img.url}
                                                alt={img.label}
                                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                            />
                                            <span className="absolute right-1.5 bottom-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                #{idx + 1}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(false)}
                        >
                            Close
                        </Button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            <ConfirmDialog
                open={Boolean(pendingDelete)}
                onOpenChange={(v) => {
                    if (!v) setPendingDelete(null);
                }}
                title="Delete asset photo?"
                description={
                    pendingDelete
                        ? `This will permanently remove "${pendingDelete.label}" from ${asset.name}.`
                        : undefined
                }
                confirmLabel="Delete"
                confirmVariant="danger"
                onConfirm={() => void confirmDelete()}
            />
        </>
    );
}
