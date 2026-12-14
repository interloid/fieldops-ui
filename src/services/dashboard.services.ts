import { apiClient } from "./api-client";
import { DashboardSummary } from "@/features/dashboard/types/dashboard";

export const dashboardService = {

    getSummary() {
        return apiClient.get<DashboardSummary>(
            '/dashboard/summary',
        );
    },

};