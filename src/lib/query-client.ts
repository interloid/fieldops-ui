import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 30,

            retry(failureCount, error) {
                if (error instanceof Error) {
                    if (
                        error.message.includes('401') ||
                        error.message.includes('403')
                    ) {
                        return false;
                    }
                }
                return failureCount < 3;
            },

            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
            refetchOnMount: false,
        },

        mutations: {
            retry: false,
        },
    },
});
