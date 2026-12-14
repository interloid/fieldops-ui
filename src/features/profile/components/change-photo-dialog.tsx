'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ImageUp, Loader2, RotateCcw, Trash2, ZoomIn } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { UserAvatar } from '@/components/ui/user-avatar';
import { profileService } from '@/services/profile.service';
import { uploadsService } from '@/services/uploads.service';
import { useAuthStore } from '@/store/auth-store';

/** On-screen crop viewport size (px) and exported image resolution. */
const VIEWPORT = 256;
const OUTPUT = 512;

type Point = { x: number; y: number };

function clampOffset(offset: Point, dispW: number, dispH: number): Point {
    const maxX = Math.max(0, (dispW - VIEWPORT) / 2);
    const maxY = Math.max(0, (dispH - VIEWPORT) / 2);
    return {
        x: Math.min(maxX, Math.max(-maxX, offset.x)),
        y: Math.min(maxY, Math.max(-maxY, offset.y)),
    };
}

type ChangePhotoDialogProps = Readonly<{
    fullName: string;
    children: React.ReactNode;
}>;

export function ChangePhotoDialog({ fullName, children }: ChangePhotoDialogProps) {
    const user = useAuthStore((s) => s.user);
    const updateUser = useAuthStore((s) => s.updateUser);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const dragRef = useRef<{ start: Point; origin: Point } | null>(null);

    const [open, setOpen] = useState(false);
    const [source, setSource] = useState<string | null>(null);
    const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset transient editing state whenever the dialog closes.
    useEffect(() => {
        if (!open) {
            setSource(null);
            setNatural(null);
            setZoom(1);
            setOffset({ x: 0, y: 0 });
            setError(null);
            imgRef.current = null;
        }
    }, [open]);

    const coverScale = natural
        ? Math.max(VIEWPORT / natural.w, VIEWPORT / natural.h)
        : 1;
    const dispW = natural ? natural.w * coverScale * zoom : 0;
    const dispH = natural ? natural.h * coverScale * zoom : 0;

    useEffect(() => {
        if (!natural) return;
        setOffset((prev) => clampOffset(prev, dispW, dispH));
    }, [natural, dispW, dispH]);

    const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const src = reader.result as string;
            const img = new Image();
            img.onload = () => {
                imgRef.current = img;
                setNatural({ w: img.naturalWidth, h: img.naturalHeight });
                setSource(src);
                setZoom(1);
                setOffset({ x: 0, y: 0 });
            };
            img.src = src;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const onPointerDown = (e: React.PointerEvent) => {
        if (!source) return;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        dragRef.current = { start: { x: e.clientX, y: e.clientY }, origin: offset };
    };

    const onPointerMove = (e: React.PointerEvent) => {
        const drag = dragRef.current;
        if (!drag) return;
        const next = {
            x: drag.origin.x + (e.clientX - drag.start.x),
            y: drag.origin.y + (e.clientY - drag.start.y),
        };
        setOffset(clampOffset(next, dispW, dispH));
    };

    const onPointerUp = (e: React.PointerEvent) => {
        dragRef.current = null;
        (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    };

    const save = useCallback(async () => {
        if (!source || !natural || !imgRef.current) return;
        const canvas = document.createElement('canvas');
        canvas.width = OUTPUT;
        canvas.height = OUTPUT;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const k = OUTPUT / VIEWPORT;
        const outW = dispW * k;
        const outH = dispH * k;
        const dx = (OUTPUT - outW) / 2 + offset.x * k;
        const dy = (OUTPUT - outH) / 2 + offset.y * k;

        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(imgRef.current, dx, dy, outW, outH);
        const base64Data = canvas.toDataURL('image/jpeg', 0.9);

        setSaving(true);
        setError(null);
        try {
            // Upload to S3/CloudFront storage first
            const uploaded = await uploadsService.uploadImage(base64Data, 'avatars');

            // Persist the CloudFront URL and S3 key to the user profile
            const saved = await profileService.update({
                avatarUrl: uploaded.url,
                avatarKey: uploaded.key,
            });
            updateUser(saved);
            setOpen(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Could not save your photo. Please try again.',
            );
        } finally {
            setSaving(false);
        }
    }, [source, natural, dispW, dispH, offset, updateUser]);

    const removePhoto = async () => {
        setSaving(true);
        setError(null);
        try {
            const saved = await profileService.update({ avatarUrl: null, avatarKey: null });
            updateUser({ ...saved, avatarUrl: undefined });
            setOpen(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Could not remove your photo. Please try again.',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>{children}</DrawerTrigger>
            <DrawerContent className="max-w-md sm:max-w-md">
                <DrawerHeader>
                    <DrawerTitle>Change photo</DrawerTitle>
                    <DrawerDescription>
                        Upload an image, then drag to reposition and zoom to frame it.
                    </DrawerDescription>
                </DrawerHeader>

                <DrawerBody>
                <div className="flex flex-col items-center gap-5">
                    {/* Circular crop viewport */}
                    <div
                        className="relative touch-none overflow-hidden rounded-full border border-(--border) bg-(--surface-secondary) shadow-inner"
                        style={{
                            width: VIEWPORT,
                            height: VIEWPORT,
                            cursor: source ? 'grab' : 'default',
                        }}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                    >
                        {source && natural ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={source}
                                alt="Selected"
                                draggable={false}
                                className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
                                style={{
                                    width: dispW,
                                    height: dispH,
                                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                                }}
                            />
                        ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-(--text-muted)">
                                <UserAvatar
                                    name={fullName}
                                    src={user?.avatarUrl}
                                    size={96}
                                />
                                <span className="text-xs">Current photo</span>
                            </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset ring-white/30" />
                    </div>

                    {/* Zoom control */}
                    <div className="flex w-full max-w-xs items-center gap-3">
                        <ZoomIn size={18} className="shrink-0 text-(--text-secondary)" />
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.01}
                            value={zoom}
                            disabled={!source}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-(--surface-secondary) accent-primary disabled:opacity-50"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setZoom(1);
                                setOffset({ x: 0, y: 0 });
                            }}
                            disabled={!source}
                            className="shrink-0 rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-(--surface-secondary) hover:text-(--text-primary) disabled:opacity-40"
                            title="Reset"
                        >
                            <RotateCcw size={16} />
                        </button>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={onPickFile}
                        className="hidden"
                    />

                    <Button
                        variant="secondary"
                        fullWidth
                        leftIcon={<ImageUp size={16} />}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {source ? 'Choose another image' : 'Upload image'}
                    </Button>
                </div>

                {error && (
                    <p className="mt-4 rounded-lg bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3 py-2 text-center text-sm text-danger">
                        {error}
                    </p>
                )}
                </DrawerBody>

                <DrawerFooter className="flex-row items-center justify-between gap-3">
                    {user?.avatarUrl ? (
                        <Button
                            variant="ghost"
                            leftIcon={<Trash2 size={16} />}
                            onClick={removePhoto}
                            disabled={saving}
                            className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                        >
                            Remove
                        </Button>
                    ) : (
                        <span />
                    )}
                    <div className="flex items-center gap-3">
                        <DrawerClose asChild>
                            <Button type="button" variant="outline" disabled={saving}>
                                Cancel
                            </Button>
                        </DrawerClose>
                        <Button
                            onClick={save}
                            disabled={!source || saving}
                            leftIcon={
                                saving ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : undefined
                            }
                        >
                            {saving ? 'Saving…' : 'Save photo'}
                        </Button>
                    </div>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
