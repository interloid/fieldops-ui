'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Eye,
  Filter,
  LayoutGrid,
  List,
  Map,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PageContainer } from '@/components/layout/page-container';
import { StatCard } from '@/components/ui/stat-card';
import { toast } from '@/components/ui/toast';
import { serviceAreasService } from '@/services/service-areas.service';

export type ServiceZone = {
  id: string;
  code: string;
  name: string;
  region: 'Western' | 'Northern' | 'Southern' | 'Eastern' | 'Central';
  hubCity: string;
  hubState: string;
  radiusKm: number;
  postalCodes: string;
  techniciansCount: number;
  leadTechnician: string;
  leadPhone: string;
  operatingHours: string;
  targetSlaMinutes: number;
  onTimeRate: number;
  activeWorkOrders: number;
  status: 'Operational' | 'High Congestion' | 'Expanding';
  coordinates: { lat: number; lng: number };
  categories: string[];
};

const INITIAL_ZONES: ServiceZone[] = [
  {
    id: 'zone-1',
    code: 'ZONE-BOM-01',
    name: 'Mumbai Metro & Industrial Belt',
    region: 'Western',
    hubCity: 'Mumbai',
    hubState: 'Maharashtra',
    radiusKm: 35,
    postalCodes: '400001 - 400099',
    techniciansCount: 10,
    leadTechnician: 'Rajesh Sharma',
    leadPhone: '+91 98200 11221',
    operatingHours: '24/7 Rapid Emergency',
    targetSlaMinutes: 30,
    onTimeRate: 99.2,
    activeWorkOrders: 6,
    status: 'Operational',
    coordinates: { lat: 19.076, lng: 72.8777 },
    categories: ['HVAC', 'Refrigeration', 'Compressors', 'Electrical'],
  },
  {
    id: 'zone-2',
    code: 'ZONE-BLR-01',
    name: 'Bengaluru Tech & Biotech Corridor',
    region: 'Southern',
    hubCity: 'Bengaluru',
    hubState: 'Karnataka',
    radiusKm: 32,
    postalCodes: '560001 - 560105',
    techniciansCount: 9,
    leadTechnician: 'Karthik Swaminathan',
    leadPhone: '+91 98450 33442',
    operatingHours: '24/7 Rapid Emergency',
    targetSlaMinutes: 30,
    onTimeRate: 99.5,
    activeWorkOrders: 8,
    status: 'Operational',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    categories: ['Cleanroom HVAC', 'Generators', 'Precision Cooling', 'Pumps'],
  },
  {
    id: 'zone-3',
    code: 'ZONE-DEL-02',
    name: 'Delhi NCR Logistics & Hub North',
    region: 'Northern',
    hubCity: 'Gurgaon / Delhi',
    hubState: 'Haryana & Delhi NCR',
    radiusKm: 42,
    postalCodes: '110001 - 122018',
    techniciansCount: 8,
    leadTechnician: 'Amit Verma',
    leadPhone: '+91 98110 55663',
    operatingHours: '24/7 Rapid Emergency',
    targetSlaMinutes: 35,
    onTimeRate: 97.8,
    activeWorkOrders: 5,
    status: 'High Congestion',
    coordinates: { lat: 28.4595, lng: 77.0266 },
    categories: ['Warehousing HVAC', 'Cold Chain', 'Electrical Distribution'],
  },
  {
    id: 'zone-4',
    code: 'ZONE-PNQ-03',
    name: 'Pune Automotive & Manufacturing Cluster',
    region: 'Western',
    hubCity: 'Pune',
    hubState: 'Maharashtra',
    radiusKm: 38,
    postalCodes: '411001 - 411060',
    techniciansCount: 7,
    leadTechnician: 'Vikram Shinde',
    leadPhone: '+91 98220 77884',
    operatingHours: '06:00 - 23:00 Extended',
    targetSlaMinutes: 45,
    onTimeRate: 98.4,
    activeWorkOrders: 4,
    status: 'Operational',
    coordinates: { lat: 18.5204, lng: 73.8567 },
    categories: ['Compressors', 'Assembly Motors', 'Heavy Hydraulics'],
  },
  {
    id: 'zone-5',
    code: 'ZONE-HYD-04',
    name: 'Hyderabad Pharma & Cyberabad Hub',
    region: 'Southern',
    hubCity: 'Hyderabad',
    hubState: 'Telangana',
    radiusKm: 36,
    postalCodes: '500001 - 500090',
    techniciansCount: 6,
    leadTechnician: 'Suresh Naidu',
    leadPhone: '+91 98490 99005',
    operatingHours: '24/7 Rapid Emergency',
    targetSlaMinutes: 40,
    onTimeRate: 98.9,
    activeWorkOrders: 3,
    status: 'Operational',
    coordinates: { lat: 17.385, lng: 78.4867 },
    categories: ['Cold Storage', 'Process Chillers', 'Standby Power'],
  },
  {
    id: 'zone-6',
    code: 'ZONE-MAA-02',
    name: 'Chennai Port & Automotive Corridor',
    region: 'Southern',
    hubCity: 'Chennai',
    hubState: 'Tamil Nadu',
    radiusKm: 30,
    postalCodes: '600001 - 602105',
    techniciansCount: 5,
    leadTechnician: 'Murugan Sundaram',
    leadPhone: '+91 98400 12345',
    operatingHours: '07:00 - 22:00 Standard',
    targetSlaMinutes: 45,
    onTimeRate: 98.1,
    activeWorkOrders: 3,
    status: 'Operational',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    categories: ['Marine HVAC', 'Heavy Motors', 'Refrigerated Bays'],
  },
  {
    id: 'zone-7',
    code: 'ZONE-AMD-01',
    name: 'Ahmedabad Industrial & Chemical Ring',
    region: 'Western',
    hubCity: 'Ahmedabad',
    hubState: 'Gujarat',
    radiusKm: 28,
    postalCodes: '380001 - 382170',
    techniciansCount: 5,
    leadTechnician: 'Hardik Patel',
    leadPhone: '+91 98980 67890',
    operatingHours: '08:00 - 20:00 Standard',
    targetSlaMinutes: 50,
    onTimeRate: 97.4,
    activeWorkOrders: 2,
    status: 'Operational',
    coordinates: { lat: 23.0225, lng: 72.5714 },
    categories: ['Chemical Plants', 'Pumps & Turbines', 'Electrical'],
  },
  {
    id: 'zone-8',
    code: 'ZONE-CCU-01',
    name: 'Kolkata Eastern Logistics Gateway',
    region: 'Eastern',
    hubCity: 'Kolkata',
    hubState: 'West Bengal',
    radiusKm: 26,
    postalCodes: '700001 - 700156',
    techniciansCount: 3,
    leadTechnician: 'Subhash Ghosh',
    leadPhone: '+91 98300 54321',
    operatingHours: '08:00 - 20:00 Standard',
    targetSlaMinutes: 60,
    onTimeRate: 96.5,
    activeWorkOrders: 2,
    status: 'Expanding',
    coordinates: { lat: 22.5726, lng: 88.3639 },
    categories: ['Warehouses', 'Cold Storage', 'Generators'],
  },
];

export default function ServiceAreasPage() {
  const [zones, setZones] = useState<ServiceZone[]>([]);

  useEffect(() => {
    serviceAreasService
      .list()
      .then(setZones)
      .catch(() => setZones([]));
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Selected zone for details drawer
  const [activeZone, setActiveZone] = useState<ServiceZone | null>(null);

  // Add Zone Dialog Form State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneCode, setNewZoneCode] = useState('');
  const [newZoneRegion, setNewZoneRegion] = useState<
    'Western' | 'Northern' | 'Southern' | 'Eastern' | 'Central'
  >('Western');
  const [newZoneCity, setNewZoneCity] = useState('');
  const [newZoneRadius, setNewZoneRadius] = useState('30');
  const [newZonePostal, setNewZonePostal] = useState('');
  const [newZoneLead, setNewZoneLead] = useState('');
  const [newZoneLeadPhone, setNewZoneLeadPhone] = useState('');
  const [newZoneSla, setNewZoneSla] = useState('30');

  // Filtered zones
  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        z.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        z.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        z.hubCity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        z.leadTechnician.toLowerCase().includes(searchQuery.toLowerCase()) ||
        z.postalCodes.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRegion =
        selectedRegion === 'All' || z.region === selectedRegion;

      const matchesStatus =
        selectedStatus === 'All' || z.status === selectedStatus;

      return matchesSearch && matchesRegion && matchesStatus;
    });
  }, [zones, searchQuery, selectedRegion, selectedStatus]);

  // Summary calculations
  const totalTechnicians = useMemo(
    () => zones.reduce((acc, z) => acc + z.techniciansCount, 0),
    [zones]
  );
  const totalActiveJobs = useMemo(
    () => zones.reduce((acc, z) => acc + z.activeWorkOrders, 0),
    [zones]
  );
  const avgSlaAdherence = useMemo(() => {
    const sum = zones.reduce((acc, z) => acc + z.onTimeRate, 0);
    return (sum / zones.length).toFixed(1);
  }, [zones]);

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName || !newZoneCode || !newZoneCity) {
      toast.error('Please enter zone name, code, and hub city.');
      return;
    }

    const created: ServiceZone = {
      id: `zone-${Date.now()}`,
      code: newZoneCode.toUpperCase(),
      name: newZoneName,
      region: newZoneRegion,
      hubCity: newZoneCity,
      hubState: 'Operational Region',
      radiusKm: Number(newZoneRadius) || 30,
      postalCodes: newZonePostal || 'General Metro Cluster',
      techniciansCount: 4,
      leadTechnician: newZoneLead || 'Designated Area Lead',
      leadPhone: newZoneLeadPhone || '+91 98000 00000',
      operatingHours: '24/7 Rapid Emergency',
      targetSlaMinutes: Number(newZoneSla) || 30,
      onTimeRate: 98.5,
      activeWorkOrders: 1,
      status: 'Operational',
      coordinates: { lat: 20.0, lng: 75.0 },
      categories: ['HVAC', 'Electrical', 'Refrigeration'],
    };

    setZones([created, ...zones]);
    setDialogOpen(false);
    toast.success(`Service Zone "${created.name}" created successfully.`);

    // Reset form
    setNewZoneName('');
    setNewZoneCode('');
    setNewZoneCity('');
    setNewZonePostal('');
    setNewZoneLead('');
    setNewZoneLeadPhone('');
  };

  const handleExport = () => {
    const json = JSON.stringify(zones, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fieldops-service-areas-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Territory coverage data exported.');
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Page Title & Action Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Map size={20} />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">
                Service Areas & Operational Territories
              </h1>
            </div>
            <p className="mt-1 text-sm text-(--text-secondary)">
              Manage regional dispatch boundaries, technician coverage clusters,
              and automated rapid-response geo-fencing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ConfirmDialog
              title="Export service zones data?"
              description={`Export ${filteredZones.length} service zone record(s) to a JSON file?`}
              confirmLabel="Export Data"
              confirmVariant="primary"
              onConfirm={handleExport}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download size={14} />}
                >
                  Export Data
                </Button>
              }
            />

            <Drawer open={dialogOpen} onOpenChange={setDialogOpen}>
              <DrawerTrigger asChild>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus size={15} />}
                >
                  Add Service Zone
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Create New Service Zone</DrawerTitle>
                  <DrawerDescription>
                    Define an operational coverage boundary, assign a designated
                    hub, and establish response time thresholds.
                  </DrawerDescription>
                </DrawerHeader>
                <form
                  onSubmit={handleCreateZone}
                  className="flex flex-1 flex-col overflow-hidden"
                >
                  <DrawerBody className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="Zone Code" htmlFor="zoneCode" required>
                        <Input
                          id="zoneCode"
                          placeholder="e.g. ZONE-DEL-03"
                          value={newZoneCode}
                          onChange={(e) => setNewZoneCode(e.target.value)}
                          required
                        />
                      </FormField>
                      <FormField label="Region" htmlFor="zoneRegion" required>
                        <select
                          id="zoneRegion"
                          className="flex h-10 w-full rounded-lg border border-(--border) bg-surface px-3 py-2 text-sm text-(--text-primary) focus:border-primary focus:outline-none"
                          value={newZoneRegion}
                          onChange={(e) =>
                            setNewZoneRegion(
                              e.target.value as ServiceZone['region']
                            )
                          }
                        >
                          <option value="Western">Western Hub</option>
                          <option value="Northern">Northern Hub</option>
                          <option value="Southern">Southern Hub</option>
                          <option value="Eastern">Eastern Hub</option>
                          <option value="Central">Central Hub</option>
                        </select>
                      </FormField>
                    </div>

                    <FormField label="Zone Name" htmlFor="zoneName" required>
                      <Input
                        id="zoneName"
                        placeholder="e.g. Delhi South Logistics Corridor"
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                        required
                      />
                    </FormField>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="Hub City" htmlFor="zoneCity" required>
                        <Input
                          id="zoneCity"
                          placeholder="e.g. New Delhi"
                          value={newZoneCity}
                          onChange={(e) => setNewZoneCity(e.target.value)}
                          required
                        />
                      </FormField>
                      <FormField
                        label="Coverage Radius (km)"
                        htmlFor="zoneRadius"
                      >
                        <Input
                          id="zoneRadius"
                          type="number"
                          placeholder="35"
                          value={newZoneRadius}
                          onChange={(e) => setNewZoneRadius(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <FormField
                      label="Covered Postal PIN Codes"
                      htmlFor="zonePostal"
                    >
                      <Input
                        id="zonePostal"
                        placeholder="e.g. 110020 - 110065"
                        value={newZonePostal}
                        onChange={(e) => setNewZonePostal(e.target.value)}
                      />
                    </FormField>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        label="Area Lead Technician"
                        htmlFor="zoneLead"
                      >
                        <Input
                          id="zoneLead"
                          placeholder="e.g. Rakesh Kumar"
                          value={newZoneLead}
                          onChange={(e) => setNewZoneLead(e.target.value)}
                        />
                      </FormField>
                      <FormField label="Target SLA (Minutes)" htmlFor="zoneSla">
                        <Input
                          id="zoneSla"
                          type="number"
                          placeholder="30"
                          value={newZoneSla}
                          onChange={(e) => setNewZoneSla(e.target.value)}
                        />
                      </FormField>
                    </div>
                  </DrawerBody>
                  <DrawerFooter className="flex-row items-center justify-end gap-2">
                    <DrawerClose asChild>
                      <Button variant="outline" type="button">
                        Cancel
                      </Button>
                    </DrawerClose>
                    <Button variant="primary" type="submit">
                      Save Zone
                    </Button>
                  </DrawerFooter>
                </form>
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        {/* HERO COVERAGE VISUAL SHOWCASE WITH THE MAP IMAGE */}
        <div className="relative overflow-hidden rounded-2xl border border-(--border-subtle) bg-surface shadow-sm">
          {/* Background Map Image with Gradients & Floating Telemetry */}
          <div className="relative h-72 sm:h-80 md:h-96 w-full overflow-hidden bg-slate-900">
            <Image
              src="/service-area-coverage.jpg"
              alt="FieldOps Operational Service Area Coverage Map"
              fill
              unoptimized
              priority
              className="object-cover object-center filter brightness-90 contrast-105"
            />
            {/* Overlay gradient mask for readability */}
            <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/60 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-r from-slate-950/80 via-transparent to-slate-950/40" />

            {/* Top Telemetry Tag */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-lg border border-white/10">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span>LIVE TELEMETRY: ACTIVE FLEET DISPATCH</span>
              </span>
              <span className="hidden sm:inline-flex rounded-full bg-black/40 backdrop-blur-md px-3 py-1 text-xs font-medium text-slate-200 border border-white/10">
                Geo-Fenced Boundaries Synchronized
              </span>
            </div>

            {/* Visual Territory Markers over the map */}
            <div className="absolute top-1/4 left-1/4 hidden md:flex items-center gap-2 rounded-xl bg-slate-900/85 backdrop-blur-md px-3 py-1.5 border border-emerald-500/30 text-white shadow-xl animate-fade-in">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-emerald-400">
                  ZONE-BOM-01
                </p>
                <p className="text-xs font-medium">Mumbai Metro · 10 Techs</p>
              </div>
            </div>

            <div className="absolute top-1/2 left-2/3 hidden md:flex items-center gap-2 rounded-xl bg-slate-900/85 backdrop-blur-md px-3 py-1.5 border border-primary/40 text-white shadow-xl">
              <div className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                  ZONE-BLR-01
                </p>
                <p className="text-xs font-medium">
                  Bengaluru Corridor · 9 Techs
                </p>
              </div>
            </div>

            <div className="absolute top-1/3 right-1/4 hidden lg:flex items-center gap-2 rounded-xl bg-slate-900/85 backdrop-blur-md px-3 py-1.5 border border-amber-500/40 text-white shadow-xl">
              <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-amber-400">
                  ZONE-DEL-02
                </p>
                <p className="text-xs font-medium">Delhi NCR · 8 Techs</p>
              </div>
            </div>

            {/* Bottom Overlay Info Banner */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between text-white">
              <div className="max-w-xl space-y-1 drop-shadow-md">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                    National Geographic Coverage Grid
                  </h2>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                    100% Territory Uptime
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Continuous real-time routing across 8,450 km² of commercial
                  corridors. Integrated GPS tracking auto-routes nearest
                  certified field technicians.
                </p>
              </div>

              {/* Key Quick Stats Pill */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                <div className="rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 px-3.5 py-2 text-center">
                  <p className="text-xs text-slate-400">Covered Area</p>
                  <p className="text-sm sm:text-base font-bold text-white">
                    8,450 km²
                  </p>
                </div>
                <div className="rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 px-3.5 py-2 text-center">
                  <p className="text-xs text-slate-400">Active Techs</p>
                  <p className="text-sm sm:text-base font-bold text-emerald-400">
                    {totalTechnicians} On-Duty
                  </p>
                </div>
                <div className="rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 px-3.5 py-2 text-center">
                  <p className="text-xs text-slate-400">Avg Arrival</p>
                  <p className="text-sm sm:text-base font-bold text-primary">
                    28 Mins
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Executive KPI Cards */}
        <div style={autoGridStyle(200)}>
          <StatCard
            title="Active Service Zones"
            value={String(zones.length)}
            icon={Map}
            change="Across 5 Metros"
            tone="primary"
          />
          <StatCard
            title="Operational Coverage"
            value="8,450 km²"
            icon={Compass}
            change="+320 km² this quarter"
            tone="info"
          />
          <StatCard
            title="Field Workforce"
            value={`${totalTechnicians} Techs`}
            icon={Users}
            change={`${totalActiveJobs} active work orders`}
            tone="success"
          />
          <StatCard
            title="Territory SLA Adherence"
            value={`${avgSlaAdherence}%`}
            icon={ShieldCheck}
            change="Target: > 95%"
            tone="success"
          />
          <StatCard
            title="Avg Dispatch Response"
            value="28 min"
            icon={Clock}
            change="Sub-30m benchmark"
            tone="warning"
          />
          <StatCard
            title="Emergency Radius"
            value="15 km"
            icon={Navigation}
            change="45m rapid commitment"
            tone="info"
          />
        </div>

        {/* Filters, Search & View Controls */}
        <Card className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-tertiary)"
              />
              <Input
                placeholder="Search by zone name, code, hub city, lead tech, or postal codes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>

            {/* Region & Status Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                <Filter size={14} />
                <span className="font-medium">Region:</span>
              </div>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="rounded-lg border border-(--border-subtle) bg-(--bg-subtle) px-2.5 py-1.5 text-xs font-medium text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="All">All Regions ({zones.length})</option>
                <option value="Western">Western Hub</option>
                <option value="Northern">Northern Hub</option>
                <option value="Southern">Southern Hub</option>
                <option value="Eastern">Eastern Hub</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="rounded-lg border border-(--border-subtle) bg-(--bg-subtle) px-2.5 py-1.5 text-xs font-medium text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="All">All Statuses</option>
                <option value="Operational">Operational</option>
                <option value="High Congestion">High Congestion</option>
                <option value="Expanding">Expanding</option>
              </select>

              {/* View Switcher */}
              <div className="flex items-center rounded-lg border border-(--border-subtle) bg-(--bg-subtle) p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`rounded-md p-1.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`rounded-md p-1.5 transition-colors ${
                    viewMode === 'table'
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  }`}
                  title="Table View"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* SERVICE ZONES DISPLAY (GRID OR TABLE) */}
        {filteredZones.length === 0 ? (
          <Card className="py-12 text-center">
            <MapPin
              size={32}
              className="mx-auto text-(--text-tertiary) mb-3 opacity-50"
            />
            <h3 className="text-sm font-semibold text-(--text-primary)">
              No service zones match your filter
            </h3>
            <p className="text-xs text-(--text-secondary) mt-1">
              Try resetting your search query or region filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery('');
                setSelectedRegion('All');
                setSelectedStatus('All');
              }}
            >
              Reset Filters
            </Button>
          </Card>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredZones.map((zone) => (
              <Card
                key={zone.id}
                className="group relative flex flex-col justify-between p-5 transition-all hover:border-primary/50 hover:shadow-xs"
              >
                <div className="space-y-3.5">
                  {/* Header & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {zone.code}
                        </span>
                        <Badge
                          variant={
                            zone.status === 'Operational'
                              ? 'success'
                              : zone.status === 'High Congestion'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {zone.status}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-(--text-primary) group-hover:text-primary transition-colors">
                        {zone.name}
                      </h3>
                    </div>
                  </div>

                  {/* Hub Location & Radius */}
                  <div className="space-y-2 rounded-xl border border-(--border-subtle) bg-(--bg-subtle) p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-(--text-secondary)">
                        Hub Location
                      </span>
                      <span className="font-semibold text-(--text-primary)">
                        {zone.hubCity}, {zone.hubState}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-(--text-secondary)">
                        Coverage Radius
                      </span>
                      <span className="font-medium text-(--text-primary)">
                        {zone.radiusKm} km radius
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-(--text-secondary)">
                        PIN Ranges
                      </span>
                      <span className="font-mono text-2xs text-(--text-primary)">
                        {zone.postalCodes}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-(--text-secondary)">
                        Operating Mode
                      </span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {zone.operatingHours}
                      </span>
                    </div>
                  </div>

                  {/* Metrics & Workforce */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-(--bg-subtle) p-2">
                      <p className="text-2xs text-(--text-secondary)">
                        Technicians
                      </p>
                      <p className="text-sm font-bold text-(--text-primary)">
                        {zone.techniciansCount}
                      </p>
                    </div>
                    <div className="rounded-lg bg-(--bg-subtle) p-2">
                      <p className="text-2xs text-(--text-secondary)">
                        SLA Adherence
                      </p>
                      <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {zone.onTimeRate}%
                      </p>
                    </div>
                    <div className="rounded-lg bg-(--bg-subtle) p-2">
                      <p className="text-2xs text-(--text-secondary)">
                        Active Jobs
                      </p>
                      <p className="text-sm font-bold text-primary">
                        {zone.activeWorkOrders}
                      </p>
                    </div>
                  </div>

                  {/* Category tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {zone.categories.slice(0, 3).map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-(--border-subtle) px-2 py-0.5 text-2xs font-medium text-(--text-secondary)"
                      >
                        {cat}
                      </span>
                    ))}
                    {zone.categories.length > 3 && (
                      <span className="rounded-md bg-(--border-subtle) px-1.5 py-0.5 text-2xs text-(--text-tertiary)">
                        +{zone.categories.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-(--border-subtle) pt-3 text-xs">
                  <div className="flex items-center gap-1.5 text-(--text-secondary)">
                    <Users size={13} />
                    <span className="truncate max-w-[120px]">
                      {zone.leadTechnician}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveZone(zone)}
                    rightIcon={<Eye size={13} />}
                  >
                    Zone Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-(--border-subtle) bg-(--bg-subtle)/50 font-semibold text-(--text-secondary)">
                  <tr>
                    <th className="px-4 py-3">Code / Zone</th>
                    <th className="px-4 py-3">Hub & Region</th>
                    <th className="px-4 py-3">Radius & PINs</th>
                    <th className="px-4 py-3">Workforce</th>
                    <th className="px-4 py-3">Target SLA</th>
                    <th className="px-4 py-3">SLA Adherence</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-subtle)">
                  {filteredZones.map((zone) => (
                    <tr
                      key={zone.id}
                      className="hover:bg-(--bg-subtle)/30 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-mono font-bold text-primary">
                          {zone.code}
                        </p>
                        <p className="font-semibold text-(--text-primary)">
                          {zone.name}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-(--text-secondary)">
                        <p className="font-medium text-(--text-primary)">
                          {zone.hubCity}
                        </p>
                        <p className="text-2xs">{zone.region} Hub</p>
                      </td>
                      <td className="px-4 py-3.5 text-(--text-secondary)">
                        <p className="font-medium">{zone.radiusKm} km radius</p>
                        <p className="font-mono text-2xs">{zone.postalCodes}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-(--text-primary)">
                          {zone.techniciansCount} Techs
                        </p>
                        <p className="text-2xs text-(--text-secondary)">
                          Lead: {zone.leadTechnician}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-(--text-primary)">
                        &lt; {zone.targetSlaMinutes} mins
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {zone.onTimeRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            zone.status === 'Operational'
                              ? 'success'
                              : zone.status === 'High Congestion'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {zone.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveZone(zone)}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* DISPATCH POLICIES & GEOFENCING RULES SECTION */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-(--text-primary)">
              Territory Dispatch Policies & Geofence Rules
            </h2>
            <p className="text-xs text-(--text-secondary)">
              Algorithmic routing parameters governed by response zones and
              technician availability
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="space-y-2 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Navigation size={18} />
              </div>
              <h3 className="text-sm font-bold text-(--text-primary)">
                Dynamic GPS Proximity
              </h3>
              <p className="text-xs text-(--text-secondary)">
                High-priority and critical service calls automatically route to
                the closest certified technician within a 15 km drive radius.
              </p>
            </Card>

            <Card className="space-y-2 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <AlertTriangle size={18} />
              </div>
              <h3 className="text-sm font-bold text-(--text-primary)">
                Cross-Zone Overflow Balancing
              </h3>
              <p className="text-xs text-(--text-secondary)">
                When any territory hits &gt; 80% workforce utilization, excess
                tickets automatically trigger standby technicians in adjacent
                sister zones.
              </p>
            </Card>

            <Card className="space-y-2 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={18} />
              </div>
              <h3 className="text-sm font-bold text-(--text-primary)">
                Geofenced On-Site Verification
              </h3>
              <p className="text-xs text-(--text-secondary)">
                Technicians automatically check into work orders upon entering a
                50m radius of the facility loading bay, confirming SLA clock
                stop.
              </p>
            </Card>

            <Card className="space-y-2 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Clock size={18} />
              </div>
              <h3 className="text-sm font-bold text-(--text-primary)">
                24/7 Nocturnal Rapid Fleet
              </h3>
              <p className="text-xs text-(--text-secondary)">
                Dedicated on-call nocturnal teams patrol designated high-density
                industrial corridors for emergency pharmaceutical and cold-chain
                response.
              </p>
            </Card>
          </div>
        </div>

        {/* DETAILED ZONE INSPECTION DRAWER */}
        <Drawer
          open={Boolean(activeZone)}
          onOpenChange={(open) => !open && setActiveZone(null)}
        >
          <DrawerContent className="max-w-xl">
            <DrawerHeader>
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-primary">
                    {activeZone?.code}
                  </span>
                  <DrawerTitle>{activeZone?.name}</DrawerTitle>
                  <DrawerDescription>
                    {activeZone?.hubCity}, {activeZone?.hubState} ·{' '}
                    {activeZone?.region} Operational Hub
                  </DrawerDescription>
                </div>
                <Badge
                  variant={
                    activeZone?.status === 'Operational'
                      ? 'success'
                      : activeZone?.status === 'High Congestion'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {activeZone?.status}
                </Badge>
              </div>
            </DrawerHeader>

            {activeZone && (
              <DrawerBody className="space-y-5">
                {/* Zone Metrics Banner */}
                <div className="grid grid-cols-3 gap-3 rounded-xl border border-(--border-subtle) bg-(--bg-subtle) p-3 text-center">
                  <div>
                    <p className="text-2xs text-(--text-secondary)">
                      Target SLA
                    </p>
                    <p className="text-sm font-bold text-primary">
                      &lt; {activeZone.targetSlaMinutes} min
                    </p>
                  </div>
                  <div>
                    <p className="text-2xs text-(--text-secondary)">
                      On-Time Rate
                    </p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {activeZone.onTimeRate}%
                    </p>
                  </div>
                  <div>
                    <p className="text-2xs text-(--text-secondary)">
                      Active Jobs
                    </p>
                    <p className="text-sm font-bold text-(--text-primary)">
                      {activeZone.activeWorkOrders}
                    </p>
                  </div>
                </div>

                {/* Geographic Coverage Details */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                    Territory Specifications
                  </h4>
                  <div className="space-y-2 rounded-xl border border-(--border-subtle) p-3.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-(--text-secondary)">
                        Operational Radius
                      </span>
                      <span className="font-medium text-(--text-primary)">
                        {activeZone.radiusKm} km radius from Central Hub
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-(--text-secondary)">
                        Postal PIN Roster
                      </span>
                      <span className="font-mono text-2xs text-(--text-primary)">
                        {activeZone.postalCodes}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-(--text-secondary)">
                        Operating Shift
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {activeZone.operatingHours}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-(--text-secondary)">
                        GPS Coordinates
                      </span>
                      <span className="font-mono text-2xs text-(--text-secondary)">
                        {activeZone.coordinates.lat}° N,{' '}
                        {activeZone.coordinates.lng}° E
                      </span>
                    </div>
                  </div>
                </div>

                {/* Area Workforce & Contacts */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                    Field Leadership & Contacts
                  </h4>
                  <div className="rounded-xl border border-(--border-subtle) p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-(--text-primary)">
                          {activeZone.leadTechnician}
                        </p>
                        <p className="text-2xs text-(--text-secondary)">
                          Designated Zone Commander
                        </p>
                      </div>
                      <a
                        href={`tel:${activeZone.leadPhone}`}
                        className="flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                      >
                        <Phone size={12} /> {activeZone.leadPhone}
                      </a>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-(--border-subtle)">
                      <span className="text-(--text-secondary)">
                        Active On-Duty Fleet
                      </span>
                      <span className="font-bold text-(--text-primary)">
                        {activeZone.techniciansCount} Certified Technicians
                      </span>
                    </div>
                  </div>
                </div>

                {/* Supported Service Equipment Categories */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                    Certified Equipment Categories
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeZone.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-lg border border-(--border-subtle) bg-(--bg-subtle) px-3 py-1.5 text-xs font-medium text-(--text-primary)"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Emergency Dispatch Action */}
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs space-y-2">
                  <p className="font-bold text-primary">
                    Need urgent dispatch in this zone?
                  </p>
                  <p className="text-(--text-secondary)">
                    Authorized dispatchers can trigger emergency priority
                    broadcast to all available technicians in {activeZone.code}.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full mt-1"
                    leftIcon={<Truck size={14} />}
                    onClick={() => {
                      toast.success(
                        `Priority broadcast triggered for ${activeZone.code}`
                      );
                    }}
                  >
                    Trigger Zone Dispatch Broadcast
                  </Button>
                </div>
              </DrawerBody>
            )}
          </DrawerContent>
        </Drawer>
      </div>
    </PageContainer>
  );
}
