import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CertificationStatus = 'Valid' | 'Expiring Soon' | 'Expired';
export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Expert';

export type CertificationRecord = {
    id: string;
    technicianName: string;
    technicianId: string;
    title: string;
    issuingBody: string;
    certificateNo: string;
    category: 'Safety' | 'HVAC' | 'Electrical' | 'Compliance' | 'Mechanical';
    issuedDate: string;
    expiryDate: string;
    status: CertificationStatus;
    notes?: string;
};

export type SkillCatalogItem = {
    id: string;
    name: string;
    category: 'HVAC' | 'Electrical' | 'Plumbing' | 'Mechanical' | 'Safety' | 'IT & Networking';
    description: string;
    requiredCert?: string;
};

export type SkillMatrixEntry = {
    technicianName: string;
    skillName: string;
    level: ProficiencyLevel;
};

export function computeCertStatus(expiryDate: string): CertificationStatus {
    const expiry = new Date(expiryDate).getTime();
    if (Number.isNaN(expiry)) return 'Valid';
    const diffDays = Math.ceil((expiry - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'Expired';
    if (diffDays <= 45) return 'Expiring Soon';
    return 'Valid';
}

const SEED_CERTIFICATIONS: CertificationRecord[] = [
    {
        id: 'CERT-101',
        technicianName: 'Arjun Mehta',
        technicianId: 'T-01',
        title: 'EPA Section 608 Universal',
        issuingBody: 'ESPA / EPA',
        certificateNo: 'EPA-608-99412',
        category: 'HVAC',
        issuedDate: '2024-03-10',
        expiryDate: '2028-03-10',
        status: 'Valid',
        notes: 'Covers Type I, II, and III high-pressure chillers.',
    },
    {
        id: 'CERT-102',
        technicianName: 'Priya Nair',
        technicianId: 'T-02',
        title: 'OSHA 30-Hour Construction Safety',
        issuingBody: 'OSHA Training Institute',
        certificateNo: 'OSH-30-77210',
        category: 'Safety',
        issuedDate: '2023-12-20',
        expiryDate: '2026-12-20',
        status: 'Expiring Soon',
        notes: 'Renewal refresher course scheduled.',
    },
    {
        id: 'CERT-103',
        technicianName: 'Rahul Verma',
        technicianId: 'T-03',
        title: 'High Voltage Switchgear & Arc Flash',
        issuingBody: 'NFPA 70E Board',
        certificateNo: 'HV-70E-44109',
        category: 'Electrical',
        issuedDate: '2025-01-15',
        expiryDate: '2027-01-15',
        status: 'Valid',
    },
    {
        id: 'CERT-104',
        technicianName: 'Sneha Rao',
        technicianId: 'T-04',
        title: 'NATE Commercial Refrigeration',
        issuingBody: 'NATE',
        certificateNo: 'NATE-55182',
        category: 'HVAC',
        issuedDate: '2024-06-01',
        expiryDate: '2027-06-01',
        status: 'Valid',
    },
    {
        id: 'CERT-105',
        technicianName: 'Karan Singh',
        technicianId: 'T-05',
        title: 'Confined Space & Lockout/Tagout',
        issuingBody: 'National Safety Council',
        certificateNo: 'NSC-LOTO-1920',
        category: 'Compliance',
        issuedDate: '2023-09-12',
        expiryDate: '2026-09-12',
        status: 'Expired',
        notes: 'Restricted from boiler room & tank entry until renewed.',
    },
    {
        id: 'CERT-106',
        technicianName: 'Meera Iyer',
        technicianId: 'T-06',
        title: 'Industrial BMS & Controls Diagnostics',
        issuingBody: 'Honeywell Academy',
        certificateNo: 'HW-BMS-30488',
        category: 'Mechanical',
        issuedDate: '2025-04-04',
        expiryDate: '2028-04-04',
        status: 'Valid',
    },
];

const SEED_SKILL_CATALOG: SkillCatalogItem[] = [
    { id: 'SK-01', name: 'HVAC', category: 'HVAC', description: 'Commercial chillers, RTUs, and split system diagnostics', requiredCert: 'EPA Section 608 Universal' },
    { id: 'SK-02', name: 'Electrical', category: 'Electrical', description: '3-phase panels, VFDs, contactors, and switchgear', requiredCert: 'High Voltage Switchgear & Arc Flash' },
    { id: 'SK-03', name: 'Plumbing', category: 'Plumbing', description: 'Booster pumps, chilled water loops, and backflow prevention' },
    { id: 'SK-04', name: 'Mechanical', category: 'Mechanical', description: 'Rotary screw compressors, bearings, and belt alignment' },
    { id: 'SK-05', name: 'Diagnostics', category: 'IT & Networking', description: 'BMS telemetry, Modbus sensors, and PLC fault tracing' },
    { id: 'SK-06', name: 'Networking', category: 'IT & Networking', description: 'Industrial Ethernet, gateway pairing, and controller firmware' },
    { id: 'SK-07', name: 'Installation', category: 'Mechanical', description: 'Site rigging, commissioning, and load balancing' },
];

const SEED_MATRIX: SkillMatrixEntry[] = [
    { technicianName: 'Arjun Mehta', skillName: 'HVAC', level: 'Expert' },
    { technicianName: 'Arjun Mehta', skillName: 'Electrical', level: 'Intermediate' },
    { technicianName: 'Priya Nair', skillName: 'Plumbing', level: 'Expert' },
    { technicianName: 'Priya Nair', skillName: 'Diagnostics', level: 'Intermediate' },
    { technicianName: 'Rahul Verma', skillName: 'Electrical', level: 'Expert' },
    { technicianName: 'Rahul Verma', skillName: 'Networking', level: 'Expert' },
    { technicianName: 'Sneha Rao', skillName: 'Mechanical', level: 'Expert' },
    { technicianName: 'Sneha Rao', skillName: 'HVAC', level: 'Intermediate' },
    { technicianName: 'Karan Singh', skillName: 'Installation', level: 'Beginner' },
    { technicianName: 'Meera Iyer', skillName: 'Diagnostics', level: 'Expert' },
    { technicianName: 'Meera Iyer', skillName: 'Plumbing', level: 'Intermediate' },
];

type SkillsCertState = {
    certifications: CertificationRecord[];
    catalog: SkillCatalogItem[];
    matrix: SkillMatrixEntry[];
    addCertification: (input: Omit<CertificationRecord, 'id' | 'status'>) => void;
    renewCertification: (id: string, nextExpiryDate: string) => void;
    removeCertification: (id: string) => void;
    addCatalogSkill: (input: Omit<SkillCatalogItem, 'id'>) => void;
    removeCatalogSkill: (id: string) => void;
    setTechnicianSkillLevel: (technicianName: string, skillName: string, level: ProficiencyLevel | null) => void;
};

export const useSkillsCertificationsStore = create<SkillsCertState>()(
    persist(
        (set) => ({
            certifications: SEED_CERTIFICATIONS,
            catalog: SEED_SKILL_CATALOG,
            matrix: SEED_MATRIX,
            addCertification: (input) => {
                const status = computeCertStatus(input.expiryDate);
                const created: CertificationRecord = {
                    ...input,
                    id: `CERT-${Math.floor(100 + Math.random() * 900)}`,
                    status,
                };
                set((state) => ({
                    certifications: [created, ...state.certifications],
                }));
            },
            renewCertification: (id, nextExpiryDate) => {
                set((state) => ({
                    certifications: state.certifications.map((c) =>
                        c.id === id
                            ? {
                                  ...c,
                                  expiryDate: nextExpiryDate,
                                  status: computeCertStatus(nextExpiryDate),
                              }
                            : c,
                    ),
                }));
            },
            removeCertification: (id) => {
                set((state) => ({
                    certifications: state.certifications.filter((c) => c.id !== id),
                }));
            },
            addCatalogSkill: (input) => {
                const created: SkillCatalogItem = {
                    ...input,
                    id: `SK-${Math.floor(10 + Math.random() * 90)}`,
                };
                set((state) => ({
                    catalog: [...state.catalog, created],
                }));
            },
            removeCatalogSkill: (id) => {
                set((state) => ({
                    catalog: state.catalog.filter((s) => s.id !== id),
                }));
            },
            setTechnicianSkillLevel: (technicianName, skillName, level) => {
                set((state) => {
                    const filtered = state.matrix.filter(
                        (m) =>
                            !(
                                m.technicianName === technicianName &&
                                m.skillName === skillName
                            ),
                    );
                    if (!level) return { matrix: filtered };
                    return {
                        matrix: [
                            ...filtered,
                            { technicianName, skillName, level },
                        ],
                    };
                });
            },
        }),
        { name: 'fieldops-skills-certifications-v1' },
    ),
);
