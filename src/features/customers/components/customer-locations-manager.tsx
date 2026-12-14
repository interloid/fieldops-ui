'use client';

import { useState } from 'react';
import {
    Boxes,
    MapPin,
    Navigation,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { StatCard } from '@/components/ui/stat-card';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { Asset } from '@/features/assets/data/assets';
import { EditLocationDrawer } from '@/features/locations/components/edit-location-drawer';
import { EditDeliveryLocationDrawer } from '@/features/delivery-locations/components/edit-delivery-location-drawer';
import type { Customer, CustomerLocation } from '../data/customers';

function LocationCard({
    customerId,
    location,
    assets,
}: {
    customerId: string;
    location: CustomerLocation;
    assets: Asset[];
}) {
    const updateLocation = useCustomersStore((s) => s.updateLocation);
    const removeLocation = useCustomersStore((s) => s.removeLocation);
    const addDeliveryPoint = useCustomersStore((s) => s.addDeliveryPoint);
    const removeDeliveryPoint = useCustomersStore((s) => s.removeDeliveryPoint);

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({
        name: location.name,
        address: location.address,
        city: location.city,
    });
    const [newDp, setNewDp] = useState('');

    const locationAssets = assets.filter((a) => a.locationId === location.id);

    const saveEdit = () => {
        if (form.name.trim().length < 2) return;
        updateLocation(customerId, location.id, {
            name: form.name.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
        });
        setEditing(false);
    };

    const submitDp = () => {
        if (newDp.trim().length < 2) return;
        addDeliveryPoint(customerId, location.id, newDp.trim());
        setNewDp('');
    };

    return (
        <Card className="space-y-4">
            {editing ? (
                <div className="space-y-2">
                    <Input
                        value={form.name}
                        onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Location name"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <Input
                            value={form.address}
                            onChange={(e) =>
                                setForm({ ...form, address: e.target.value })
                            }
                            placeholder="Address"
                        />
                        <Input
                            value={form.city}
                            onChange={(e) =>
                                setForm({ ...form, city: e.target.value })
                            }
                            placeholder="City"
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setForm({
                                    name: location.name,
                                    address: location.address,
                                    city: location.city,
                                });
                                setEditing(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button size="sm" onClick={saveEdit}>
                            Save
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
                            <MapPin size={17} />
                        </span>
                        <div>
                            <p className="font-medium text-(--text-primary)">
                                {location.name}
                            </p>
                            <p className="text-sm text-(--text-secondary)">
                                {location.address}
                                {location.address && ', '}
                                {location.city}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <EditLocationDrawer
                            location={{
                                id: location.id,
                                name: location.name,
                                address: location.address,
                                city: location.city,
                                customerId,
                                type: 'customer_site',
                            }}
                            trigger={
                                <button
                                    title="Edit location"
                                    className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] hover:text-primary"
                                >
                                    <Pencil size={15} />
                                </button>
                            }
                        />
                        <ConfirmDialog
                            title={`Remove ${location.name}?`}
                            description="This location and its delivery points will be removed."
                            confirmLabel="Remove"
                            onConfirm={() =>
                                removeLocation(customerId, location.id)
                            }
                            trigger={
                                <button
                                    title="Remove location"
                                    className="rounded-lg p-1.5 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] hover:text-danger"
                                >
                                    <Trash2 size={15} />
                                </button>
                            }
                        />
                    </div>
                </div>
            )}

            {/* Delivery points */}
            <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                    Delivery Points ({location.deliveryPoints.length})
                </p>
                <div className="flex flex-wrap gap-2">
                    {location.deliveryPoints.map((dp) => (
                        <span
                            key={dp.id}
                            className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] py-1 pl-2.5 pr-1 text-xs text-(--text-primary)"
                        >
                            <Navigation
                                size={11}
                                className="text-primary"
                            />
                            <EditDeliveryLocationDrawer
                                customerId={customerId}
                                locationId={location.id}
                                locationName={location.name}
                                deliveryPoint={{
                                    id: dp.id,
                                    name: dp.name,
                                    contactName: dp.contactName,
                                    contactPhone: dp.contactPhone,
                                    instructions: dp.instructions,
                                }}
                                trigger={
                                    <button
                                        type="button"
                                        title="Edit delivery point in drawer"
                                        className="hover:text-primary transition-colors cursor-pointer"
                                    >
                                        {dp.name}
                                    </button>
                                }
                            />
                            <button
                                onClick={() =>
                                    removeDeliveryPoint(
                                        customerId,
                                        location.id,
                                        dp.id,
                                    )
                                }
                                title="Remove"
                                className="rounded-full p-0.5 text-(--text-secondary) hover:text-danger"
                            >
                                <X size={11} />
                            </button>
                        </span>
                    ))}
                    {location.deliveryPoints.length === 0 && (
                        <span className="text-xs text-(--text-secondary)">
                            No delivery points
                        </span>
                    )}
                </div>

                <div className="mt-3 flex gap-2">
                    <Input
                        placeholder="New delivery point"
                        value={newDp}
                        onChange={(e) => setNewDp(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                submitDp();
                            }
                        }}
                        className="h-9"
                    />
                    <Button size="sm" variant="outline" onClick={submitDp}>
                        <Plus size={15} />
                    </Button>
                </div>
            </div>

            {locationAssets.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-(--border-subtle) pt-3">
                    <span className="flex items-center gap-1 text-xs text-(--text-secondary)">
                        <Boxes size={13} /> Assets:
                    </span>
                    {locationAssets.map((a) => (
                        <Badge key={a.id} variant="neutral">
                            {a.name}
                        </Badge>
                    ))}
                </div>
            )}
        </Card>
    );
}

export function CustomerLocationsManager({
    customer,
}: {
    customer: Customer;
}) {
    const addLocation = useCustomersStore((s) => s.addLocation);
    const assets = useAssetsStore((s) => s.items);
    const workOrders = useWorkOrdersStore((s) => s.items);

    const [showAdd, setShowAdd] = useState(false);
    const [newLocation, setNewLocation] = useState({
        name: '',
        address: '',
        city: '',
    });

    const locations = customer.locations ?? [];
    const deliveryPointCount = locations.reduce(
        (sum, l) => sum + l.deliveryPoints.length,
        0,
    );
    const customerAssets = assets.filter((a) => a.customer === customer.name);
    const openOrders = workOrders.filter(
        (wo) => wo.customer === customer.name && wo.status !== 'Completed',
    );

    const submitLocation = () => {
        if (newLocation.name.trim().length < 2) return;
        addLocation(customer.id, {
            name: newLocation.name.trim(),
            address: newLocation.address.trim(),
            city: newLocation.city.trim(),
        });
        setNewLocation({ name: '', address: '', city: '' });
        setShowAdd(false);
    };

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard title="Locations" value={String(locations.length)} icon={MapPin} />
                <StatCard title="Delivery Points" value={String(deliveryPointCount)} icon={Navigation} />
                <StatCard title="Assets" value={String(customerAssets.length)} icon={Boxes} />
                <StatCard title="Open Orders" value={String(openOrders.length)} />
            </div>

            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-(--text-primary)">
                    Locations &amp; Delivery Points
                </h2>
                <Button 
                onClick={() => setShowAdd((v) => !v)}
                leftIcon={<Plus size={16} />}
                >
                    
                    Add Location
                </Button>
            </div>

            {showAdd && (
                <Card className="space-y-3">
                    <Input
                        placeholder="Location name (e.g. Andheri Plant)"
                        value={newLocation.name}
                        onChange={(e) =>
                            setNewLocation({
                                ...newLocation,
                                name: e.target.value,
                            })
                        }
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                            placeholder="Address"
                            value={newLocation.address}
                            onChange={(e) =>
                                setNewLocation({
                                    ...newLocation,
                                    address: e.target.value,
                                })
                            }
                        />
                        <Input
                            placeholder="City"
                            value={newLocation.city}
                            onChange={(e) =>
                                setNewLocation({
                                    ...newLocation,
                                    city: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setShowAdd(false)}>
                            Cancel
                        </Button>
                        <Button onClick={submitLocation}>Save Location</Button>
                    </div>
                </Card>
            )}

            {locations.length === 0 && !showAdd ? (
                <Card>
                    <p className="py-10 text-center text-sm text-(--text-secondary)">
                        No locations yet. Add the customer’s first site to get
                        started.
                    </p>
                </Card>
            ) : (
                <div style={autoGridStyle(340)}>
                    {locations.map((location) => (
                        <LocationCard
                            key={location.id}
                            customerId={customer.id}
                            location={location}
                            assets={customerAssets}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
