import { create } from 'zustand';

import { type Customer } from '@/features/customers/data/customers';
import {
    customersService,
    type CustomerInput,
} from '@/services/customers.service';

export type { CustomerInput };

type LocationInput = {
    name: string;
    address: string;
    city: string;
};

type CustomersState = {
    items: Customer[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: CustomerInput) => Promise<void>;
    update: (id: string, input: CustomerInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
    addLocation: (customerId: string, input: LocationInput) => Promise<void>;
    updateLocation: (
        customerId: string,
        locationId: string,
        input: LocationInput,
    ) => Promise<void>;
    removeLocation: (
        customerId: string,
        locationId: string,
    ) => Promise<void>;
    addDeliveryPoint: (
        customerId: string,
        locationId: string,
        name: string,
    ) => Promise<void>;
    updateDeliveryPoint: (
        customerId: string,
        locationId: string,
        deliveryPointId: string,
        input: { name?: string; contactName?: string; contactPhone?: string; instructions?: string },
    ) => Promise<void>;
    removeDeliveryPoint: (
        customerId: string,
        locationId: string,
        deliveryPointId: string,
    ) => Promise<void>;
};

export const useCustomersStore = create<CustomersState>()((set) => {
    /** Re-fetches a single customer and replaces it in the list. */
    const refreshOne = async (customerId: string) => {
        const updated = await customersService.getOne(customerId);
        set((state) => ({
            items: state.items.map((c) =>
                c.id === customerId ? updated : c,
            ),
        }));
    };

    return {
        items: [],
        loading: false,
        hydrated: false,
        fetch: async () => {
            set({ loading: true, error: undefined });
            try {
                const items = await customersService.list();
                set({ items, loading: false, hydrated: true });
            } catch (e) {
                set({ loading: false, error: (e as Error).message });
            }
        },
        add: async (input) => {
            const created = await customersService.create(input);
            set((state) => ({ items: [created, ...state.items] }));
        },
        update: async (id, input) => {
            const updated = await customersService.update(id, input);
            set((state) => ({
                items: state.items.map((c) => (c.id === id ? updated : c)),
            }));
        },
        remove: async (id) => {
            await customersService.remove(id);
            set((state) => ({
                items: state.items.filter((c) => c.id !== id),
            }));
        },
        addLocation: async (customerId, input) => {
            await customersService.addLocation(customerId, input);
            await refreshOne(customerId);
        },
        updateLocation: async (customerId, locationId, input) => {
            await customersService.updateLocation(locationId, input);
            await refreshOne(customerId);
        },
        removeLocation: async (customerId, locationId) => {
            await customersService.removeLocation(locationId);
            await refreshOne(customerId);
        },
        addDeliveryPoint: async (customerId, locationId, name) => {
            await customersService.addDeliveryPoint(locationId, name);
            await refreshOne(customerId);
        },
        updateDeliveryPoint: async (
            customerId,
            locationId,
            deliveryPointId,
            input,
        ) => {
            await customersService.updateDeliveryPoint(deliveryPointId, input);
            await refreshOne(customerId);
        },
        removeDeliveryPoint: async (customerId, locationId, deliveryPointId) => {
            await customersService.removeDeliveryPoint(deliveryPointId);
            await refreshOne(customerId);
        },
    };
});
