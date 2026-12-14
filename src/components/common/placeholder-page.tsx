'use client';

import Link from 'next/link';
import { ArrowLeft, Clock, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type PlaceholderPageProps = Readonly<{
    title: string;
    description: string;
    category: string;
    icon: LucideIcon;
    plannedFeatures?: string[];
}>;

export function PlaceholderPage({
    title,
    description,
    category,
    icon: Icon,
    plannedFeatures,
}: PlaceholderPageProps) {
    return (
        <PageContainer>
            <div className="mx-auto max-w-5xl space-y-6">
                <PageHeader
                    title={title}
                    description={description}
                    action={
                        <Link href="/dashboard">
                            <Button variant="outline" size="sm" className="gap-2" leftIcon={<ArrowLeft size={15} />}>
                                Back to Dashboard
                            </Button>
                        </Link>
                    }
                />

                <Card className="overflow-hidden border border-(--border-subtle) bg-surface p-8 shadow-xs">
                    <div className="flex flex-col items-center justify-center text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                            <Icon size={32} />
                        </div>

                        <div className="mb-3 flex items-center gap-2">
                            <Badge variant="primary">
                                {category}
                            </Badge>
                            <span className="flex items-center gap-1 text-xs text-(--text-muted)">
                                <Clock size={12} />
                                In Expansion Roadmap
                            </span>
                        </div>

                        <h2 className="text-xl font-bold text-(--text-primary)">
                            {title}
                        </h2>
                        <p className="mt-1.5 max-w-md text-sm text-(--text-secondary)">
                            {description}
                        </p>

                        {plannedFeatures && plannedFeatures.length > 0 && (
                            <div className="mt-8 w-full max-w-lg rounded-xl border border-(--border-subtle) bg-(--surface-muted) p-4 text-left">
                                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
                                    <Sparkles size={13} className="text-primary" />
                                    Planned Capabilities
                                </p>
                                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {plannedFeatures.map((feat) => (
                                        <li
                                            key={feat}
                                            className="flex items-center gap-2 text-xs font-medium text-(--text-secondary)"
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </PageContainer>
    );
}
