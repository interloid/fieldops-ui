'use client';

import { useMemo, useState } from 'react';
import {
    Activity,
    Blocks,
    CheckCircle2,
    Plus,
    RefreshCw,
    Send,
    Settings2,
    Trash2,
    Webhook,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';

import {
    type ConnectorCategory,
    type IntegrationConnector,
    useIntegrationsStore,
} from '../store/integrations-store';

export function IntegrationsView() {
    const mounted = useMounted();
    const connectors = useIntegrationsStore((s) => s.connectors);
    const webhooks = useIntegrationsStore((s) => s.webhooks);
    const configureConnector = useIntegrationsStore((s) => s.configureConnector);
    const disconnectConnector = useIntegrationsStore((s) => s.disconnectConnector);
    const syncConnectorNow = useIntegrationsStore((s) => s.syncConnectorNow);
    const addWebhook = useIntegrationsStore((s) => s.addWebhook);
    const toggleWebhook = useIntegrationsStore((s) => s.toggleWebhook);
    const testWebhook = useIntegrationsStore((s) => s.testWebhook);
    const removeWebhook = useIntegrationsStore((s) => s.removeWebhook);

    const [catFilter, setCatFilter] = useState<'ALL' | ConnectorCategory>('ALL');
    const [configTarget, setConfigTarget] = useState<IntegrationConnector | null>(null);
    const [endpointUrl, setEndpointUrl] = useState('');
    const [syncInterval, setSyncInterval] = useState(15);

    const [openWebhook, setOpenWebhook] = useState(false);
    const [whForm, setWhForm] = useState({
        name: '',
        url: '',
        events: 'work_order.created, work_order.completed, sla.breached',
    });

    const stats = useMemo(() => {
        const connected = connectors.filter((c) => c.status === 'Connected').length;
        const totalSynced = connectors.reduce((s, c) => s + c.recordsSynced, 0);
        const activeWebhooks = webhooks.filter((w) => w.active).length;
        return {
            connected,
            available: connectors.length,
            totalSynced,
            activeWebhooks,
        };
    }, [connectors, webhooks]);

    const visibleConnectors = useMemo(
        () =>
            catFilter === 'ALL'
                ? connectors
                : connectors.filter((c) => c.category === catFilter),
        [connectors, catFilter],
    );

    const handleSaveConfig = (e: React.FormEvent) => {
        e.preventDefault();
        if (!configTarget || !endpointUrl.trim()) return;
        configureConnector(configTarget.id, endpointUrl.trim(), Number(syncInterval));
        toast.success(
            'Connector configured',
            { description: `${configTarget.name} is connected and syncing.` },
        );
        setConfigTarget(null);
    };

    const handleAddWebhook = (e: React.FormEvent) => {
        e.preventDefault();
        if (!whForm.name.trim() || !whForm.url.trim()) return;
        addWebhook({
            name: whForm.name,
            url: whForm.url,
            events: whForm.events
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
        });
        toast.success('Webhook endpoint created');
        setWhForm({
            name: '',
            url: '',
            events: 'work_order.created, work_order.completed, sla.breached',
        });
        setOpenWebhook(false);
    };

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(230)} className="grid gap-4">
                <StatCard
                    title="Connected Apps"
                    value={`${stats.connected}/${stats.available}`}
                    change="Healthy"
                    icon={Blocks}
                    tone="primary"
                    chartData={[2, 3, 3, 4, 4, 4, stats.connected]}
                />
                <StatCard
                    title="Records Synced"
                    value={stats.totalSynced.toLocaleString('en-US')}
                    change="Last 30 days"
                    icon={Activity}
                    tone="success"
                    chartData={[4200, 5800, 6900, 7400, 8900, 9600, stats.totalSynced]}
                />
                <StatCard
                    title="Active Webhooks"
                    value={String(stats.activeWebhooks)}
                    change="99.9% 200 OK"
                    icon={Webhook}
                    tone="info"
                    chartData={[1, 1, 2, 2, 2, 2, stats.activeWebhooks]}
                />
                <StatCard
                    title="API Status"
                    value="Operational"
                    change="REST v2"
                    icon={CheckCircle2}
                    tone="success"
                    showChart={false}
                />
            </div>

            <Tabs defaultValue="connectors">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="connectors">
                            ERP, CRM & Telematics ({connectors.length})
                        </TabsTrigger>
                        <TabsTrigger value="webhooks">
                            Outgoing Webhooks ({webhooks.length})
                        </TabsTrigger>
                    </TabsList>

                    <Drawer open={openWebhook} onOpenChange={setOpenWebhook}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                Add Webhook
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-md sm:max-w-md">
                            <DrawerHeader>
                                <DrawerTitle>Register Outgoing Webhook</DrawerTitle>
                                <DrawerDescription>
                                    Receive signed JSON event payloads whenever FieldOps records change.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleAddWebhook} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <FormField label="Endpoint Name" required>
                                    <Input
                                        required
                                        placeholder="e.g. Data Warehouse Event Sink"
                                        value={whForm.name}
                                        onChange={(e) =>
                                            setWhForm({ ...whForm, name: e.target.value })
                                        }
                                    />
                                </FormField>
                                <FormField label="Payload URL" required>
                                    <Input
                                        required
                                        type="url"
                                        placeholder="https://api.yourdomain.com/webhooks/fieldops"
                                        value={whForm.url}
                                        onChange={(e) =>
                                            setWhForm({ ...whForm, url: e.target.value })
                                        }
                                    />
                                </FormField>
                                <FormField label="Subscribed Events" hint="Comma-separated event keys">
                                    <Input
                                        value={whForm.events}
                                        onChange={(e) =>
                                            setWhForm({ ...whForm, events: e.target.value })
                                        }
                                    />
                                </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenWebhook(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Register Webhook</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                </div>

                <TabsContent value="connectors" className="mt-4 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {(['ALL', 'ERP & Accounting', 'CRM', 'Telematics & GPS', 'Messaging'] as const).map(
                            (cat) => (
                                <Button
                                    key={cat}
                                    size="sm"
                                    variant={catFilter === cat ? 'primary' : 'outline'}
                                    onClick={() => setCatFilter(cat)}
                                >
                                    {cat === 'ALL' ? 'All Categories' : cat}
                                </Button>
                            ),
                        )}
                    </div>

                    <div style={autoGridStyle(300)} className="grid gap-4">
                        {visibleConnectors.map((conn) => (
                            <Card key={conn.id} hover className="flex flex-col justify-between gap-4 p-5">
                                <div className="space-y-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <Badge variant="neutral" className="mb-1.5">
                                                {conn.category}
                                            </Badge>
                                            <h4 className="text-base font-semibold text-(--text-primary)">
                                                {conn.name}
                                            </h4>
                                        </div>
                                        <Badge
                                            dot
                                            variant={
                                                conn.status === 'Connected' ? 'success' : 'neutral'
                                            }
                                        >
                                            {conn.status}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-(--text-secondary)">
                                        {conn.description}
                                    </p>
                                    {conn.status === 'Connected' && (
                                        <div className="rounded-xl bg-(--surface-muted) p-2.5 text-xs text-(--text-secondary) space-y-1">
                                            <div className="flex justify-between">
                                                <span>Last sync</span>
                                                <strong className="text-(--text-primary)">
                                                    {conn.lastSyncedAt}
                                                </strong>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Records synced</span>
                                                <strong className="text-(--text-primary)">
                                                    {conn.recordsSynced.toLocaleString('en-US')}
                                                </strong>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-(--border-subtle) pt-3">
                                    {conn.status === 'Connected' ? (
                                        <>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                leftIcon={<RefreshCw size={13} />}
                                                onClick={() => {
                                                    syncConnectorNow(conn.id);
                                                    toast.success(
                                                        'Sync completed',
                                                        { description: `${conn.name} pulled latest updates.` },
                                                    );
                                                }}
                                            >
                                                Sync Now
                                            </Button>
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setConfigTarget(conn);
                                                        setEndpointUrl(conn.endpointUrl);
                                                        setSyncInterval(conn.syncIntervalMin);
                                                    }}
                                                >
                                                    <Settings2 size={14} />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        disconnectConnector(conn.id);
                                                        toast.info(`${conn.name} disconnected`);
                                                    }}
                                                >
                                                    Disconnect
                                                </Button>
                                            </div>
                                        </>
                                    ) : (
                                        <Button
                                            size="sm"
                                            fullWidth
                                            leftIcon={<Settings2 size={14} />}
                                            onClick={() => {
                                                setConfigTarget(conn);
                                                setEndpointUrl(
                                                    conn.endpointUrl ||
                                                        `https://api.${conn.name.toLowerCase().replace(/\s+/g, '')}.com/v1`,
                                                );
                                                setSyncInterval(conn.syncIntervalMin);
                                            }}
                                        >
                                            Connect Integration
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="webhooks" className="mt-4 space-y-3">
                    {webhooks.map((wh) => (
                        <Card key={wh.id} className="p-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="min-w-0 flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="font-semibold text-(--text-primary)">
                                            {wh.name}
                                        </h4>
                                        <Badge variant={wh.active ? 'success' : 'neutral'}>
                                            {wh.active ? 'Active' : 'Paused'}
                                        </Badge>
                                        {wh.lastDeliveryStatus && (
                                            <Badge variant="primary">{wh.lastDeliveryStatus}</Badge>
                                        )}
                                    </div>
                                    <p className="truncate font-mono text-xs text-(--text-secondary)">
                                        {wh.url} · Secret: {wh.secret}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {wh.events.map((ev) => (
                                            <Badge key={ev} variant="neutral">
                                                {ev}
                                            </Badge>
                                        ))}
                                    </div>
                                    {wh.lastTriggeredAt && (
                                        <p className="text-[11px] text-(--text-muted)">
                                            Last delivery: {wh.lastTriggeredAt}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Switch
                                        checked={wh.active}
                                        onCheckedChange={() => toggleWebhook(wh.id)}
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<Send size={13} />}
                                        onClick={() => {
                                            testWebhook(wh.id);
                                            toast.success(
                                                'Test payload delivered',
                                                { description: `${wh.name} returned 200 OK.` },
                                            );
                                        }}
                                    >
                                        Test Ping
                                    </Button>
                                    <ConfirmDialog
                                        title={`Delete webhook "${wh.name}"?`}
                                        description="Outgoing event deliveries to this URL will stop immediately."
                                        confirmLabel="Delete Webhook"
                                        onConfirm={() => {
                                            removeWebhook(wh.id);
                                            toast.success('Webhook removed');
                                        }}
                                        trigger={
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                aria-label="Delete webhook"
                                            >
                                                <Trash2 size={14} />
                                            </Button>
                                        }
                                    />
                                </div>
                            </div>
                        </Card>
                    ))}
                </TabsContent>
            </Tabs>

            <Drawer
                open={Boolean(configTarget)}
                onOpenChange={(open) => {
                    if (!open) setConfigTarget(null);
                }}
            >
                <DrawerContent className="max-w-md sm:max-w-md">
                    {configTarget && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>Configure {configTarget.name}</DrawerTitle>
                                <DrawerDescription>
                                    {configTarget.description}
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleSaveConfig} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                    <FormField label="API Endpoint / Tenant URL" required>
                                        <Input
                                            required
                                            value={endpointUrl}
                                            onChange={(e) => setEndpointUrl(e.target.value)}
                                        />
                                    </FormField>
                                    <FormField label="Sync Interval (minutes)" required>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={1440}
                                            value={syncInterval}
                                            onChange={(e) => setSyncInterval(Number(e.target.value))}
                                        />
                                    </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setConfigTarget(null)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Save & Connect</Button>
                                </DrawerFooter>
                            </form>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
