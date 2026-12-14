import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function VerificationsSkeleton() {
    return (
        <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <Skeleton className="h-20 w-full" />
                </Card>
            ))}
        </div>
    );
}
