import { WorkOrdersKpis } from '@/features/work-orders/components/work-orders-kpis';
import { WorkOrdersView } from '@/features/work-orders/components/work-orders-view';

export default function WorkOrdersPage() {
    return (
        <div className="flex h-[calc(100dvh-80px)] flex-col gap-4 px-4 pb-2 pt-3">
            {/* Fixed KPIs */}
            <div className="shrink-0">
                <WorkOrdersKpis />
            </div>

            {/* Table / Map toggle; the table scrolls its rows internally */}
            <div className="min-h-0 flex-1">
                <WorkOrdersView />
            </div>
        </div>
    );
}
