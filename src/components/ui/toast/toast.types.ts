export type ToastType = 'success' | 'error' | 'warning' | 'info';

export type ToastOptions = {
    heading?: string;
    event?: string;
    description?: string;
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
};

export type ToastItem = {
    id: string;
    type: ToastType;
    title: string;
    heading?: string;
    event?: string;
    description?: string;
    duration: number;
    action?: {
        label: string;
        onClick: () => void;
    };
    createdAt: number;
};
