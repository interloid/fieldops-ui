import { Card } from '@/components/ui/card';

export function SectionShell({
    title,
    description,
    actions,
    children,
}: Readonly<{
    title: string;
    description: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    /** @deprecated kept for call-site compatibility; layout is full-width now. */
    wide?: boolean;
}>) {
    return (
        <Card className="w-full">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-(--text-primary)">
                            {title}
                        </h3>
                        <p className="text-sm text-(--text-secondary)">
                            {description}
                        </p>
                    </div>
                    {actions && <div>{actions}</div>}
                </div>
                {children}
            </div>
        </Card>
    );
}
