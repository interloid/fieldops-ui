'use client';

import type { NavGroup } from '@/config/navigation';
import { SidebarItem } from './sidebar-item';

type SidebarGroupProps = Readonly<{
    group: NavGroup;
    collapsed?: boolean;
    onItemClick?: () => void;
    isFirst?: boolean;
}>;

export function SidebarGroup({
    group,
    collapsed = false,
    onItemClick,
    isFirst = false,
}: SidebarGroupProps) {
    const { label, items } = group;

    return (
        <div className="flex flex-col">
            {/* Expanded Header / Collapsed Divider */}
            {collapsed ? (
                !isFirst && <div className="mx-2 my-2 border-t border-white/10" />
            ) : (
                label && (
                    <div className="px-3 pt-3.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/75 select-none">
                        {label}
                    </div>
                )
            )}

            {/* Nav Items List */}
            <div className="flex flex-col gap-1">
                {items.map((item) => (
                    <SidebarItem
                        key={`${group.id}-${item.href}`}
                        item={item}
                        collapsed={collapsed}
                        onItemClick={onItemClick}
                    />
                ))}
            </div>
        </div>
    );
}
