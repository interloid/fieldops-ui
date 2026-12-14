import {
    Boxes,
    Building2,
    ClipboardList,
    Users,
    type LucideIcon,
} from 'lucide-react';

/** The four datasets a report can be built from. */
export type ReportSourceKey =
    | 'work-orders'
    | 'customers'
    | 'technicians'
    | 'inventory';

export type ReportColumn = Readonly<{
    key: string;
    label: string;
    /** Rendered right-aligned in the preview and treated as numeric when sorting. */
    numeric?: boolean;
}>;

export type ReportSource = Readonly<{
    key: ReportSourceKey;
    label: string;
    description: string;
    icon: LucideIcon;
    columns: ReportColumn[];
    /** Column keys enabled when a report is first created. */
    defaultColumns: string[];
    /** Row field holding an ISO-ish date, used by the date-range filter. */
    dateField?: string;
    /** Low-cardinality fields offered as value filters in the filter bar. */
    facets: ReportColumn[];
    /** Fields scanned by the free-text search box. */
    searchFields: string[];
}>;

const WORK_ORDER_COLUMNS: ReportColumn[] = [
    { key: 'workOrderNo', label: 'WO #' },
    { key: 'customer', label: 'Customer' },
    { key: 'serviceType', label: 'Service Type' },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status' },
    { key: 'technician', label: 'Technician' },
    { key: 'location', label: 'Location' },
    { key: 'due', label: 'SLA Due' },
    { key: 'scheduledDate', label: 'Scheduled' },
    { key: 'estimatedHours', label: 'Est. Hours', numeric: true },
    { key: 'accepted', label: 'Accepted' },
    { key: 'contactName', label: 'Contact' },
    { key: 'contactPhone', label: 'Contact Phone' },
    { key: 'contactEmail', label: 'Contact Email' },
    { key: 'createdAt', label: 'Created' },
    { key: 'respondedAt', label: 'Responded' },
    { key: 'resolvedAt', label: 'Resolved' },
    { key: 'description', label: 'Description' },
];

const CUSTOMER_COLUMNS: ReportColumn[] = [
    { key: 'name', label: 'Company' },
    { key: 'contactName', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'industry', label: 'Industry' },
    { key: 'contractType', label: 'Contract' },
    { key: 'status', label: 'Status' },
    { key: 'city', label: 'City' },
    { key: 'address', label: 'Address' },
];

const TECHNICIAN_COLUMNS: ReportColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Department' },
    { key: 'region', label: 'Region' },
    { key: 'status', label: 'Status' },
    { key: 'activeJobs', label: 'Active Jobs', numeric: true },
    { key: 'rating', label: 'Rating', numeric: true },
    { key: 'skills', label: 'Skills' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'employeeId', label: 'Employee ID' },
    { key: 'hireDate', label: 'Hire Date' },
];

const INVENTORY_COLUMNS: ReportColumn[] = [
    { key: 'name', label: 'Part' },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'Category' },
    { key: 'location', label: 'Storage Location' },
    { key: 'quantity', label: 'Quantity', numeric: true },
    { key: 'reorderLevel', label: 'Reorder Level', numeric: true },
    { key: 'unitPrice', label: 'Unit Price', numeric: true },
    { key: 'stockValue', label: 'Stock Value', numeric: true },
    { key: 'stock', label: 'Stock Status' },
    { key: 'supplier', label: 'Supplier' },
];

export const REPORT_SOURCES: Record<ReportSourceKey, ReportSource> = {
    'work-orders': {
        key: 'work-orders',
        label: 'Work Orders',
        description: 'All work orders with status, priority, and SLA dates.',
        icon: ClipboardList,
        columns: WORK_ORDER_COLUMNS,
        defaultColumns: [
            'workOrderNo',
            'customer',
            'serviceType',
            'priority',
            'status',
            'technician',
            'due',
        ],
        dateField: 'createdAt',
        facets: [
            { key: 'status', label: 'Status' },
            { key: 'priority', label: 'Priority' },
            { key: 'serviceType', label: 'Service Type' },
            { key: 'technician', label: 'Technician' },
        ],
        searchFields: ['workOrderNo', 'customer', 'technician', 'location', 'description'],
    },

    customers: {
        key: 'customers',
        label: 'Customers',
        description: 'Customer accounts, contracts, and contact details.',
        icon: Building2,
        columns: CUSTOMER_COLUMNS,
        defaultColumns: [
            'name',
            'contactName',
            'email',
            'industry',
            'contractType',
            'status',
        ],
        facets: [
            { key: 'status', label: 'Status' },
            { key: 'industry', label: 'Industry' },
            { key: 'contractType', label: 'Contract' },
            { key: 'city', label: 'City' },
        ],
        searchFields: ['name', 'contactName', 'email', 'city'],
    },

    technicians: {
        key: 'technicians',
        label: 'Technicians',
        description: 'Workforce roster with ratings and active jobs.',
        icon: Users,
        columns: TECHNICIAN_COLUMNS,
        defaultColumns: [
            'name',
            'role',
            'department',
            'status',
            'activeJobs',
            'rating',
            'skills',
        ],
        dateField: 'hireDate',
        facets: [
            { key: 'status', label: 'Status' },
            { key: 'department', label: 'Department' },
            { key: 'region', label: 'Region' },
        ],
        searchFields: ['name', 'role', 'email', 'skills', 'employeeId'],
    },

    inventory: {
        key: 'inventory',
        label: 'Inventory',
        description: 'Parts, stock levels, and reorder status.',
        icon: Boxes,
        columns: INVENTORY_COLUMNS,
        defaultColumns: [
            'name',
            'sku',
            'category',
            'quantity',
            'reorderLevel',
            'stock',
        ],
        facets: [
            { key: 'stock', label: 'Stock Status' },
            { key: 'category', label: 'Category' },
            { key: 'location', label: 'Storage Location' },
            { key: 'supplier', label: 'Supplier' },
        ],
        searchFields: ['name', 'sku', 'supplier'],
    },
};

export const REPORT_SOURCE_LIST = Object.values(REPORT_SOURCES);

export function columnLabel(source: ReportSource, key: string): string {
    return source.columns.find((c) => c.key === key)?.label ?? key;
}
