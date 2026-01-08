import { GlobalField } from "@/components/ui/Form/GlobalNewForm"

/* ================= CLIENT GROUP ================= */

export const CLIENT_GROUP_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Client Group Name', colSpan: 1 },
    { name: 'code', label: 'Client Group Code', colSpan: 1 },
    { name: 'country', label: 'Country', colSpan: 1 },
    {
        name: 'status',
        label: 'Active / Inactive',
        type: 'select',
        colSpan: 1,
        options: [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
        ],
    },
    {
        name: 'note',
        label: 'Additional Note',
        type: 'textarea',
        colSpan: 2,
    },
]

/* ================= CLIENT COMPANY ================= */

export const CLIENT_COMPANY_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Client Company Name', colSpan:1 },
    { name: 'code', label: 'Client Company Code', colSpan: 1 },
    { name: 'city', label: 'City', colSpan: 1 },
    { name: 'state', label: 'State', colSpan: 1 },
]

/* ================= CLIENT LOCATION ================= */

export const CLIENT_LOCATION_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Client Location Name', colSpan: 1 },
    { name: 'code', label: 'Client Location Code', colSpan: 1 },
    { name: 'city', label: 'City', colSpan: 1 },
    { name: 'state', label: 'State', colSpan: 1 },
]

/* ================= CLIENT SUB LOCATION ================= */

export const CLIENT_SUBLOCATION_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Sub Location Name', colSpan: 1 },
    { name: 'code', label: 'Sub Location Code', colSpan: 1 },
    { name: 'city', label: 'City', colSpan: 1 },
    { name: 'state', label: 'State', colSpan: 1 },
]

/* ================= PROJECT ================= */

export const PROJECT_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Project Name', colSpan: 1 },
    { name: 'sublocation', label: 'Sub Location', colSpan: 1 },
    { name: 'timeline', label: 'Time Line', colSpan: 1 },
    {
        name: 'note',
        label: 'Additional Note',
        type: 'textarea',
        colSpan: 2,
    },
    
    
]

/* ================= USER ================= */

export const USER_FIELDS: GlobalField[] = [
    { name: 'name', label: 'User Name', colSpan: 1 },
    { name: 'email', label: 'Email', colSpan: 1 },
    { name: 'phone', label: 'Phone', colSpan: 1 },
    { name: 'sublocation', label: 'Sub Location', colSpan: 1 },
    {
        name: 'status',
        label: 'Active / Inactive',
        type: 'select',
        colSpan: 1,
        options: [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
        ],
    },
    { name: 'loginMethod', label: 'Login Method', colSpan: 1 },
    {
        name: 'address',
        label: 'Address',
        type: 'textarea',
        colSpan: 2,
    },
    {
        name: 'address',
        label: 'Address',
        type: 'textarea',
        colSpan: 2,
    },
    {
        name: 'address',
        label: 'Address',
        type: 'textarea',
        colSpan: 2,
    },
]

/* ================= GROUP ================= */

export const GROUP_FIELDS: GlobalField[] = [
    { name: 'name', label: 'Group Name', colSpan: 1 },
    { name: 'location', label: 'Location', colSpan: 1 },
    { name: 'project', label: 'Project', colSpan: 1 },
    {
        name: 'note',
        label: 'Additional Note',
        type: 'textarea',
        colSpan: 2,
    },
]

/* ================= IP ADDRESS ================= */

export const IP_ADDRESS_FIELDS: GlobalField[] = [
    { name: 'ip', label: 'IP Address', colSpan: 1 },
    { name: 'name', label: 'IP Address Name', colSpan: 1 },
    { name: 'sublocation', label: 'Client Sub Location', colSpan: 1 },
    {
        name: 'status',
        label: 'Active / Inactive',
        type: 'select',
        colSpan: 1,
        options: [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
        ],
    },
    {
        name: 'note',
        label: 'Additional Note',
        type: 'textarea',
        colSpan: 2,
    },
]
