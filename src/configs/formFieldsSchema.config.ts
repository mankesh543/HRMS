import { z } from 'zod'
import type { FormFieldConfig } from '@/components/shared/DynamicForm/types'

/* ======================================================
   CLIENT GROUP  (Excel Row: Client Group)
   Sequence:
   Group No | Group Name | Group Code | Country | Status | Remark
 ====================================================== */

export const clientGroupFormConfig = {
    title: 'Create Client Group',
    submitLabel: 'Create Client Group',
    fields: [
        { name: 'groupName', label: 'Group Name', type: 'text', colSpan: 1, showAsterisk: true },
        { name: 'groupCode', label: 'Group Code', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 6 },

        {
            name: 'country',
            label: 'Country',
            defaultValue: 'India',
            type: 'select',
            isCountry: true,
            colSpan: 1,
            showAsterisk: true,
        },

        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        {
            name: 'remark',
            label: 'Remark',
            type: 'textarea',
            colSpan: 2,
            rows: 4,
            maxLength: 255,
        },
    ] as FormFieldConfig[],

    validationSchema: z.object({
        groupName: z.string().min(1, 'Group Name is required'),
        groupCode: z.string().min(1, 'Group Code is required').max(6, 'Group Code must be under 6 characters'),
        country: z.string().min(1, 'Country is required'),
        status: z.string().min(1, 'Status is required'),
        remark: z.string().optional(),
    }),
}

/* ======================================================
   CLIENT COMPANY  (Excel Row: Company)
   Sequence:
   Company No | Company Name | Company Code | Group Name | Address | Status | Remark
 ====================================================== */

export const clientCompanyFormConfig = {
    title: 'Create Client Company',
    submitLabel: 'Create Client Company',
    fields: [
        { name: 'name', label: 'Company Name', type: 'text', colSpan: 1, showAsterisk: true },
        { name: 'code', label: 'Company Code', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 6 },
        {
            name: 'group',
            label: 'Group Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, maxLength: 255, showAsterisk: false },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, maxLength: 255, showAsterisk: false },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        group: z.string().min(1, 'Group Name is required'),
        name: z.string().min(1, 'Company Name is required'),
        code: z.string().min(1, 'Company Code is required').max(6, 'Company Code must be under 6 characters'),
        address: z.string().max(255, 'Address must be under 255 characters').optional().or(z.literal('')),
        status: z.string(),
        note: z.string().max(255, 'Remark must be under 255 characters').optional().or(z.literal('')),
    }),
}

/* ======================================================
   CLIENT LOCATION  (Excel Row: Location)
   Sequence:
   Location No | Location Name | Location Code | Company Name | Address | Status | Remark
 ====================================================== */

export const clientLocationFormConfig = {
    title: 'Create Client Location',
    submitLabel: 'Create Client Location',
    fields: [
        { name: 'name', label: 'Location Name', type: 'text', colSpan: 1, showAsterisk: true },
        { name: 'code', label: 'Location Code', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 6 },
        {
            name: 'group',
            label: 'Group Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'company',
            label: 'Company Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, showAsterisk: false },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, showAsterisk: false },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        group: z.string().min(1, 'Group Name is required'),
        company: z.string().min(1, 'Company Name is required'),
        name: z.string().min(1, 'Location Name is required'),
        code: z.string().min(1, 'Location Code is required').max(6, 'Location Code must be under 6 characters'),
        status: z.string().min(1, 'Status is required'),
        address: z.string().optional().or(z.literal('')),
        note: z.string().optional().or(z.literal('')),
    }),
}

/* ======================================================
   CLIENT SUB LOCATION  (Excel Row: SubLocation)
   Sequence:
   SubLocation No | SubLocation Name | SubLocation Code | Location Name | Address | Status | Remark
 ====================================================== */

export const clientSubLocationFormConfig = {
    title: 'Create Client Sub Location',
    submitLabel: 'Create Client Sub Location',
    fields: [
        { name: 'name', label: 'SubLocation Name', type: 'text', colSpan: 1, showAsterisk: true, },
        { name: 'code', label: 'SubLocation Code', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 6 },
        {
            name: 'clientGroup',
            label: 'Client Group',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'company',
            label: 'Company',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'location',
            label: 'Location Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, showAsterisk: false },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, showAsterisk: false },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location Name is required'),
        name: z.string().min(1, 'SubLocation Name is required'),
        code: z.string().min(1, 'SubLocation Code is required').max(6, 'SubLocation Code must be under 6 characters'),
        status: z.string().min(1, 'Status is required'),
        address: z.string().optional().or(z.literal('')),
        note: z.string().optional().or(z.literal('')),
    }),
}

/* ======================================================
   PROJECT  (Excel Row: Project)
   Sequence:
   Project No | Project Name | SubLocation Name | Deadline | Status | Priority | Remark
 ====================================================== */

export const projectFormConfig = {
    title: 'Create Project',
    submitLabel: 'Create Project',
    fields: [
        { name: 'name', label: 'Project Name', type: 'text', colSpan: 1, showAsterisk: true },
        {
            name: 'clientGroup',
            label: 'Client Group',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'company',
            label: 'Company',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'location',
            label: 'Location Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'sublocation',
            label: 'SubLocation Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        { name: 'deadline', label: 'Deadline', type: 'datetime', colSpan: 1, showAsterisk: true },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Completed', value: 'Completed' },
                { label: 'On Hold', value: 'On_Hold' },
            ],
            showAsterisk: true,
        },
        {
            name: 'priority',
            label: 'Priority',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Critical', value: 'Critical' },
                { label: 'High', value: 'High' },
                { label: 'Medium', value: 'Medium' },
                { label: 'Low', value: 'Low' },
            ],
            showAsterisk: true,
        },
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().optional(),
        location: z.string().optional(),
        sublocation: z.string().optional(),
        name: z.string().min(1, 'Project Name is required'),
        status: z.string().min(1, 'Status is required'),
        priority: z.string().min(1, 'Priority is required'),
        deadline: z.any().refine(val => !!val, { message: "Deadline is required" }),
        note: z.string().optional(),
    }),
}

/* ======================================================
   USER  (Excel Row: Team/User)
   Sequence:
   Team No | Team Name | Email | Phone | Task Assign Permission |
   Client Group | Company | Location | SubLocation | Status | Login Method | Remark
 ====================================================== */

export const userFormConfig = {
    title: 'Create Team',
    submitLabel: 'Create Team',
    fields: [
        { name: 'name', label: 'Team Name', type: 'text', colSpan: 1, showAsterisk: true },
        { name: 'email', label: 'Email', type: 'email', colSpan: 1, showAsterisk: true },
        { name: 'password', label: 'Password', type: 'password', colSpan: 1, showAsterisk: true, placeholder: 'Enter password for this user' },
        { name: 'phone', label: 'Phone', type: 'phone', colSpan: 1, showAsterisk: true, maxLength: 10 },
        {
            name: 'roleId',
            label: 'Role & Permission',
            type: 'select',
            colSpan: 1,
            options: [],
            showAsterisk: true,
        },
        {
            name: 'clientGroup',
            label: 'Client Group',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'company',
            label: 'Company',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'location',
            label: 'Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'sublocation',
            label: 'SubLocation',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Suspended', value: 'Suspended' },
                { label: 'Pending Verification', value: 'Pending_Verification' },
            ],
            showAsterisk: true,
        },
        {
            name: 'loginMethod',
            label: 'Login Method',
            type: 'select',
            colSpan: 1,
            defaultValue: 'General',
            options: [
                { label: 'General', value: 'General' },
                { label: 'IP Address', value: 'Ip_address' },
                { label: 'One Time Password', value: 'Otp' },
                { label: 'IP Address & One Time Password', value: 'Ip_Otp' },
            ],
            showAsterisk: true,
        },
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1, 'Team Name is required'),
        email: z.string().email('Invalid email address'),
        password: z.string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number')
            .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
        phone: z.string().min(10, 'Phone must be 10 characters').max(10, 'Phone must be 10 characters'),
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().optional().nullable().or(z.literal('')),
        location: z.string().optional().nullable().or(z.literal('')),
        sublocation: z.string().optional().nullable().or(z.literal('')),
        loginMethod: z.string().min(1, 'Login Method is required'),
        status: z.string().min(1, 'Status is required'),
        roleId: z.string().min(1, 'Role is required'),
        note: z.string().optional(),
    }),
}

/* ======================================================
   IP ADDRESS  (Excel Row: IP Address)
   Sequence:
   IP Address No | IP Address | IP Address Name |
   Client Group | Company | Location | SubLocation | Status | Remark
 ====================================================== */

export const ipAddressFormConfig = {
    title: 'Add IP Address',
    submitLabel: 'Add IP Address',
    fields: [
        { name: 'ip', label: 'IP Address', type: 'text', colSpan: 1, showAsterisk: true },
        { name: 'name', label: 'IP Address Name', type: 'text', colSpan: 1, showAsterisk: true },
        {
            name: 'clientGroup',
            label: 'Client Group',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'company',
            label: 'Company',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'location',
            label: 'Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'sublocation',
            label: 'Sub Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: false,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        ip: z.string().min(7, 'IP Address is required'),
        name: z.string().min(1, 'IP Address Name is required'),
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().optional(),
        location: z.string().optional(),
        sublocation: z.string().optional(),
        status: z.string().min(1, 'Status is required'),
        note: z.string().optional(),
    }),
}

/* ======================================================
   GROUP  (Excel Row: Group)
   Sequence:
   Group No | Group Name | Group Code | Client Group |
   Company | Location | SubLocation | Status | Remark
 ====================================================== */

export const groupFormConfig = {
    title: 'Create Group',
    submitLabel: 'Create Group',
    fields: [
        { name: 'groupName', label: 'Group Name', type: 'text', colSpan: 1, showAsterisk: true },
        {
            name: 'clientGroupIds',
            label: 'Client Group',
            type: 'select',
            colSpan: 1,
            placeholder: 'Select Client Group',
            isMulti: true,
            checkboxSelect: true,
            showAsterisk: true,
        },
        {
            name: 'companyIds',
            label: 'Client Company',
            type: 'select',
            colSpan: 1,
            placeholder: 'Select Client Company',
            isMulti: true,
            checkboxSelect: true,
            showAsterisk: false,
        },
        {
            name: 'locationIds',
            label: 'Client Location',
            type: 'select',
            colSpan: 1,
            placeholder: 'Select Client Location',
            isMulti: true,
            checkboxSelect: true,
            showAsterisk: false,
        },
        {
            name: 'subLocationIds',
            label: 'Client Sub Location',
            type: 'select',
            colSpan: 1,
            placeholder: 'Select Client Sub Location',
            isMulti: true,
            checkboxSelect: true,
            showAsterisk: false,
        },
        {
            name: 'teamMemberIds',
            label: 'Team Members',
            type: 'select',
            colSpan: 1,
            placeholder: 'Select Team Members',
            isMulti: true,
            checkboxSelect: true,
            showAsterisk: true,
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Active',
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
            ],
            showAsterisk: true,
        },
        { name: 'remark', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        groupName: z.string().min(1, { message: 'Group Name is required' }),
        clientGroupIds: z.array(z.string()).min(1, { message: 'Client Group is required' }),
        companyIds: z.array(z.string()).optional(),
        locationIds: z.array(z.string()).optional(),
        subLocationIds: z.array(z.string()).optional(),
        teamMemberIds: z.array(z.string()).min(1, { message: 'Team Members are required' }),
        status: z.string().min(1, { message: 'Status is required' }),
        remark: z.string().optional().or(z.literal('')),
    }),
}

/* ======================================================
   PROFILE (Settings)
 ====================================================== */

export const profileFormConfig = {
    title: 'Personal information',
    submitLabel: 'Save',
    fields: [
        { name: 'teamName', label: 'Team Name', type: 'text', colSpan: 2, showAsterisk: true, disabled: true },
        { name: 'email', label: 'Email', type: 'text', colSpan: 2, disabled: true },
        { name: 'phone', label: 'Phone number', type: 'phone', colSpan: 2, maxLength: 10 },

        { type: 'section', label: 'Address information', colSpan: 2 },
        {
            name: 'country',
            label: 'Country',
            type: 'select',
            isCountry: true,
            colSpan: 2,
        },
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2 },
        { name: 'city', label: 'City', type: 'text', colSpan: 1 },
        { name: 'postcode', label: 'Postal Code', type: 'text', colSpan: 1 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        teamName: z.string().min(1, 'Team name is required'),
        email: z.string().email('Invalid email'),
        phone: z.string().length(10, 'Phone must be exactly 10 characters').optional().or(z.literal('')),
        country: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        postcode: z.string().optional(),
    }),
}

/* ======================================================
   TASK  (Excel Row: Task)
   Sequence:
   Task No | Assigned To | Task Title | Deadline |
   Priority | Attachment | Project | Remark
 ====================================================== */

export const taskFormConfig = {
    title: 'Task Details',
    submitLabel: 'Create Task',
    fields: [
        { name: 'taskTitle', label: 'Task Title', type: 'text', colSpan: 2, showAsterisk: true, maxLength: 80 },
        {
            name: 'assignedTo',
            label: 'Assign To',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        { name: 'projectId', label: 'Project', type: 'select', colSpan: 1, showAsterisk: true },
        { name: 'deadline', label: 'Deadline', type: 'datetime', colSpan: 1, showAsterisk: true },
        {
            name: 'priority',
            label: 'Priority',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Critical', value: 'Critical' },
                { label: 'High', value: 'High' },
                { label: 'Medium', value: 'Medium' },
                { label: 'Low', value: 'Low' },
            ],
            showAsterisk: true,
        },
        {
            name: 'document',
            label: 'Document',
            type: 'file-paste',
            colSpan: 2,
            accept: '.png,.jpeg,.jpg,.pdf,.doc,.docx,.xls,.xlsx,.txt',
        },
        { name: 'remark', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        taskTitle: z.string().min(1, 'Task Title is required').max(80, 'Task Title must be under 80 characters'),
        assignedTo: z.string().min(1, 'Assign To is required'),
        targetGroupId: z.string().optional(),
        projectId: z.string().min(1, 'Project is required'),
        priority: z.string().min(1, 'Priority is required'),
        deadline: z.any().refine(val => !!val && val !== '', 'Deadline is required'),
        remark: z.string().optional(),
        document: z.any().optional(),
    }),
}

/* ======================================================
   CENTRAL EXPORT MAP (UNCHANGED NAMES)
 ====================================================== */

export const FORM_CONFIG_MAP = {
    clientGroup: clientGroupFormConfig,
    clientCompany: clientCompanyFormConfig,
    clientLocation: clientLocationFormConfig,
    clientSubLocation: clientSubLocationFormConfig,
    project: projectFormConfig,
    user: userFormConfig,
    team: userFormConfig,
    ipAddress: ipAddressFormConfig,
    task: taskFormConfig,
    group: groupFormConfig,
} as const

export type FormEntityKey = keyof typeof FORM_CONFIG_MAP
