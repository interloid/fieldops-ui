'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';

import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import {
  clampTileSize,
  DASHBOARD_TILE_BOUNDS,
  type DashboardTileId,
  useDashboardLayoutStore,
} from '@/features/dashboard/store/dashboard-layout-store';

type ResizeAxis = 'horizontal' | 'vertical' | 'both';

type ResizableTileProps = Readonly<{
  id: DashboardTileId;
  children: ReactNode;
  className?: string;
}>;

const SPAN_CLASSES: Record<number, string> = {
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  8: 'lg:col-span-8',
  9: 'lg:col-span-9',
  10: 'lg:col-span-10',
  11: 'lg:col-span-11',
  12: 'lg:col-span-12',
};

/**
 * Interactive 12-column dashboard tile supporting edge/corner drag resizing
 * clamped between per-widget min/max column spans and heights.
 */
export function ResizableTile({ id, children, className }: ResizableTileProps) {
  const mounted = useMounted();
  const bounds = DASHBOARD_TILE_BOUNDS[id];
  const rawStored = useDashboardLayoutStore((s) => s.tiles[id]);
  const stored = mounted ? rawStored : undefined;
  const setTileSize = useDashboardLayoutStore((s) => s.setTileSize);
  const resetTile = useDashboardLayoutStore((s) => s.resetTile);

  const tileRef = useRef<HTMLDivElement>(null);
  const [activeAxis, setActiveAxis] = useState<ResizeAxis | null>(null);
  const [draftSize, setDraftSize] = useState<{
    colSpan: number;
    height: number;
  } | null>(null);

  const resolved = clampTileSize(id, stored ?? {});
  const colSpan = draftSize?.colSpan ?? resolved.colSpan;
  const height = draftSize?.height ?? resolved.height;

  const isCustom =
    resolved.colSpan !== bounds.defaultColSpan ||
    resolved.height !== bounds.defaultHeight;

  const dragStateRef = useRef<{
    axis: ResizeAxis;
    startX: number;
    startY: number;
    startColSpan: number;
    startHeight: number;
    colWidthPx: number;
  } | null>(null);
  const draftRef = useRef<{ colSpan: number; height: number } | null>(null);

  const startResize = useCallback(
    (axis: ResizeAxis, e: ReactPointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();

      const el = tileRef.current;
      const gridEl = el?.parentElement;
      const gridWidth = gridEl?.getBoundingClientRect().width ?? 1200;
      const gapPx = 12;
      const colWidthPx = Math.max(40, (gridWidth - gapPx * 11) / 12);

      const initial = { colSpan, height };
      dragStateRef.current = {
        axis,
        startX: e.clientX,
        startY: e.clientY,
        startColSpan: colSpan,
        startHeight: height,
        colWidthPx,
      };
      draftRef.current = initial;

      setActiveAxis(axis);
      setDraftSize(initial);
    },
    [colSpan, height]
  );

  useEffect(() => {
    if (!activeAxis) return;

    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      const nextColSpan =
        drag.axis === 'vertical'
          ? drag.startColSpan
          : drag.startColSpan + Math.round(dx / (drag.colWidthPx + 12));

      const nextHeight =
        drag.axis === 'horizontal' ? drag.startHeight : drag.startHeight + dy;

      const clamped = clampTileSize(id, {
        colSpan: nextColSpan,
        height: nextHeight,
      });
      draftRef.current = clamped;
      setDraftSize(clamped);
    };

    const handlePointerUp = () => {
      const latest = draftRef.current;
      draftRef.current = null;
      dragStateRef.current = null;
      setDraftSize(null);
      setActiveAxis(null);
      if (latest) {
        setTileSize(id, latest);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [activeAxis, id, setTileSize]);

  const applyPreset = (mode: 'min' | 'max' | 'reset') => {
    if (mode === 'reset') {
      resetTile(id);
      return;
    }
    if (mode === 'min') {
      setTileSize(id, {
        colSpan: bounds.minColSpan,
        height: bounds.minHeight,
      });
      return;
    }
    setTileSize(id, {
      colSpan: bounds.maxColSpan,
      height: bounds.maxHeight,
    });
  };

  const isAtMin = colSpan === bounds.minColSpan && height === bounds.minHeight;
  const isAtMax = colSpan === bounds.maxColSpan && height === bounds.maxHeight;

  const heightDvh = ((height / 1180) * 100).toFixed(2);
  const tileStyle: CSSProperties = {
    height: `max(${Math.round(bounds.minHeight * 0.7)}px, ${heightDvh}dvh)`,
  };

  return (
    <div
      ref={tileRef}
      data-widget={bounds.label}
      style={tileStyle}
      className={cn(
        'group/tile relative col-span-12 min-w-0 transition-[height] duration-150 ease-out',
        SPAN_CLASSES[colSpan] ?? 'lg:col-span-4',
        activeAxis && 'z-20 transition-none select-none',
        className
      )}
    >
      {/* Widget content */}
      <div
        className={cn(
          'h-full w-full rounded-xl transition-shadow',
          activeAxis && 'ring-2 ring-(--primary)/60 shadow-lg'
        )}
      >
        {children}
      </div>

      {/* Subtle quick-resize controls (no col/px size overlay in graph) */}
      {!activeAxis && (
        <div className="pointer-events-none absolute right-6 bottom-2 z-10 flex items-center gap-0.5 rounded-full bg-surface/95 p-1 text-(--text-secondary) opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover/tile:pointer-events-auto group-hover/tile:opacity-100">
          <button
            type="button"
            onClick={() => applyPreset('min')}
            disabled={isAtMin}
            title="Minimize widget"
            aria-label={`Minimize ${bounds.label}`}
            className="rounded-full p-1 text-(--text-secondary) transition-colors hover:bg-surface-muted hover:text-(--text-primary) disabled:opacity-35"
          >
            <Minimize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => applyPreset('max')}
            disabled={isAtMax}
            title="Maximize widget"
            aria-label={`Maximize ${bounds.label}`}
            className="rounded-full p-1 text-(--text-secondary) transition-colors hover:bg-surface-muted hover:text-(--text-primary) disabled:opacity-35"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          {isCustom && (
            <button
              type="button"
              onClick={() => applyPreset('reset')}
              title="Reset widget size"
              aria-label={`Reset ${bounds.label} size`}
              className="rounded-full p-1 text-(--primary) transition-colors hover:bg-(--primary-soft)"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Right edge resize handle (desktop columns) */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${bounds.label} width`}
        onPointerDown={(e) => startResize('horizontal', e)}
        className={cn(
          'hidden lg:flex absolute top-3 right-0 bottom-5 z-10 w-2 cursor-ew-resize touch-none items-center justify-center rounded-r-xl opacity-0 transition-opacity group-hover/tile:opacity-100',
          activeAxis === 'horizontal' && 'opacity-100'
        )}
      >
        <div
          className={cn(
            'h-8 w-1 rounded-full bg-(--border) transition-colors',
            activeAxis === 'horizontal'
              ? 'bg-(--primary)'
              : 'hover:bg-(--primary)/70'
          )}
        />
      </div>

      {/* Bottom edge resize handle (height) */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label={`Resize ${bounds.label} height`}
        onPointerDown={(e) => startResize('vertical', e)}
        className={cn(
          'absolute right-5 bottom-0 left-3 z-10 flex h-2 cursor-ns-resize touch-none items-center justify-center rounded-b-xl opacity-0 transition-opacity group-hover/tile:opacity-100',
          activeAxis === 'vertical' && 'opacity-100'
        )}
      >
        <div
          className={cn(
            'h-1 w-10 rounded-full bg-(--border) transition-colors',
            activeAxis === 'vertical'
              ? 'bg-(--primary)'
              : 'hover:bg-(--primary)/70'
          )}
        />
      </div>

      {/* Bottom-right corner diagonal grip (both axes) */}
      <button
        type="button"
        aria-label={`Resize ${bounds.label} width and height`}
        title="Drag to resize · Double-click to reset"
        onPointerDown={(e) => startResize('both', e)}
        onDoubleClick={() => resetTile(id)}
        className={cn(
          'absolute right-1 bottom-1 z-20 flex h-5 w-5 cursor-nwse-resize touch-none items-end justify-end rounded-br-lg p-1 opacity-45 transition-all group-hover/tile:opacity-100',
          activeAxis === 'both' && 'scale-110 opacity-100'
        )}
      >
        <svg
          viewBox="0 0 12 12"
          className={cn(
            'h-3 w-3 transition-colors',
            activeAxis === 'both'
              ? 'text-(--primary)'
              : 'text-(--text-tertiary) group-hover/tile:text-(--primary)'
          )}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 5L5 11M11 9L9 11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
