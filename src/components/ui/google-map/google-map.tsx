'use client';

import type React from 'react';

export type MapMarker = {
    id: string;
    lat: number;
    lng: number;
    title: string;
    /** Marker dot colour — pass a resolved colour, not a CSS variable. */
    color?: string;
    /** HTML shown in the popup when the marker is clicked. */
    infoHtml?: string;
};

export type Props = Readonly<{
    markers: MapMarker[];
    className?: string;
    fallbackCenter?: { lat: number; lng: number };
    fallbackZoom?: number;
    maxAutoZoom?: number;
    onMarkerClick?: (id: string) => void;
    emptyState?: React.ReactNode;
}>;

/**
 * Map component hidden across all pages.
 */
export function GoogleMap(_props: Props) {
    return null;
}
