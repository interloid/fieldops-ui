'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    Award,
    CheckCircle2,
    Eye,
    Plus,
    RefreshCw,
    ShieldCheck,
    Trash2,
    Users,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { technicianSeed } from '@/features/technicians/data/technicians';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';
import { useSkillsStore } from '@/store/skills-store';
import { useTechniciansStore } from '@/store/technicians-store';

import {
    type CertificationRecord,
    type CertificationStatus,
    type ProficiencyLevel,
    type SkillCatalogItem,
    useSkillsCertificationsStore,
} from '../store/skills-certifications-store';

const CERT_STATUS_VARIANT: Record<CertificationStatus, BadgeVariant> = {
    Valid: 'success',
    'Expiring Soon': 'warning',
    Expired: 'danger',
};

const LEVEL_STYLE: Record<ProficiencyLevel, string> = {
    Beginner: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25',
    Intermediate: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
    Expert: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
};

const LEVEL_CYCLE: (ProficiencyLevel | null)[] = [
    null,
    'Beginner',
    'Intermediate',
    'Expert',
];

export function SkillsCertificationsView() {
    const mounted = useMounted();
    const storeTechnicians = useTechniciansStore((s) => s.items);
    const technicians =
        storeTechnicians.length > 0 ? storeTechnicians : technicianSeed;

    const certifications = useSkillsCertificationsStore((s) => s.certifications);
    const catalog = useSkillsCertificationsStore((s) => s.catalog);
    const matrix = useSkillsCertificationsStore((s) => s.matrix);
    const addCertification = useSkillsCertificationsStore((s) => s.addCertification);
    const renewCertification = useSkillsCertificationsStore((s) => s.renewCertification);
    const removeCertification = useSkillsCertificationsStore((s) => s.removeCertification);
    const addCatalogSkill = useSkillsCertificationsStore((s) => s.addCatalogSkill);
    const removeCatalogSkill = useSkillsCertificationsStore((s) => s.removeCatalogSkill);
    const setTechnicianSkillLevel = useSkillsCertificationsStore(
        (s) => s.setTechnicianSkillLevel,
    );
    const addGlobalSkill = useSkillsStore((s) => s.add);

    const [selectedCert, setSelectedCert] = useState<CertificationRecord | null>(null);
    const [addCertOpen, setAddCertOpen] = useState(false);
    const [addSkillOpen, setAddSkillOpen] = useState(false);

    const [certForm, setCertForm] = useState({
        technicianName: technicians[0]?.name ?? 'Arjun Mehta',
        title: '',
        issuingBody: '',
        certificateNo: '',
        category: 'Safety' as CertificationRecord['category'],
        issuedDate: '2026-01-15',
        expiryDate: '2028-01-15',
        notes: '',
    });

    const [skillForm, setSkillForm] = useState({
        name: '',
        category: 'HVAC' as SkillCatalogItem['category'],
        description: '',
        requiredCert: '',
    });

    const stats = useMemo(() => {
        const valid = certifications.filter((c) => c.status === 'Valid').length;
        const expiring = certifications.filter(
            (c) => c.status === 'Expiring Soon',
        ).length;
        const expired = certifications.filter(
            (c) => c.status === 'Expired',
        ).length;
        const compliance =
            certifications.length > 0
                ? Math.round((valid / certifications.length) * 100)
                : 100;
        return {
            totalSkills: catalog.length,
            activeCerts: valid,
            attentionNeeded: expiring + expired,
            compliance,
        };
    }, [certifications, catalog.length]);

    const columns: ColumnDef<CertificationRecord>[] = useMemo(
        () => [
            {
                accessorKey: 'technicianName',
                header: 'Technician',
                meta: { filterVariant: 'text', filterLabel: 'Technician' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.technicianName}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.technicianId}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'title',
                header: 'Certification',
                meta: { filterVariant: 'text', filterLabel: 'Certification' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-medium text-(--text-primary)">
                            {row.original.title}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.issuingBody} · #{row.original.certificateNo}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'category',
                header: 'Category',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Category',
                    filterOptions: ['Safety', 'HVAC', 'Electrical', 'Compliance', 'Mechanical'],
                },
                cell: ({ getValue }) => (
                    <Badge variant="neutral">{getValue<string>()}</Badge>
                ),
            },
            {
                accessorKey: 'expiryDate',
                header: 'Expires',
                cell: ({ getValue }) => (
                    <span className="text-sm text-(--text-secondary)">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Valid', 'Expiring Soon', 'Expired'],
                },
                cell: ({ getValue }) => {
                    const s = getValue<CertificationStatus>();
                    return (
                        <Badge dot variant={CERT_STATUS_VARIANT[s]}>
                            {s}
                        </Badge>
                    );
                },
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Inspect certification"
                            onClick={() => setSelectedCert(row.original)}
                        >
                            <Eye size={14} />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Renew 2 years"
                            onClick={() => {
                                const next = new Date();
                                next.setFullYear(next.getFullYear() + 2);
                                const iso = next.toISOString().slice(0, 10);
                                renewCertification(row.original.id, iso);
                                toast.success(
                                    'Certification renewed',
                                    { description: `${row.original.title} extended to ${iso}.` },
                                );
                            }}
                        >
                            <RefreshCw size={14} />
                        </Button>
                    </div>
                ),
            },
        ],
        [renewCertification],
    );

    const handleAddCert = (e: React.FormEvent) => {
        e.preventDefault();
        if (!certForm.title.trim() || !certForm.issuingBody.trim()) return;
        const tech = technicians.find((t) => t.name === certForm.technicianName);
        addCertification({
            technicianName: certForm.technicianName,
            technicianId: tech?.id ?? 'T-00',
            title: certForm.title.trim(),
            issuingBody: certForm.issuingBody.trim(),
            certificateNo:
                certForm.certificateNo.trim() ||
                `CERT-${Math.floor(10000 + Math.random() * 89999)}`,
            category: certForm.category,
            issuedDate: certForm.issuedDate,
            expiryDate: certForm.expiryDate,
            notes: certForm.notes.trim() || undefined,
        });
        toast.success('Certification added', { description: `${certForm.title} recorded for ${certForm.technicianName}.` });
        setCertForm((f) => ({ ...f, title: '', issuingBody: '', certificateNo: '', notes: '' }));
        setAddCertOpen(false);
    };

    const handleAddSkill = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!skillForm.name.trim()) return;
        addCatalogSkill({
            name: skillForm.name.trim(),
            category: skillForm.category,
            description: skillForm.description.trim() || 'Field service technical competency',
            requiredCert: skillForm.requiredCert.trim() || undefined,
        });
        try {
            await addGlobalSkill(skillForm.name.trim());
        } catch {
            // Backend optional
        }
        toast.success('Skill added', { description: `${skillForm.name} added to catalog.` });
        setSkillForm({ name: '', category: 'HVAC', description: '', requiredCert: '' });
        setAddSkillOpen(false);
    };

    const cycleLevel = (techName: string, skillName: string, current?: ProficiencyLevel) => {
        const idx = LEVEL_CYCLE.indexOf(current ?? null);
        const next = LEVEL_CYCLE[(idx + 1) % LEVEL_CYCLE.length];
        setTechnicianSkillLevel(techName, skillName, next);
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
                    title="Catalog Skills"
                    value={String(stats.totalSkills)}
                    change="+2 this quarter"
                    icon={Award}
                    tone="primary"
                    chartData={[4, 5, 5, 6, 6, 7, stats.totalSkills]}
                />
                <StatCard
                    title="Active Accreditations"
                    value={String(stats.activeCerts)}
                    change={`${stats.compliance}% compliant`}
                    icon={ShieldCheck}
                    tone="success"
                    chartData={[3, 4, 4, 4, 5, 4, stats.activeCerts]}
                />
                <StatCard
                    title="Renewals & Expired"
                    value={String(stats.attentionNeeded)}
                    change={stats.attentionNeeded > 0 ? '-1 pending' : '0 overdue'}
                    icon={AlertTriangle}
                    tone={stats.attentionNeeded > 0 ? 'warning' : 'success'}
                    chartData={[3, 3, 2, 2, 2, 2, stats.attentionNeeded]}
                />
                <StatCard
                    title="Verified Technicians"
                    value={String(technicians.length)}
                    change="100% mapped"
                    icon={Users}
                    tone="info"
                    chartData={[4, 5, 5, 6, 6, 6, technicians.length]}
                />
            </div>

            <Tabs defaultValue="certifications">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="certifications">
                            Certifications ({certifications.length})
                        </TabsTrigger>
                        <TabsTrigger value="matrix">Skill Matrix</TabsTrigger>
                        <TabsTrigger value="catalog">
                            Skill Catalog ({catalog.length})
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex items-center gap-2">
                        <Drawer open={addSkillOpen} onOpenChange={setAddSkillOpen}>
                            <DrawerTrigger asChild>
                                <Button variant="outline" size="sm" leftIcon={<Plus size={15} />}>
                                    Add Skill
                                </Button>
                            </DrawerTrigger>
                            <DrawerContent>
                                <DrawerHeader>
                                    <DrawerTitle>Add Catalog Skill</DrawerTitle>
                                    <DrawerDescription>
                                        Define a technical competency for technician matching and dispatch.
                                    </DrawerDescription>
                                </DrawerHeader>
                                <form onSubmit={handleAddSkill} className="flex flex-1 flex-col overflow-hidden">
                                    <DrawerBody className="space-y-4">
                                    <FormField label="Skill Name" required>
                                        <Input
                                            required
                                            placeholder="e.g. Cryogenic Refrigeration"
                                            value={skillForm.name}
                                            onChange={(e) =>
                                                setSkillForm({ ...skillForm, name: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Category" required>
                                        <Select
                                            value={skillForm.category}
                                            onValueChange={(v) =>
                                                setSkillForm({
                                                    ...skillForm,
                                                    category: v as SkillCatalogItem['category'],
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['HVAC', 'Electrical', 'Plumbing', 'Mechanical', 'Safety', 'IT & Networking'] as const).map(
                                                    (cat) => (
                                                        <SelectItem key={cat} value={cat}>
                                                            {cat}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Description">
                                        <Textarea
                                            rows={2}
                                            placeholder="Scope of work and equipment covered..."
                                            value={skillForm.description}
                                            onChange={(e) =>
                                                setSkillForm({ ...skillForm, description: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <FormField label="Required Certification">
                                        <Input
                                            placeholder="e.g. EPA Section 608"
                                            value={skillForm.requiredCert}
                                            onChange={(e) =>
                                                setSkillForm({ ...skillForm, requiredCert: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    </DrawerBody>
                                    <DrawerFooter className="flex-row items-center justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => setAddSkillOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit">Create Skill</Button>
                                    </DrawerFooter>
                                </form>
                            </DrawerContent>
                        </Drawer>

                        <Drawer open={addCertOpen} onOpenChange={setAddCertOpen}>
                            <DrawerTrigger asChild>
                                <Button size="sm" leftIcon={<Plus size={15} />}>
                                    Add Certification
                                </Button>
                            </DrawerTrigger>
                            <DrawerContent>
                                <DrawerHeader>
                                    <DrawerTitle>Record Certification</DrawerTitle>
                                    <DrawerDescription>
                                        Log an accreditation or safety license for compliance tracking.
                                    </DrawerDescription>
                                </DrawerHeader>
                                <form onSubmit={handleAddCert} className="flex flex-1 flex-col overflow-hidden">
                                    <DrawerBody className="space-y-4">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <FormField label="Technician" required>
                                            <Select
                                                value={certForm.technicianName}
                                                onValueChange={(v) =>
                                                    setCertForm({ ...certForm, technicianName: v })
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {technicians.map((t) => (
                                                        <SelectItem key={t.id} value={t.name}>
                                                            {t.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormField>
                                        <FormField label="Category" required>
                                            <Select
                                                value={certForm.category}
                                                onValueChange={(v) =>
                                                    setCertForm({
                                                        ...certForm,
                                                        category: v as CertificationRecord['category'],
                                                    })
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {(['Safety', 'HVAC', 'Electrical', 'Compliance', 'Mechanical'] as const).map(
                                                        (cat) => (
                                                            <SelectItem key={cat} value={cat}>
                                                                {cat}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </FormField>
                                    </div>
                                    <FormField label="Certification Title" required>
                                        <Input
                                            required
                                            placeholder="e.g. EPA 608 Universal"
                                            value={certForm.title}
                                            onChange={(e) =>
                                                setCertForm({ ...certForm, title: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <FormField label="Issuing Body" required>
                                            <Input
                                                required
                                                placeholder="e.g. OSHA"
                                                value={certForm.issuingBody}
                                                onChange={(e) =>
                                                    setCertForm({ ...certForm, issuingBody: e.target.value })
                                                }
                                            />
                                        </FormField>
                                        <FormField label="Certificate Number">
                                            <Input
                                                placeholder="e.g. LIC-98210"
                                                value={certForm.certificateNo}
                                                onChange={(e) =>
                                                    setCertForm({ ...certForm, certificateNo: e.target.value })
                                                }
                                            />
                                        </FormField>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <FormField label="Issue Date" required>
                                            <Input
                                                type="date"
                                                required
                                                value={certForm.issuedDate}
                                                onChange={(e) =>
                                                    setCertForm({ ...certForm, issuedDate: e.target.value })
                                                }
                                            />
                                        </FormField>
                                        <FormField label="Expiry Date" required>
                                            <Input
                                                type="date"
                                                required
                                                value={certForm.expiryDate}
                                                onChange={(e) =>
                                                    setCertForm({ ...certForm, expiryDate: e.target.value })
                                                }
                                            />
                                        </FormField>
                                    </div>
                                    <FormField label="Notes">
                                        <Textarea
                                            rows={2}
                                            placeholder="Compliance scope or renewal reminders..."
                                            value={certForm.notes}
                                            onChange={(e) =>
                                                setCertForm({ ...certForm, notes: e.target.value })
                                            }
                                        />
                                    </FormField>
                                    </DrawerBody>
                                    <DrawerFooter className="flex-row items-center justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => setAddCertOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit">Save Certification</Button>
                                    </DrawerFooter>
                                </form>
                            </DrawerContent>
                        </Drawer>
                    </div>
                </div>

                <TabsContent value="certifications" className="mt-4">
                    <DataTable
                        columns={columns}
                        data={certifications}
                        searchPlaceholder="Search certifications, technicians, license #..."
                        recordLabel="certifications"
                        exportFileName="fieldops-certifications"
                    />
                </TabsContent>

                <TabsContent value="matrix" className="mt-4">
                    <Card className="overflow-hidden p-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--border-subtle) px-5 py-4">
                            <div>
                                <h3 className="text-sm font-semibold text-(--text-primary)">
                                    Interactive Technician Skill Matrix
                                </h3>
                                <p className="text-xs text-(--text-secondary)">
                                    Click any cell to cycle proficiency: Unassigned → Beginner → Intermediate → Expert.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                                <span className={cn('rounded-full border px-2 py-0.5 font-medium', LEVEL_STYLE.Beginner)}>
                                    Beginner
                                </span>
                                <span className={cn('rounded-full border px-2 py-0.5 font-medium', LEVEL_STYLE.Intermediate)}>
                                    Intermediate
                                </span>
                                <span className={cn('rounded-full border px-2 py-0.5 font-medium', LEVEL_STYLE.Expert)}>
                                    Expert
                                </span>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-(--border-subtle) bg-(--surface-muted) text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                        <th className="px-5 py-3">Technician</th>
                                        {catalog.map((sk) => (
                                            <th key={sk.id} className="px-3 py-3 text-center">
                                                {sk.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-(--border-subtle)">
                                    {technicians.map((tech) => (
                                        <tr
                                            key={tech.id}
                                            className="hover:bg-(--surface-hover)/60"
                                        >
                                            <td className="px-5 py-3 font-medium text-(--text-primary)">
                                                <div>{tech.name}</div>
                                                <div className="text-xs font-normal text-(--text-secondary)">
                                                    {tech.role}
                                                </div>
                                            </td>
                                            {catalog.map((sk) => {
                                                const found = matrix.find(
                                                    (m) =>
                                                        m.technicianName === tech.name &&
                                                        m.skillName === sk.name,
                                                );
                                                const level = found?.level;
                                                return (
                                                    <td key={sk.id} className="px-3 py-3 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                cycleLevel(tech.name, sk.name, level)
                                                            }
                                                            className={cn(
                                                                'inline-flex min-w-22 items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                                                                level
                                                                    ? LEVEL_STYLE[level]
                                                                    : 'border-dashed border-(--border) text-(--text-muted) hover:border-primary/40 hover:text-(--text-primary)',
                                                            )}
                                                        >
                                                            {level ?? '—'}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="catalog" className="mt-4">
                    <div style={autoGridStyle(280)} className="grid gap-4">
                        {catalog.map((sk) => {
                            const certifiedTechs = matrix.filter(
                                (m) => m.skillName === sk.name,
                            ).length;
                            return (
                                <Card key={sk.id} hover className="flex flex-col justify-between gap-3 p-5">
                                    <div className="space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <Badge variant="primary" className="mb-2">
                                                    {sk.category}
                                                </Badge>
                                                <h4 className="text-base font-semibold text-(--text-primary)">
                                                    {sk.name}
                                                </h4>
                                            </div>
                                            <ConfirmDialog
                                                title={`Remove skill "${sk.name}"?`}
                                                description="This will remove the skill from the master catalog. Existing technician certifications are kept."
                                                confirmLabel="Remove Skill"
                                                onConfirm={() => {
                                                    removeCatalogSkill(sk.id);
                                                    toast.success('Skill removed', { description: `${sk.name} removed from catalog.` });
                                                }}
                                                trigger={
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${sk.name}`}
                                                        className="rounded-lg p-1.5 text-(--text-secondary) hover:bg-danger/10 hover:text-danger"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                }
                                            />
                                        </div>
                                        <p className="text-xs text-(--text-secondary)">
                                            {sk.description}
                                        </p>
                                    </div>
                                    <div className="space-y-2 border-t border-(--border-subtle) pt-3 text-xs">
                                        <div className="flex items-center justify-between text-(--text-secondary)">
                                            <span>Qualified technicians</span>
                                            <span className="font-semibold text-(--text-primary)">
                                                {certifiedTechs}
                                            </span>
                                        </div>
                                        {sk.requiredCert && (
                                            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                                <CheckCircle2 size={13} />
                                                <span className="truncate">Req: {sk.requiredCert}</span>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                </TabsContent>
            </Tabs>

            <Drawer
                open={Boolean(selectedCert)}
                onOpenChange={(open) => {
                    if (!open) setSelectedCert(null);
                }}
            >
                <DrawerContent>
                    {selectedCert && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>{selectedCert.title}</DrawerTitle>
                                <DrawerDescription>
                                    {selectedCert.technicianName} · {selectedCert.issuingBody}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex items-center justify-between rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4">
                                    <div>
                                        <p className="text-xs text-(--text-secondary)">
                                            Certificate Number
                                        </p>
                                        <p className="font-mono text-sm font-semibold text-(--text-primary)">
                                            {selectedCert.certificateNo}
                                        </p>
                                    </div>
                                    <Badge variant={CERT_STATUS_VARIANT[selectedCert.status]}>
                                        {selectedCert.status}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Issued</p>
                                        <p className="font-medium text-(--text-primary)">
                                            {selectedCert.issuedDate}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-(--border-subtle) p-3">
                                        <p className="text-xs text-(--text-secondary)">Expires</p>
                                        <p className="font-medium text-(--text-primary)">
                                            {selectedCert.expiryDate}
                                        </p>
                                    </div>
                                </div>

                                {selectedCert.notes && (
                                    <div className="rounded-xl border border-(--border-subtle) p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                                            Compliance Notes
                                        </p>
                                        <p className="mt-1 text-sm text-(--text-primary)">
                                            {selectedCert.notes}
                                        </p>
                                    </div>
                                )}
                            </DrawerBody>
                            <DrawerFooter className="flex items-center justify-between gap-2">
                                <ConfirmDialog
                                    title={`Delete "${selectedCert.title}"?`}
                                    description={`This will permanently remove the accreditation record for ${selectedCert.technicianName}.`}
                                    onConfirm={() => {
                                        removeCertification(selectedCert.id);
                                        setSelectedCert(null);
                                        toast.success('Certification removed');
                                    }}
                                    trigger={
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<Trash2 size={14} />}
                                        >
                                            Delete
                                        </Button>
                                    }
                                />
                                <Button
                                    size="sm"
                                    leftIcon={<RefreshCw size={14} />}
                                    onClick={() => {
                                        const next = new Date();
                                        next.setFullYear(next.getFullYear() + 2);
                                        const iso = next.toISOString().slice(0, 10);
                                        renewCertification(selectedCert.id, iso);
                                        setSelectedCert({
                                            ...selectedCert,
                                            expiryDate: iso,
                                            status: 'Valid',
                                        });
                                        toast.success('Certification renewed', { description: `Valid until ${iso}` });
                                    }}
                                >
                                    Renew (+2 yrs)
                                </Button>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
