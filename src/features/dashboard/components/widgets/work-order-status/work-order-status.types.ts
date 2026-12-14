export type WorkOrderStatusChartData = Readonly<{
    name: 'Open' | 'In Progress' | 'Overdue' | 'Completed';
    value: number;
}>;
