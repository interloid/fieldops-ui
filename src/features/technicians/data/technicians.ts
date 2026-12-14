import { z } from 'zod';

export const TECHNICIAN_STATUSES = ['Available', 'On Job', 'Off Duty'] as const;

export const TECHNICIAN_REGIONS = [
    'North Zone',
    'South Zone',
    'East Zone',
    'West Zone',
    'Central Zone',
] as const;

export const TECHNICIAN_DEPARTMENTS = [
    'HVAC',
    'Electrical',
    'Plumbing',
    'Mechanical',
    'IT & Networking',
] as const;

export type TechnicianStatus = (typeof TECHNICIAN_STATUSES)[number];
export type TechnicianRegion = (typeof TECHNICIAN_REGIONS)[number];
export type TechnicianDepartment = (typeof TECHNICIAN_DEPARTMENTS)[number];

export type Technician = {
    id: string;
    name: string;
    role: string;
    status: TechnicianStatus;
    activeJobs: number;
    rating: number;
    skills: string[];
    // Extended (enterprise) fields
    email?: string;
    phone?: string;
    avatarUrl?: string;
    employeeId?: string;
    region?: TechnicianRegion;
    department?: TechnicianDepartment;
    hireDate?: string;
};

export const technicianFormSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    role: z.string().min(2, 'Role is required'),
    department: z.enum(TECHNICIAN_DEPARTMENTS),
    status: z.enum(TECHNICIAN_STATUSES),
    region: z.enum(TECHNICIAN_REGIONS),
    email: z.string().email('Enter a valid email'),
    phone: z.string().min(6, 'Enter a valid phone number'),
    avatarUrl: z.string().optional().or(z.literal('')),
    employeeId: z.string().optional().or(z.literal('')),
    hireDate: z.string().optional().or(z.literal('')),
    activeJobs: z.number().min(0, 'Must be 0 or more'),
    rating: z.number().min(0).max(5, 'Max rating is 5'),
    skills: z.string().min(1, 'Add at least one skill'),
    password: z.string().optional().or(z.literal('')),
});

export type TechnicianFormInput = z.infer<typeof technicianFormSchema>;

export const TECHNICIAN_AVATARS: Record<string, string> = {
    'Arjun Mehta': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'Priya Nair': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    'Rahul Verma': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    'Sneha Rao': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    'Karan Singh': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    'Meera Iyer': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
};

export function getTechnicianAvatar(name?: string): string | undefined {
    if (!name) return undefined;
    return TECHNICIAN_AVATARS[name];
}

export const technicianSeed: Technician[] = [
    { id: 'T-01', name: 'Arjun Mehta', role: 'Senior HVAC Technician', status: 'Available', activeJobs: 0, rating: 4.8, skills: ['HVAC', 'Electrical'], email: 'arjun.mehta@fieldops.com', phone: '+91 98765 10001', employeeId: 'EMP-1001', region: 'North Zone', department: 'HVAC', hireDate: '2022-03-14', avatarUrl: TECHNICIAN_AVATARS['Arjun Mehta'] },
    { id: 'T-02', name: 'Priya Nair', role: 'Field Engineer', status: 'On Job', activeJobs: 2, rating: 4.6, skills: ['Plumbing', 'Diagnostics'], email: 'priya.nair@fieldops.com', phone: '+91 98765 10002', employeeId: 'EMP-1002', region: 'South Zone', department: 'Plumbing', hireDate: '2021-07-09', avatarUrl: TECHNICIAN_AVATARS['Priya Nair'] },
    { id: 'T-03', name: 'Rahul Verma', role: 'Lead Technician', status: 'On Job', activeJobs: 3, rating: 4.9, skills: ['Electrical', 'Networking'], email: 'rahul.verma@fieldops.com', phone: '+91 98765 10003', employeeId: 'EMP-1003', region: 'East Zone', department: 'Electrical', hireDate: '2020-01-22', avatarUrl: TECHNICIAN_AVATARS['Rahul Verma'] },
    { id: 'T-04', name: 'Sneha Rao', role: 'Maintenance Specialist', status: 'Available', activeJobs: 1, rating: 4.5, skills: ['Mechanical', 'HVAC'], email: 'sneha.rao@fieldops.com', phone: '+91 98765 10004', employeeId: 'EMP-1004', region: 'West Zone', department: 'Mechanical', hireDate: '2023-05-30', avatarUrl: TECHNICIAN_AVATARS['Sneha Rao'] },
    { id: 'T-05', name: 'Karan Singh', role: 'Junior Technician', status: 'Off Duty', activeJobs: 0, rating: 4.2, skills: ['Installation'], email: 'karan.singh@fieldops.com', phone: '+91 98765 10005', employeeId: 'EMP-1005', region: 'Central Zone', department: 'Electrical', hireDate: '2024-02-11', avatarUrl: TECHNICIAN_AVATARS['Karan Singh'] },
    { id: 'T-06', name: 'Meera Iyer', role: 'Field Engineer', status: 'Available', activeJobs: 1, rating: 4.7, skills: ['Diagnostics', 'Plumbing'], email: 'meera.iyer@fieldops.com', phone: '+91 98765 10006', employeeId: 'EMP-1006', region: 'South Zone', department: 'IT & Networking', hireDate: '2022-11-03', avatarUrl: TECHNICIAN_AVATARS['Meera Iyer'] },
];
