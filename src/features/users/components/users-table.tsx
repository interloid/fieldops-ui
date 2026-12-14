'use client';

import { useMemo, useState } from 'react';
import {
  MoreHorizontal,
  Pencil,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';
import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useOrgUsersStore } from '@/store/org-users-store';
import type { SavedView } from '@/store/table-views-store';
import type { OrgUser } from '@/services/org-users.service';

import { AddUserDialog } from './add-user-dialog';
import { EditUserDialog } from './edit-user-dialog';

const roleBadgeVariant: Record<string, BadgeVariant> = {
  Admin: 'primary',
  Manager: 'warning',
  Dispatcher: 'primary',
  Technician: 'neutral',
  Customer: 'success',
};

const orgTypeBadgeVariant: Record<string, BadgeVariant> = {
  platform: 'primary',
  operator: 'warning',
  customer: 'success',
};

// Saved views for Platform Admin
const PLATFORM_SAVED_VIEWS: SavedView[] = [
  { id: 'users-all', label: 'All Users', value: [] },
  {
    id: 'users-platform',
    label: 'Platform Staff',
    value: [{ id: 'orgType', value: ['platform'] }],
  },
  {
    id: 'users-operators',
    label: 'Operators',
    value: [{ id: 'orgType', value: ['operator'] }],
  },
  {
    id: 'users-customers',
    label: 'Customers',
    value: [{ id: 'orgType', value: ['customer'] }],
  },
  {
    id: 'users-admins',
    label: 'Admins',
    value: [{ id: 'isOrgAdmin', value: ['yes'] }],
  },
  {
    id: 'users-active',
    label: 'Active',
    value: [{ id: 'isActive', value: ['true'] }],
  },
];

// Saved views for Tenant Admin (Operator / Customer)
const TENANT_SAVED_VIEWS: SavedView[] = [
  { id: 'tenant-all', label: 'All Members', value: [] },
  {
    id: 'tenant-active',
    label: 'Active',
    value: [{ id: 'isActive', value: ['true'] }],
  },
  {
    id: 'tenant-admins',
    label: 'Admins',
    value: [{ id: 'isOrgAdmin', value: ['yes'] }],
  },
  {
    id: 'tenant-disabled',
    label: 'Disabled',
    value: [{ id: 'isActive', value: ['false'] }],
  },
];

export function UsersTable({
  toolbarEnd,
}: Readonly<{ toolbarEnd?: React.ReactNode }> = {}) {
  const mounted = useMounted();
  const items = useOrgUsersStore((s) => s.items);
  const loading = useOrgUsersStore((s) => s.loading);
  const remove = useOrgUsersStore((s) => s.remove);
  const toggleActive = useOrgUsersStore((s) => s.toggleActive);

  const currentUser = useAuthStore((s) => s.user);
  const currentRole = useAuthStore((s) => s.role);
  const currentEmail = currentUser?.email;

  const isPlatformAdmin =
    currentUser?.orgType === 'platform' ||
    (currentRole === 'admin' && !currentUser?.orgType);

  const isOrgAdmin = Boolean(currentUser?.isOrgAdmin);
  const canManageUsers = isPlatformAdmin || isOrgAdmin;

  // Filter users list based on role:
  // Platform Admin sees ALL users across the entire application.
  // Tenant Admin sees users belonging to their organization.
  const scopedUsers = useMemo(() => {
    if (isPlatformAdmin) return items;

    const myOrgName = currentUser?.organizationName?.toLowerCase();
    const myCustomerName = currentUser?.customerName?.toLowerCase();

    return items.filter((u) => {
      if (!myOrgName && !myCustomerName) return true;
      const userOrg = u.organizationName?.toLowerCase();
      return (
        (myOrgName && userOrg === myOrgName) ||
        (myCustomerName && userOrg === myCustomerName)
      );
    });
  }, [items, isPlatformAdmin, currentUser]);

  const [editingUser, setEditingUser] = useState<OrgUser | null>(null);

  // Identify the root orgAdmin per organization (earliest createdAt among isOrgAdmin users)
  const rootOrgAdminIds = useMemo(() => {
    const earliestByOrg = new Map<string, OrgUser>();
    for (const u of items) {
      if (!u.isOrgAdmin) continue;
      const orgKey = u.organizationId || u.organizationName || 'platform';
      const existing = earliestByOrg.get(orgKey);
      if (!existing) {
        earliestByOrg.set(orgKey, u);
        continue;
      }
      const tNew = u.createdAt
        ? new Date(u.createdAt).getTime()
        : Number.MAX_SAFE_INTEGER;
      const tOld = existing.createdAt
        ? new Date(existing.createdAt).getTime()
        : Number.MAX_SAFE_INTEGER;
      if (tNew < tOld) {
        earliestByOrg.set(orgKey, u);
      }
    }
    return new Set(Array.from(earliestByOrg.values()).map((u) => u.id));
  }, [items]);

  const columns = useMemo<ColumnDef<OrgUser>[]>(() => {
    const cols: ColumnDef<OrgUser>[] = [
      {
        accessorKey: 'name',
        header: 'User',
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        meta: { filterVariant: 'text', filterLabel: 'Name' },
        cell: ({ row }) => {
          const u = row.original;
          const initials =
            `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`.toUpperCase();
          return (
            <div className="flex items-center gap-3 min-w-0">
              {u.avatarUrl ? (
                <img
                  src={u.avatarUrl}
                  alt={`${u.firstName} ${u.lastName}`}
                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_15%,var(--surface))] text-xs font-bold text-primary">
                  {initials || 'U'}
                </span>
              )}
              <div className="min-w-0">
                <span className="block truncate font-semibold text-(--text-primary)">
                  {u.firstName} {u.lastName}
                  {u.email === currentEmail && (
                    <span className="ml-1.5 text-xs font-normal text-(--text-secondary)">
                      (You)
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs text-(--text-secondary)">
                  {u.email}
                </span>
              </div>
            </div>
          );
        },
      },
    ];

    // For Platform Admin: show Organization column with tenant type badge
    if (isPlatformAdmin) {
      cols.push({
        accessorKey: 'organizationName',
        header: 'Organization',
        meta: { filterVariant: 'text', filterLabel: 'Organization' },
        cell: ({ row }) => {
          const u = row.original;
          const orgName = u.organizationName || 'Platform HQ';
          const orgType = u.orgType || 'platform';
          return (
            <div className="min-w-0 space-y-1">
              <span className="block truncate font-medium text-(--text-primary)">
                {orgName}
              </span>
              <Badge
                variant={orgTypeBadgeVariant[orgType] ?? 'neutral'}
                className="capitalize text-[10px] px-1.5 py-0.5"
              >
                {orgType}
              </Badge>
            </div>
          );
        },
      });

      // Add orgType accessor for the saved views filtering
      cols.push({
        id: 'orgType',
        accessorKey: 'orgType',
        header: 'Org Type',
        enableHiding: true,
        meta: {
          filterVariant: 'enum',
          filterLabel: 'Org Type',
          filterOptions: ['platform', 'operator', 'customer'],
        },
        cell: ({ row }) => (
          <span className="capitalize text-xs text-(--text-secondary)">
            {row.original.orgType ?? 'platform'}
          </span>
        ),
      });
    }

    cols.push(
      {
        accessorKey: 'role',
        header: 'Role',
        meta: {
          filterVariant: 'enum',
          filterLabel: 'Role',
          filterOptions: [
            'Admin',
            'Manager',
            'Dispatcher',
            'Technician',
            'Customer',
          ],
        },
        cell: ({ row }) => {
          const role = row.original.role ?? 'Member';
          const variant = roleBadgeVariant[role] ?? 'neutral';
          return <Badge variant={variant}>{role}</Badge>;
        },
      },
      {
        accessorKey: 'isOrgAdmin',
        header: 'Access',
        accessorFn: (row) => (row.isOrgAdmin ? 'yes' : 'no'),
        meta: {
          filterVariant: 'enum',
          filterLabel: 'Access',
          filterOptions: ['yes', 'no'],
        },
        cell: ({ row }) =>
          row.original.isOrgAdmin ? (
            <Badge variant="primary">
              <span className="inline-flex items-center gap-1">
                <Shield size={12} />
                Org Admin
              </span>
            </Badge>
          ) : (
            <Badge variant="neutral">Member</Badge>
          ),
      },
      {
        accessorKey: 'isActive',
        header: 'Status',
        accessorFn: (row) => (row.isActive ? 'true' : 'false'),
        meta: {
          filterVariant: 'enum',
          filterLabel: 'Status',
          filterOptions: ['true', 'false'],
        },
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge dot variant="success">
              Active
            </Badge>
          ) : (
            <Badge dot variant="danger">
              Disabled
            </Badge>
          ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        meta: { filterVariant: 'text', filterLabel: 'Phone' },
        cell: ({ getValue }) => {
          const phone = getValue<string>();
          return (
            <span className="text-xs text-(--text-secondary) whitespace-nowrap">
              {phone || '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        meta: { filterVariant: 'date', filterLabel: 'Joined' },
        cell: ({ getValue }) => {
          const raw = getValue<string>();
          if (!raw) return <span className="text-(--text-secondary)">—</span>;
          const d = new Date(raw);
          return (
            <span className="text-xs text-(--text-secondary) whitespace-nowrap">
              {isNaN(d.getTime())
                ? raw
                : d.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => {
          const u = row.original;
          const isSelf = u.email === currentEmail;
          const isRootOrgAdmin = rootOrgAdminIds.has(u.id);

          if (!canManageUsers) return null;

          return (
            <div className="flex items-center justify-end gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="User actions"
                    className="
                                            flex h-8 w-8 items-center justify-center rounded-lg
                                            text-(--text-secondary) transition-colors
                                            hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
                                            hover:text-(--text-primary) cursor-pointer
                                        "
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setEditingUser(u)}>
                    <Pencil size={15} />
                    Edit user
                  </DropdownMenuItem>

                  {!isRootOrgAdmin && (
                    <DropdownMenuItem
                      onSelect={() => {
                        void toggleActive(u.id, !u.isActive);
                        toast.success(
                          `User ${u.firstName} ${u.lastName} ${
                            u.isActive ? 'disabled' : 'activated'
                          }`,
                          { heading: 'User Management' }
                        );
                      }}
                    >
                      {u.isActive ? (
                        <>
                          <UserX size={15} />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck size={15} />
                          Activate
                        </>
                      )}
                    </DropdownMenuItem>
                  )}

                  {!isSelf && !isRootOrgAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <ConfirmDialog
                        title="Remove user?"
                        description={`Are you sure you want to remove ${u.firstName} ${u.lastName}? They will lose access to the system.`}
                        confirmLabel="Remove"
                        confirmVariant="danger"
                        onConfirm={() => {
                          void remove(u.id);
                          toast.success(
                            `User ${u.firstName} ${u.lastName} removed`,
                            { heading: 'User Management' }
                          );
                        }}
                        trigger={
                          <DropdownMenuItem
                            onSelect={(e) => e.preventDefault()}
                            className="text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                          >
                            <Trash2 size={15} />
                            Remove user
                          </DropdownMenuItem>
                        }
                      />
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }
    );

    return cols;
  }, [isPlatformAdmin, canManageUsers, currentEmail, remove, toggleActive]);

  const savedViews = isPlatformAdmin
    ? PLATFORM_SAVED_VIEWS
    : TENANT_SAVED_VIEWS;
  const initialFilters = (savedViews[0]?.value ?? []) as ColumnFiltersState;

  if (!mounted) return null;

  return (
    <>
      <DataTable
        columns={columns}
        data={scopedUsers}
        getRowId={(row) => row.id}
        loading={loading}
        emptyMessage="No users found"
        recordLabel="user"
        searchPlaceholder={
          isPlatformAdmin
            ? 'Search across all users by name, email, organization, or role...'
            : 'Search members by name, email, role...'
        }
        views={savedViews}
        viewsKey={
          isPlatformAdmin
            ? 'platform-all-users-views'
            : 'tenant-org-users-views'
        }
        initialFilters={initialFilters}
        selectionColor="primary"
        exportFileName={
          isPlatformAdmin ? 'fieldops-all-users' : 'organization-users'
        }
        toolbarEnd={
          <div className="flex items-center gap-2">
            {toolbarEnd}
            {canManageUsers && (
              <AddUserDialog
                trigger={
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<UserPlus size={16} />}
                  >
                    Add User
                  </Button>
                }
              />
            )}
          </div>
        }
      />

      {editingUser && (
        <EditUserDialog
          user={editingUser}
          open={Boolean(editingUser)}
          onOpenChange={(open) => !open && setEditingUser(null)}
        />
      )}
    </>
  );
}
