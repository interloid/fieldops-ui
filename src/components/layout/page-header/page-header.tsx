import { ReactNode } from "react";

type PageHeaderProps = Readonly<{
    title: string;
    description?: string;
    action?: ReactNode;
}>;

export function PageHeader({
    title: _title,
    description: _description,
    action,
}: PageHeaderProps) {
    if (!action) return null;
    
    return (
        <div className="flex items-start justify-end gap-4">
            <div className="shrink-0">{action}</div>
        </div>
    );
}
