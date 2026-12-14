import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrganizationType = 'platform' | 'operator' | 'customer';

export type OrgBranch = {
    id: string;
    code: string;
    name: string;
    type: 'Headquarters' | 'Regional Office' | 'Service Depot';
    city: string;
    region: string;
    address: string;
    headcount: number;
    phone: string;
};

export type HolidayEntry = {
    id: string;
    name: string;
    date: string;
    region: string;
};

export type OrganizationProfileData = {
    legalName: string;
    tradeName: string;
    taxId: string;
    registrationNo: string;
    industry: string;
    website: string;
    supportEmail: string;
    supportPhone: string;
    timezone: string;
    currency: string;
    invoicePrefix: string;
    invoiceFooter: string;
    showLogoOnPdf: boolean;
    branches: OrgBranch[];
    holidays: HolidayEntry[];
};

export type OrganizationDirectoryEntry = {
    id: string;
    name: string;
    type: OrganizationType;
    industry: string;
    region: string;
    verificationStatus: 'pending' | 'verified' | 'rejected';
    categories?: string[];
    logoUrl?: string;
    createdAt?: string;
    isCustom?: boolean;
};

export const SEED_ORG_PROFILE: OrganizationProfileData = {
    legalName: '',
    tradeName: '',
    taxId: '',
    registrationNo: '',
    industry: '',
    website: '',
    supportEmail: '',
    supportPhone: '',
    timezone: 'Asia/Kolkata (UTC+05:30)',
    currency: 'USD ($)',
    invoicePrefix: 'INV-2026',
    invoiceFooter:
        'Payment due within 30 days. Reference invoice number on ACH/wire transfers.',
    showLogoOnPdf: true,
    branches: [
        {
            id: 'BR-01',
            code: 'HQ-MUM',
            name: 'Mumbai Corporate HQ',
            type: 'Headquarters',
            city: 'Mumbai',
            region: 'Western',
            address: 'Level 14, One BKC, Bandra Kurla Complex',
            headcount: 42,
            phone: '+91 22 4890 1200',
        },
        {
            id: 'BR-02',
            code: 'REG-BLR',
            name: 'Bengaluru South Operations Hub',
            type: 'Regional Office',
            city: 'Bengaluru',
            region: 'Southern',
            address: '72 Residency Road, Ashok Nagar',
            headcount: 28,
            phone: '+91 80 4112 8900',
        },
        {
            id: 'BR-03',
            code: 'REG-DEL',
            name: 'Delhi NCR Command Center',
            type: 'Regional Office',
            city: 'Gurgaon',
            region: 'Northern',
            address: 'Cyber Hub Tower C, DLF Phase II',
            headcount: 24,
            phone: '+91 124 455 7700',
        },
    ],
    holidays: [
        { id: 'HOL-01', name: 'Republic Day', date: '2026-01-26', region: 'All India' },
        { id: 'HOL-02', name: 'Independence Day', date: '2026-08-15', region: 'All India' },
        {
            id: 'HOL-03',
            name: 'Diwali (Regional Ops Skeleton Crew)',
            date: '2026-11-08',
            region: 'All India',
        },
        { id: 'HOL-04', name: 'Christmas Day', date: '2026-12-25', region: 'Global' },
    ],
};

export function createOrgProfileTemplate(
    name: string,
    industry = 'Field Service Operations',
    region = 'Global',
): OrganizationProfileData {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 14) || 'org';

    return {
        ...SEED_ORG_PROFILE,
        legalName: name,
        tradeName: name,
        industry,
        website: `https://${slug}.com`,
        supportEmail: `support@${slug}.com`,
        branches: [
            {
                id: `BR-${slug}-1`,
                code: `HQ-${slug.slice(0, 3).toUpperCase()}`,
                name: `${name} Headquarters`,
                type: 'Headquarters',
                city: region,
                region,
                address: `${region} Operations Center`,
                headcount: 18,
                phone: '+1 (555) 010-2000',
            },
        ],
    };
}

const DEFAULT_ORG_ID = 'current';

type OrganizationProfileState = {
    profile: OrganizationProfileData;
    profilesByOrgId: Record<string, OrganizationProfileData>;
    customOrganizations: OrganizationDirectoryEntry[];
    selectedOrgId: string | null;
    setSelectedOrgId: (id: string | null) => void;
    addOrganization: (input: {
        name: string;
        type: OrganizationType;
        industry: string;
        region: string;
        legalName?: string;
        taxId?: string;
    }) => OrganizationDirectoryEntry;
    updateProfile: (patch: Partial<OrganizationProfileData>, orgId?: string) => void;
    addBranch: (input: Omit<OrgBranch, 'id'>, orgId?: string) => void;
    removeBranch: (id: string, orgId?: string) => void;
    addHoliday: (input: Omit<HolidayEntry, 'id'>, orgId?: string) => void;
    removeHoliday: (id: string, orgId?: string) => void;
};

function resolveOrgProfile(
    state: OrganizationProfileState,
    orgId?: string,
): OrganizationProfileData {
    if (!orgId || orgId === DEFAULT_ORG_ID) return state.profile;
    return state.profilesByOrgId[orgId] ?? state.profile;
}

function writeOrgProfile(
    state: OrganizationProfileState,
    nextProfile: OrganizationProfileData,
    orgId?: string,
): Partial<OrganizationProfileState> {
    if (!orgId || orgId === DEFAULT_ORG_ID) {
        return {
            profile: nextProfile,
            profilesByOrgId: {
                ...state.profilesByOrgId,
                [DEFAULT_ORG_ID]: nextProfile,
            },
        };
    }
    return {
        profilesByOrgId: {
            ...state.profilesByOrgId,
            [orgId]: nextProfile,
        },
    };
}

export const useOrganizationProfileStore = create<OrganizationProfileState>()(
    persist(
        (set) => ({
            profile: SEED_ORG_PROFILE,
            profilesByOrgId: {
                'org-platform': SEED_ORG_PROFILE,
            },
            customOrganizations: [],
            selectedOrgId: null,
            setSelectedOrgId: (id) => set({ selectedOrgId: id }),

            addOrganization: ({
                name,
                type,
                industry,
                region,
                legalName,
                taxId,
            }) => {
                const id = `ORG-${Date.now()}`;
                const created: OrganizationDirectoryEntry = {
                    id,
                    name: name.trim(),
                    type,
                    industry: industry.trim() || 'Field Service Operations',
                    region: region.trim() || 'Global',
                    verificationStatus: 'verified',
                    createdAt: new Date().toISOString(),
                    isCustom: true,
                };
                const initialProfile = createOrgProfileTemplate(
                    created.name,
                    created.industry,
                    created.region,
                );
                if (legalName?.trim()) initialProfile.legalName = legalName.trim();
                if (taxId?.trim()) initialProfile.taxId = taxId.trim();

                set((state) => ({
                    customOrganizations: [created, ...state.customOrganizations],
                    profilesByOrgId: {
                        ...state.profilesByOrgId,
                        [id]: initialProfile,
                    },
                }));
                return created;
            },

            updateProfile: (patch, orgId) => {
                set((state) => {
                    const current = resolveOrgProfile(state, orgId);
                    return writeOrgProfile(state, { ...current, ...patch }, orgId);
                });
            },

            addBranch: (input, orgId) => {
                const created: OrgBranch = {
                    ...input,
                    id: `BR-${Date.now()}`,
                };
                set((state) => {
                    const current = resolveOrgProfile(state, orgId);
                    return writeOrgProfile(
                        state,
                        {
                            ...current,
                            branches: [...current.branches, created],
                        },
                        orgId,
                    );
                });
            },

            removeBranch: (id, orgId) => {
                set((state) => {
                    const current = resolveOrgProfile(state, orgId);
                    return writeOrgProfile(
                        state,
                        {
                            ...current,
                            branches: current.branches.filter((b) => b.id !== id),
                        },
                        orgId,
                    );
                });
            },

            addHoliday: (input, orgId) => {
                const created: HolidayEntry = {
                    ...input,
                    id: `HOL-${Date.now()}`,
                };
                set((state) => {
                    const current = resolveOrgProfile(state, orgId);
                    return writeOrgProfile(
                        state,
                        {
                            ...current,
                            holidays: [...current.holidays, created],
                        },
                        orgId,
                    );
                });
            },

            removeHoliday: (id, orgId) => {
                set((state) => {
                    const current = resolveOrgProfile(state, orgId);
                    return writeOrgProfile(
                        state,
                        {
                            ...current,
                            holidays: current.holidays.filter((h) => h.id !== id),
                        },
                        orgId,
                    );
                });
            },
        }),
        { name: 'fieldops-organization-profile-v2' },
    ),
);
