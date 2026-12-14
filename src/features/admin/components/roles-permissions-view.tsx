'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/cn';

import { useAuditLogsStore } from '../store/audit-logs-store';
import {
  PERMISSION_MODULES,
  type PermissionAction,
  useRolesStore,
} from '../store/roles-store';

const ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Approve' },
];

export function RolesPermissionsView() {
  const mounted = useMounted();
  const roles = useRolesStore((s) => s.roles);
  const fetchRoles = useRolesStore((s) => s.fetch);
  const togglePermission = useRolesStore((s) => s.togglePermission);
  const createRole = useRolesStore((s) => s.createRole);
  const deleteRole = useRolesStore((s) => s.deleteRole);
  const resetDefaults = useRolesStore((s) => s.resetDefaults);
  const appendLog = useAuditLogsStore((s) => s.appendLog);

  useEffect(() => {
    void fetchRoles();
  }, [fetchRoles]);

  const [selectedRoleId, setSelectedRoleId] = useState(
    roles[0]?.id ?? 'role-admin'
  );
  const [openCreate, setOpenCreate] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    baseRoleId: 'role-dispatcher',
  });

  const activeRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0],
    [roles, selectedRoleId]
  );

  const stats = useMemo(() => {
    const customCount = roles.filter((r) => !r.isSystem).length;
    const totalAssigned = roles.reduce(
      (sum, r) => sum + r.assignedUsersCount,
      0
    );
    const enabledPerms = activeRole
      ? Object.values(activeRole.permissions).reduce(
          (sum, mod) => sum + Object.values(mod).filter(Boolean).length,
          0
        )
      : 0;
    const maxPerms = PERMISSION_MODULES.length * ACTIONS.length;
    return {
      totalRoles: roles.length,
      customCount,
      totalAssigned,
      enabledPerms,
      maxPerms,
    };
  }, [roles, activeRole]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const created = createRole(form.name, form.description, form.baseRoleId);
    setSelectedRoleId(created.id);
    appendLog({
      actorName: 'Current Admin',
      actorEmail: 'admin@fieldops.io',
      actorRole: 'Admin',
      action: 'CREATE',
      resourceType: 'Role',
      resourceId: created.id,
      summary: `Created custom RBAC role "${created.name}"`,
      ipAddress: '127.0.0.1',
      severity: 'Info',
    });
    toast.success('Role created', {
      description: `${created.name} added to RBAC matrix.`,
    });
    setForm({ name: '', description: '', baseRoleId: 'role-dispatcher' });
    setOpenCreate(false);
  };

  if (!mounted || !activeRole) {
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
          title="Active Roles"
          value={String(stats.totalRoles)}
          change={`${stats.customCount} custom`}
          icon={KeyRound}
          tone="primary"
          chartData={[5, 5, 5, 5, 5, 5, stats.totalRoles]}
        />
        <StatCard
          title="Assigned Accounts"
          value={String(stats.totalAssigned)}
          change="Multi-tenant RBAC"
          icon={Users}
          tone="info"
          chartData={[28, 31, 33, 35, 37, 38, stats.totalAssigned]}
        />
        <StatCard
          title="Selected Role Scope"
          value={`${stats.enabledPerms}/${stats.maxPerms}`}
          change={activeRole.name}
          icon={ShieldCheck}
          tone="success"
          chartData={[20, 24, 28, 30, 32, 35, stats.enabledPerms]}
        />
        <StatCard
          title="Protected System Roles"
          value={String(roles.filter((r) => r.isSystem).length)}
          change="Audit enforced"
          icon={Lock}
          tone="warning"
          chartData={[5, 5, 5, 5, 5, 5, 5]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h3 className="text-sm font-semibold text-(--text-primary)">
                Tenant Roles
              </h3>
              <p className="text-xs text-(--text-secondary)">
                Select a role to inspect or modify permissions.
              </p>
            </div>
            <Drawer open={openCreate} onOpenChange={setOpenCreate}>
              <DrawerTrigger asChild>
                <Button size="sm" leftIcon={<Plus size={14} />}>
                  New Role
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-w-md sm:max-w-md">
                <DrawerHeader>
                  <DrawerTitle>Create Custom Role</DrawerTitle>
                  <DrawerDescription>
                    Clone an existing role template and customize module
                    permissions.
                  </DrawerDescription>
                </DrawerHeader>
                <form
                  onSubmit={handleCreate}
                  className="flex flex-1 flex-col overflow-hidden"
                >
                  <DrawerBody className="space-y-4">
                    <FormField label="Role Name" required>
                      <Input
                        required
                        placeholder="e.g. Regional Supervisor"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </FormField>
                    <FormField label="Clone Permissions From">
                      <Select
                        value={form.baseRoleId}
                        onValueChange={(v) =>
                          setForm({ ...form, baseRoleId: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.id} value={r.id}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormField>
                    <FormField label="Description">
                      <Textarea
                        rows={2}
                        placeholder="Scope of responsibilities..."
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                      />
                    </FormField>
                  </DrawerBody>
                  <DrawerFooter className="flex-row items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setOpenCreate(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Create Role</Button>
                  </DrawerFooter>
                </form>
              </DrawerContent>
            </Drawer>
          </div>

          <div className="space-y-2">
            {roles.map((role) => {
              const isSelected = role.id === activeRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={cn(
                    'w-full rounded-xl border p-3.5 text-left transition-all',
                    isSelected
                      ? 'border-primary bg-primary/8 shadow-xs'
                      : 'border-(--border-subtle) hover:bg-(--surface-hover)'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-(--text-primary)">
                      {role.name}
                    </span>
                    <Badge variant={role.isSystem ? 'neutral' : 'primary'}>
                      {role.isSystem ? 'System' : 'Custom'}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-(--text-secondary)">
                    {role.description}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-(--text-muted)">
                    {role.assignedUsersCount} users assigned
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-(--text-primary)">
                  {activeRole.name} — Permission Matrix
                </h3>
                <Badge variant={activeRole.isSystem ? 'neutral' : 'primary'}>
                  {activeRole.isSystem ? 'System Policy' : 'Custom Role'}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                {activeRole.description}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {!activeRole.isSystem && (
                <ConfirmDialog
                  title={`Delete custom role "${activeRole.name}"?`}
                  description="Users assigned to this role will lose these custom permissions."
                  onConfirm={() => {
                    deleteRole(activeRole.id);
                    setSelectedRoleId(roles[0]?.id ?? 'role-admin');
                    toast.success('Custom role deleted');
                  }}
                  trigger={
                    <Button
                      size="sm"
                      variant="danger"
                      leftIcon={<Trash2 size={14} />}
                    >
                      Delete
                    </Button>
                  }
                />
              )}
              <ConfirmDialog
                title="Reset RBAC matrix to defaults?"
                description="All custom permission changes across system and custom roles will be restored to default presets."
                confirmLabel="Reset Defaults"
                confirmVariant="danger"
                onConfirm={() => {
                  resetDefaults();
                  toast.info('RBAC matrix reset to defaults');
                }}
                trigger={
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<RotateCcw size={14} />}
                  >
                    Reset Defaults
                  </Button>
                }
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--border-subtle) bg-(--surface-muted) text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                  <th className="px-5 py-3">Resource Module</th>
                  {ACTIONS.map((a) => (
                    <th key={a.key} className="px-3 py-3 text-center">
                      {a.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-subtle)">
                {PERMISSION_MODULES.map((mod) => (
                  <tr key={mod} className="hover:bg-(--surface-hover)/50">
                    <td className="px-5 py-3.5 font-medium text-(--text-primary)">
                      {mod}
                    </td>
                    {ACTIONS.map((act) => {
                      const checked =
                        activeRole.permissions[mod]?.[act.key] ?? false;
                      return (
                        <td key={act.key} className="px-3 py-3.5 text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={checked}
                              onCheckedChange={() => {
                                togglePermission(activeRole.id, mod, act.key);
                                appendLog({
                                  actorName: 'Current Admin',
                                  actorEmail: 'admin@fieldops.io',
                                  actorRole: 'Admin',
                                  action: 'PERMISSION_CHANGE',
                                  resourceType: 'Role',
                                  resourceId: activeRole.id,
                                  summary: `Toggled ${act.label} on ${mod} for ${activeRole.name}`,
                                  ipAddress: '127.0.0.1',
                                  severity: 'Warning',
                                });
                              }}
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
