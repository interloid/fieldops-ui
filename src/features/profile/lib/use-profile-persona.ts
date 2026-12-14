'use client';

import { useMemo } from 'react';

import {
  navItemsForRole,
  resolvePersona,
  type NavItem,
  type Persona,
} from '@/config/navigation';
import {
  defaultRouteForRole,
  roleLabels,
  type Role,
} from '@/features/auth/roles';
import type { Customer } from '@/features/customers/data/customers';
import type { Technician } from '@/features/technicians/data/technicians';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';

/**
 * What the profile page renders as the user's "work context" block. Derived
 * from org type + role + linkage, because no single field identifies the
 * account kind on its own:
 *
 *   platform + technician        -> field-tech
 *   operator + admin/org owner   -> operator-admin
 *   operator + technician        -> field-tech (working for an operator)
 *   customer + any               -> customer-contact
 *   platform + admin/manager/... -> staff
 */
export type ProfileKind =
  | 'field-tech'
  | 'operator-admin'
  | 'customer-contact'
  | 'staff';

export type ProfilePersona = {
  role: Role;
  roleLabel: string;
  persona: Persona;
  personaLabel: string;
  kind: ProfileKind;
  /** Human summary of the account, e.g. "Technician · Operator". */
  accountLabel: string;
  /** Contextual role title across platform, operator, and customer personas */
  displayRole: string;
  isOrgAdmin: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected' | null;
  organizationName?: string;
  /** Technician record this login maps to, when there is one. */
  technician?: Technician;
  /** Customer account this login belongs to, when there is one. */
  customer?: Customer;
  /** Pages this account can reach, straight from the nav config. */
  accessibleAreas: NavItem[];
  homeRoute: string;
};

const personaLabels: Record<Persona, string> = {
  platform: 'Platform',
  customer: 'Customer',
  operator: 'Operator',
};

export function getDetailedRoleTitle(
  persona: Persona,
  role: Role,
  isOrgAdmin: boolean,
): string {
  if (persona === 'platform') {
    if (role === 'admin') return 'Platform Administrator';
    if (role === 'manager') return 'Platform Manager';
    return 'Platform Staff';
  }
  if (persona === 'operator') {
    if (isOrgAdmin || role === 'admin') return 'Operator Administrator';
    if (role === 'dispatcher') return 'Dispatcher';
    if (role === 'technician') return 'Field Technician';
    if (role === 'manager') return 'Operations Manager';
    return 'Operator Staff';
  }
  if (persona === 'customer') {
    if (isOrgAdmin || role === 'admin') return 'Customer Administrator';
    return 'Service Requester';
  }
  if (role === 'dispatcher') return 'Dispatcher';
  if (role === 'technician') return 'Field Technician';
  if (role === 'admin') return 'Administrator';
  if (role === 'manager') return 'Manager';
  if (role === 'customer') return 'Customer User';
  return 'User';
}

function resolveKind(
  persona: Persona,
  role: Role,
  isOrgAdmin: boolean
): ProfileKind {
  if (persona === 'customer') return 'customer-contact';
  if (role === 'technician') return 'field-tech';
  if (persona === 'operator' && (isOrgAdmin || role === 'admin')) {
    return 'operator-admin';
  }
  return 'staff';
}

/** Single source of truth for every role-dependent thing the profile renders. */
export function useProfilePersona(): ProfilePersona {
  const user = useAuthStore((s) => s.user);
  const role = useAuthStore((s) => s.role);

  const technicians = useTechniciansStore((s) => s.items);
  const customers = useCustomersStore((s) => s.items);

  return useMemo(() => {
    const persona = resolvePersona(user?.orgType);
    const isOrgAdmin = Boolean(user?.isOrgAdmin);
    const kind = resolveKind(persona, role, isOrgAdmin);
    const displayRole = getDetailedRoleTitle(persona, role, isOrgAdmin);

    const technician = user?.technicianName
      ? technicians.find((t) => t.name === user.technicianName)
      : undefined;

    const customer = user?.customerName
      ? customers.find((c) => c.name === user.customerName)
      : undefined;

    const parts = [roleLabels[role], personaLabels[persona]];
    if (isOrgAdmin) parts.push('Org admin');

    return {
      role,
      roleLabel: roleLabels[role],
      persona,
      personaLabel: personaLabels[persona],
      kind,
      accountLabel: parts.join(' · '),
      displayRole,
      isOrgAdmin,
      verificationStatus: user?.verificationStatus ?? null,
      organizationName: user?.organizationName,
      technician,
      customer,
      accessibleAreas: navItemsForRole(role, user?.orgType),
      homeRoute: defaultRouteForRole(role, user?.orgType),
    };
  }, [user, role, technicians, customers]);
}
