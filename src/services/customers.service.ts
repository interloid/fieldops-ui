import type { Customer } from '@/features/customers/data/customers';

import { apiClient } from './api-client';

/** Raw delivery-point shape returned by the NestJS API (numeric id). */
type DeliveryPointApi = {
  id: string;
  name: string;
  contactName?: string | null;
  contactPhone?: string | null;
  instructions?: string | null;
};

/** Raw location shape returned by the NestJS API (numeric id, nested points). */
type LocationApi = {
  id: string;
  name: string;
  address: string;
  city: string;
  deliveryPoints: DeliveryPointApi[];
};

/** Raw customer shape returned by the NestJS API (numeric id, nullable optionals). */
type CustomerApi = {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  contractType: string;
  status: string;
  city?: string | null;
  address?: string | null;
  locations?: LocationApi[];
};

type LocationInput = {
  name: string;
  address: string;
  city: string;
};

export type CustomerInput = Omit<Customer, 'id' | 'locations'>;

/** Maps an API record to the frontend Customer (numeric ids -> string, nulls -> undefined). */
function fromApi(c: CustomerApi): Customer {
  return {
    id: String(c.id),
    name: c.name,
    contactName: c.contactName,
    email: c.email,
    phone: c.phone,
    industry: c.industry as Customer['industry'],
    contractType: c.contractType as Customer['contractType'],
    status: c.status as Customer['status'],
    city: c.city ?? undefined,
    address: c.address ?? undefined,
    locations:
      c.locations?.map((loc) => ({
        id: String(loc.id),
        name: loc.name,
        address: loc.address,
        city: loc.city,
        deliveryPoints: loc.deliveryPoints.map((dp) => ({
          id: String(dp.id),
          name: dp.name,
          contactName: dp.contactName ?? undefined,
          contactPhone: dp.contactPhone ?? undefined,
          instructions: dp.instructions ?? undefined,
        })),
      })) ?? [],
  };
}

/** Strips empty-string optionals so the API receives clean payloads. */
function toApi(input: CustomerInput) {
  return {
    name: input.name,
    contactName: input.contactName,
    email: input.email,
    phone: input.phone,
    industry: input.industry,
    contractType: input.contractType,
    status: input.status,
    city: input.city || undefined,
    address: input.address || undefined,
  };
}

export const customersService = {
  async list(): Promise<Customer[]> {
    const res = await apiClient.get<
      CustomerApi[] | { data?: CustomerApi[]; items?: CustomerApi[] }
    >('/customers?limit=100');
    const list = Array.isArray(res) ? res : (res.data ?? res.items ?? []);
    return list.map(fromApi);
  },
  async getOne(id: string): Promise<Customer> {
    const data = await apiClient.get<CustomerApi>(`/customers/${id}`);
    return fromApi(data);
  },
  async create(input: CustomerInput): Promise<Customer> {
    const data = await apiClient.post<CustomerApi>('/customers', toApi(input));
    return fromApi(data);
  },
  async update(id: string, input: CustomerInput): Promise<Customer> {
    const data = await apiClient.patch<CustomerApi>(
      `/customers/${id}`,
      toApi(input)
    );
    return fromApi(data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/customers/${id}`);
  },
  async addLocation(customerId: string, input: LocationInput): Promise<void> {
    await apiClient.post(`/customers/${customerId}/locations`, input);
  },
  async updateLocation(
    locationId: string,
    input: Partial<LocationInput>
  ): Promise<void> {
    await apiClient.patch(`/locations/${locationId}`, input);
  },
  async removeLocation(locationId: string): Promise<void> {
    await apiClient.delete(`/locations/${locationId}`);
  },
  async addDeliveryPoint(locationId: string, name: string): Promise<void> {
    await apiClient.post(`/locations/${locationId}/delivery-points`, {
      name,
    });
  },
  async updateDeliveryPoint(
    deliveryPointId: string,
    input: {
      name?: string;
      contactName?: string;
      contactPhone?: string;
      instructions?: string;
    }
  ): Promise<void> {
    await apiClient.patch(`/delivery-points/${deliveryPointId}`, input);
  },
  async removeDeliveryPoint(deliveryPointId: string): Promise<void> {
    await apiClient.delete(`/delivery-points/${deliveryPointId}`);
  },
};
