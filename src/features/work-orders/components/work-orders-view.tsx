'use client';

import { WorkOrdersTable } from './work-orders-table';

/** Work orders view presenting the filterable table. */
export function WorkOrdersView() {
    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            <WorkOrdersTable />
        </div>
    );
}
