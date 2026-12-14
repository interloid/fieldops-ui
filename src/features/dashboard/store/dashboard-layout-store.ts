'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DashboardTileId =
    | 'recent-work-orders'
    | 'needs-attention'
    | 'work-order-status'
    | 'sla-performance'
    | 'priority-breakdown'
    | 'sla-gauge'
    | 'revenue'
    | 'service-types'
    | 'sla-trend'
    | 'technician-performance'
    | 'regional-breakdown'
    | 'region-status';

export type TileBounds = Readonly<{
    label: string;
    defaultColSpan: number;
    minColSpan: number;
    maxColSpan: number;
    defaultHeight: number;
    minHeight: number;
    maxHeight: number;
}>;

export type TileSize = {
    colSpan: number;
    height: number;
};

export const DASHBOARD_TILE_BOUNDS: Record<DashboardTileId, TileBounds> = {
    'recent-work-orders': {
        label: 'Recent Work Orders',
        defaultColSpan: 4,
        minColSpan: 4,
        maxColSpan: 12,
        defaultHeight: 450,
        minHeight: 360,
        maxHeight: 680,
    },
    'needs-attention': {
        label: 'Needs Attention',
        defaultColSpan: 4,
        minColSpan: 3,
        maxColSpan: 8,
        defaultHeight: 450,
        minHeight: 360,
        maxHeight: 600,
    },
    'work-order-status': {
        label: 'Work Order Status',
        defaultColSpan: 4,
        minColSpan: 3,
        maxColSpan: 12,
        defaultHeight: 450,
        minHeight: 360,
        maxHeight: 640,
    },
    'sla-performance': {
        label: 'SLA Performance',
        defaultColSpan: 8,
        minColSpan: 5,
        maxColSpan: 12,
        defaultHeight: 470,
        minHeight: 300,
        maxHeight: 680,
    },
    'priority-breakdown': {
        label: 'Priority Breakdown',
        defaultColSpan: 4,
        minColSpan: 3,
        maxColSpan: 12,
        defaultHeight: 470,
        minHeight: 300,
        maxHeight: 640,
    },
    'sla-gauge': {
        label: 'SLA Compliance',
        defaultColSpan: 4,
        minColSpan: 3,
        maxColSpan: 8,
        defaultHeight: 300,
        minHeight: 240,
        maxHeight: 560,
    },
    revenue: {
        label: 'Revenue Trend',
        defaultColSpan: 4,
        minColSpan: 4,
        maxColSpan: 12,
        defaultHeight: 300,
        minHeight: 240,
        maxHeight: 640,
    },
    'service-types': {
        label: 'Service Type Mix',
        defaultColSpan: 4,
        minColSpan: 3,
        maxColSpan: 12,
        defaultHeight: 300,
        minHeight: 240,
        maxHeight: 640,
    },
    'sla-trend': {
        label: 'SLA Compliance Trend',
        defaultColSpan: 7,
        minColSpan: 5,
        maxColSpan: 12,
        defaultHeight: 300,
        minHeight: 250,
        maxHeight: 680,
    },
    'technician-performance': {
        label: 'Jobs by Technician',
        defaultColSpan: 5,
        minColSpan: 4,
        maxColSpan: 12,
        defaultHeight: 300,
        minHeight: 250,
        maxHeight: 680,
    },
    'regional-breakdown': {
        label: 'Work Orders by Region',
        defaultColSpan: 6,
        minColSpan: 4,
        maxColSpan: 12,
        defaultHeight: 306,
        minHeight: 250,
        maxHeight: 680,
    },
    'region-status': {
        label: 'Region × Status Breakdown',
        defaultColSpan: 6,
        minColSpan: 4,
        maxColSpan: 12,
        defaultHeight: 306,
        minHeight: 250,
        maxHeight: 680,
    },
};

export function clampTileSize(id: DashboardTileId, next: Partial<TileSize>): TileSize {
    const b = DASHBOARD_TILE_BOUNDS[id];
    const colSpan = Math.min(
        b.maxColSpan,
        Math.max(b.minColSpan, Math.round(next.colSpan ?? b.defaultColSpan)),
    );
    const height = Math.min(
        b.maxHeight,
        Math.max(b.minHeight, Math.round(next.height ?? b.defaultHeight)),
    );
    return { colSpan, height };
}

export function getDefaultTileSizes(): Record<DashboardTileId, TileSize> {
    const entries = (Object.keys(DASHBOARD_TILE_BOUNDS) as DashboardTileId[]).map((id) => {
        const b = DASHBOARD_TILE_BOUNDS[id];
        return [id, { colSpan: b.defaultColSpan, height: b.defaultHeight }] as const;
    });
    return Object.fromEntries(entries) as Record<DashboardTileId, TileSize>;
}

type DashboardLayoutState = {
    tiles: Partial<Record<DashboardTileId, TileSize>>;
    setTileSize: (id: DashboardTileId, size: Partial<TileSize>) => void;
    resetTile: (id: DashboardTileId) => void;
    resetAll: () => void;
};

export const useDashboardLayoutStore = create<DashboardLayoutState>()(
    persist(
        (set) => ({
            tiles: {},
            setTileSize: (id, size) =>
                set((state) => {
                    const current = state.tiles[id] ?? {
                        colSpan: DASHBOARD_TILE_BOUNDS[id].defaultColSpan,
                        height: DASHBOARD_TILE_BOUNDS[id].defaultHeight,
                    };
                    return {
                        tiles: {
                            ...state.tiles,
                            [id]: clampTileSize(id, { ...current, ...size }),
                        },
                    };
                }),
            resetTile: (id) =>
                set((state) => {
                    const next = { ...state.tiles };
                    delete next[id];
                    return { tiles: next };
                }),
            resetAll: () => set({ tiles: {} }),
        }),
        {
            name: 'fieldops-dashboard-layout-v1',
        },
    ),
);
