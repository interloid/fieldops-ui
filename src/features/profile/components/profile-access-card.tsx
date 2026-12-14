'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Home,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';

import type { ProfilePersona } from '../lib/use-profile-persona';

const VERIFICATION = {
  verified: {
    icon: BadgeCheck,
    label: 'Verified',
    tone: 'var(--success)',
    note: 'Organization verified — full access enabled.',
  },
  pending: {
    icon: Clock,
    label: 'Pending verification',
    tone: 'var(--warning)',
    note: 'Reviewing your organization. Some actions stay locked until complete.',
  },
  rejected: {
    icon: ShieldAlert,
    label: 'Verification rejected',
    tone: 'var(--danger)',
    note: 'Organization not verified. Contact support to resolve this.',
  },
} as const;

/**
 * Role, org, verification, and aligned workspace access grid — read from the
 * same nav config that builds the sidebar so it stays in sync with navigation.
 */
export function ProfileAccessCard({ persona }: { persona: ProfilePersona }) {
  const verification = persona.verificationStatus
    ? VERIFICATION[persona.verificationStatus]
    : null;

  return (
    <div className="space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4">
      {/* Top Role, Landing Route & Verification Summary Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-start gap-3 rounded-xl bg-surface p-3 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
            <UserCheck size={15} />
          </span>
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-medium text-(--text-secondary)">
              Role &amp; tier
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="primary">{persona.roleLabel}</Badge>
              <Badge variant="neutral">{persona.personaLabel}</Badge>
              {persona.isOrgAdmin && <Badge variant="neutral">Org admin</Badge>}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-surface p-3 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary">
            <Home size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-(--text-secondary)">
              Landing page
            </p>
            <Link
              href={persona.homeRoute}
              className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              <span className="truncate">{persona.homeRoute}</span>
              <ArrowUpRight size={13} className="shrink-0" />
            </Link>
          </div>
        </div>

        {verification && (
          <div
            className="flex items-start gap-2.5 rounded-xl p-3 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] sm:col-span-2 lg:col-span-1"
            style={{
              backgroundColor: `color-mix(in srgb, ${verification.tone} 10%, var(--surface))`,
            }}
          >
            <verification.icon
              size={16}
              className="mt-0.5 shrink-0"
              style={{ color: verification.tone }}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-(--text-primary)">
                {verification.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-(--text-secondary)">
                {verification.note}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Uniform Aligned Grid of Accessible Areas */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary)">
            <ShieldCheck size={14} className="text-primary" />
            Areas you can access
          </p>
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-(--text-secondary) shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
            {persona.accessibleAreas.length} modules
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {persona.accessibleAreas.map((area) => (
            <Link
              key={area.href}
              href={area.href}
              className="group flex min-w-0 items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2.5 text-xs font-medium text-(--text-primary) shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] transition-colors hover:text-primary"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary">
                  <area.icon size={13} />
                </span>
                <span className="truncate">{area.label}</span>
              </span>
              <ArrowUpRight
                size={12}
                className="shrink-0 text-(--text-muted) transition-colors group-hover:text-primary"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
