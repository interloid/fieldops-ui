import { useQuery } from '@tanstack/react-query';

import { dashboardService } from '../../../services/dashboard.services';
import { queryKeys } from '@/lib/query-keys';

export function useDashboardSummary() {
    return useQuery({
        queryKey: queryKeys.dashboard,
        queryFn: dashboardService.getSummary,
    });
}
