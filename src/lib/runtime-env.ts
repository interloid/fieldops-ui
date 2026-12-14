/**
 * Runtime configuration served by /env.js (loaded `beforeInteractive`, so it is
 * present before any component renders).
 *
 * Values fall back to build-time NEXT_PUBLIC_* vars for local development. The
 * `__` guard skips un-substituted placeholders like "__API_URL__".
 */
declare global {
    interface Window {
        __ENV__?: {
            API_URL?: string;
            GOOGLE_MAPS_API_KEY?: string;
            GOOGLE_MAPS_MAP_ID?: string;
            MAP_STYLE_URL?: string;
        };
    }
}

function runtimeValue(key: keyof NonNullable<Window['__ENV__']>): string | undefined {
    if (typeof window === 'undefined') return undefined;
    const value = window.__ENV__?.[key];
    if (!value || value.startsWith('__')) return undefined;
    return value;
}

/** Browser key for the Maps JavaScript API. Empty when maps are disabled. */
export function googleMapsApiKey(): string | undefined {
    return (
        runtimeValue('GOOGLE_MAPS_API_KEY') ??
        process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ??
        undefined
    );
}

/**
 * Cloud-console Map ID. Optional: when set, the map uses vector rendering and
 * AdvancedMarkerElement; when absent we fall back to classic markers, which
 * need no Map ID.
 */
export function googleMapsMapId(): string | undefined {
    return (
        runtimeValue('GOOGLE_MAPS_MAP_ID') ??
        process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID ??
        undefined
    );
}

/**
 * MapLibre style URL for the interactive maps. Optional: when unset the map
 * falls back to a free OpenStreetMap raster style built in code, which needs
 * no key and incurs no per-load billing. Point this at a MapTiler/Stadia style
 * URL (which may embed a key) if you want vector tiles.
 */
export function mapStyleUrl(): string | undefined {
    return (
        runtimeValue('MAP_STYLE_URL') ??
        process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
        undefined
    );
}
