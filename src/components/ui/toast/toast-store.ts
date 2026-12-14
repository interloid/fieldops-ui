import { create } from 'zustand';
import type { ToastItem, ToastOptions, ToastType } from './toast.types';

type ToastState = {
    toasts: ToastItem[];
    addToast: (toast: Omit<ToastItem, 'id' | 'createdAt'>) => string;
    removeToast: (id: string) => void;
    clearToasts: () => void;
};

let toastCounter = 0;

export const useToastStore = create<ToastState>()((set) => ({
    toasts: [],
    addToast: (toast) => {
        const id = `toast-${Date.now()}-${++toastCounter}`;
        const newToast: ToastItem = {
            ...toast,
            id,
            createdAt: Date.now(),
        };
        set((state) => ({
            // Keep at most 5 toasts visible at a time
            toasts: [newToast, ...state.toasts].slice(0, 5),
        }));
        return id;
    },
    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
    clearToasts: () => set({ toasts: [] }),
}));

function inferEventHeading(title: string, type: ToastType): string {
    const lower = title.toLowerCase();
    if (lower.includes('sla') || lower.includes('policy')) return 'SLA Policies';
    if (lower.includes('work order')) return 'Work Orders';
    if (lower.includes('case')) return 'Service Cases';
    if (lower.includes('customer')) return 'Customers';
    if (lower.includes('technician')) return 'Technicians';
    if (lower.includes('location') || lower.includes('delivery point')) return 'Locations';
    if (lower.includes('user')) return 'Users & Team';
    if (lower.includes('report')) return 'Reports';
    if (lower.includes('part') || lower.includes('inventory')) return 'Inventory';
    if (lower.includes('asset')) return 'Assets';
    if (lower.includes('operator')) return 'Operators';
    if (lower.includes('holiday') || lower.includes('business hour')) return 'Service Schedule';
    
    switch (type) {
        case 'success':
            return 'Action Completed';
        case 'error':
            return 'System Alert';
        case 'warning':
            return 'Warning';
        case 'info':
        default:
            return 'Notification';
    }
}

function createToastFn(type: ToastType) {
    return (title: string, options?: ToastOptions) => {
        const heading =
            options?.heading ??
            options?.event ??
            inferEventHeading(title, type);

        return useToastStore.getState().addToast({
            type,
            title,
            heading,
            event: options?.event,
            description: options?.description,
            // Increased duration: 7s for standard toasts, 10s for errors
            duration: options?.duration ?? (type === 'error' ? 10000 : 7000),
            action: options?.action,
        });
    };
}

export const toast = {
    success: createToastFn('success'),
    error: createToastFn('error'),
    warning: createToastFn('warning'),
    info: createToastFn('info'),
    dismiss: (id?: string) => {
        if (id) {
            useToastStore.getState().removeToast(id);
        } else {
            useToastStore.getState().clearToasts();
        }
    },
};
