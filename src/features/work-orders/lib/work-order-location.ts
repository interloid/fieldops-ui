import type { WorkOrder, WorkOrderSite } from '../data/work-orders';

/**
 * Coordinates come from the linked site only.
 *
 * `WorkOrder.lat`/`lng` are deliberately ignored: they hold small display
 * numbers seeded for the old placeholder map (e.g. 40/55), which would plot in
 * the Norwegian Sea on a real map. Anything without a site position is treated
 * as unmappable and reported to the user rather than guessed at.
 */
export function siteCoordinates(
    order: WorkOrder,
): { lat: number; lng: number } | null {
    const { lat, lng } = order.site ?? {};
    if (typeof lat !== 'number' || typeof lng !== 'number') return null;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { lat, lng };
}

export type MappableWorkOrder = {
    order: WorkOrder;
    lat: number;
    lng: number;
};

export function mappableWorkOrders(orders: WorkOrder[]): MappableWorkOrder[] {
    const out: MappableWorkOrder[] = [];
    for (const order of orders) {
        const coords = siteCoordinates(order);
        if (coords) out.push({ order, ...coords });
    }
    return out;
}

type Coords = { lat: number; lng: number };

const norm = (value?: string | null) => (value ?? '').trim().toLowerCase();

/**
 * Build lookup indexes from the only records that carry real coordinates —
 * work-order sites. Cases and customer sites store text only, so they borrow
 * a position from a work order that shares the same site name or customer.
 */
export function buildSiteGeoIndex(orders: WorkOrder[]) {
    const bySiteName = new Map<string, Coords>();
    const byCity = new Map<string, Coords>();
    const byCustomer = new Map<string, Coords>();

    for (const { order, lat, lng } of mappableWorkOrders(orders)) {
        const coords = { lat, lng };
        const siteName = norm(order.site?.name);
        const city = norm(order.site?.city);
        const customer = norm(order.customer);
        if (siteName && !bySiteName.has(siteName)) bySiteName.set(siteName, coords);
        if (city && !byCity.has(city)) byCity.set(city, coords);
        if (customer && !byCustomer.has(customer)) byCustomer.set(customer, coords);
    }

    return {
        /** Resolve coordinates for a site by its name, then its city. */
        bySite(name?: string | null, city?: string | null): Coords | null {
            return bySiteName.get(norm(name)) ?? byCity.get(norm(city)) ?? null;
        },
        /** Resolve coordinates for a case by customer, then a location string. */
        byCase(customerName?: string | null, location?: string | null): Coords | null {
            const loc = norm(location);
            return (
                byCustomer.get(norm(customerName)) ??
                byCity.get(loc) ??
                bySiteName.get(loc) ??
                null
            );
        },
    };
}

/** Single-line postal address for a site, skipping blank parts. */
export function formatSiteAddress(site?: WorkOrderSite): string {
    if (!site) return '';
    return [site.address, site.city, site.state, site.postalCode, site.country]
        .filter(Boolean)
        .join(', ');
}

/** Deep link to Google Maps directions for a site. */
export function directionsUrl(order: WorkOrder): string | null {
    const coords = siteCoordinates(order);
    if (coords) {
        return `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;
    }
    const address = formatSiteAddress(order.site) || order.location;
    return address
        ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
        : null;
}
