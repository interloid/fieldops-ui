import { PageLoader } from '@/components/ui/page-loader';

/**
 * Route-level Suspense fallback. Next renders this while a route segment's
 * server work is pending, so a slow page shows the branded loader instead of a
 * frozen previous screen.
 */
export default function Loading() {
    return <PageLoader />;
}
