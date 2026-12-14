export type SlaSegment = Readonly<{
    key: 'met' | 'onTrack' | 'atRisk' | 'breached' | 'paused';
    label: string;
    value: number;
}>;

export type SlaPerformanceData = Readonly<{
    percentage: number;
    target: number;
    segments: readonly SlaSegment[];
}>;
