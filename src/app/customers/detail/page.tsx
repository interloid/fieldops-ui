import { Suspense } from 'react';

import { CustomerDetailView } from './customer-detail-view';

// A static route (no dynamic segment) that reads the customer id from the
// query string (?id=…). This works with `output: export`, unlike a
// /customers/[id] path param, which would require every id at build time.
export default function CustomerDetailPage() {
    return (
        <Suspense fallback={null}>
            <CustomerDetailView />
        </Suspense>
    );
}
