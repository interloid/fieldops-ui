'use client';

/**
 * MapLibre GL loader.
 *
 * The map is rendered with MapLibre GL against free OpenStreetMap raster tiles
 * (or a configured vector style), so there is **no per-map-load billing** the
 * way the Google Maps JavaScript API charged. The heavy library is code-split
 * behind a dynamic import and only fetched the first time a map actually
 * becomes visible — see the IntersectionObserver in `google-map.tsx`.
 */

type MaplibreModule = typeof import('maplibre-gl');

let libPromise: Promise<MaplibreModule> | null = null;

/** Loads maplibre-gl once and shares the in-flight promise across all maps. */
export function loadMaplibre(): Promise<MaplibreModule> {
    libPromise ??= import('maplibre-gl').then(
        (mod) => ((mod as { default?: MaplibreModule }).default ?? mod),
    );
    return libPromise;
}
