'use client';

import type { WorkOrder } from '../data/work-orders';

type Props = Readonly<{
    workOrders: WorkOrder[];
    className?: string;
    onSelect?: (id: string) => void;
}>;

export function WorkOrdersMap(_props: Props) {
    return null;
}
