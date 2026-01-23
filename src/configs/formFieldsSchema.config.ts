import { z } from 'zod'
import type { FormFieldConfig } from '@/components/shared/DynamicForm/types'
import countryList from 'react-select-country-list'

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
            colSpan: 1,
            options: countryList().getData().map(c => ({ label: c.label, value: c.label })),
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
        country: z.string().min(1, 'Country is required'), // Full name or ISO code, but we want full name now
        status: z.string().optional(),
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
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, maxLength: 255 },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, maxLength: 255 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        group: z.string().min(1, 'Group Name is required'),
        name: z.string().min(1, 'Company Name is required'),
        code: z.string().min(1, 'Company Code is required').max(6, 'Company Code must be under 6 characters'),
        address: z.string().max(255, 'Address must be under 255 characters').optional(),
        status: z.string(),
        note: z.string().max(255, 'Remark must be under 255 characters').optional(),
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
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        group: z.string().min(1, 'Group Name is required'),
        company: z.string().min(1, 'Company Name is required'),
        name: z.string().min(1, 'Location Name is required'),
        code: z.string().min(1, 'Location Code is required').max(6, 'Location Code must be under 6 characters'),
        status: z.string().optional(),
        address: z.string(),
        note: z.string().optional(),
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
        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2, },

        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2, },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location Name is required'),
        name: z.string().min(1, 'SubLocation Name is required'),
        code: z.string().min(1, 'SubLocation Code is required').max(6, 'SubLocation Code must be under 6 characters'),
        status: z.string().optional(),
        address: z.string().optional(),
        note: z.string().optional(),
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
            name: 'sublocation',
            label: 'SubLocation Name',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        { name: 'deadline', label: 'Deadline', type: 'date', colSpan: 1, showAsterisk: true },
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
                { label: 'Low', value: 'Low' },
                { label: 'Medium', value: 'Medium' },
                { label: 'High', value: 'High' },
                { label: 'Critical', value: 'Critical' },
            ],
            showAsterisk: true,
        },
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location is required'),
        sublocation: z.string().min(1, 'SubLocation is required'),
        name: z.string().min(1, 'Project Name is required'),
        status: z.string().min(1, 'Status is required'),
        priority: z.string().min(1, 'Priority is required'),
        deadline: z.string().optional(),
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
        { name: 'phone', label: 'Phone', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 15 },
        {
            name: 'taskAssignPermission',
            label: 'Task Assign Permission',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Allowed', value: 'true' },
                { label: 'Not Allowed', value: 'false' },
            ],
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
            showAsterisk: true,
        },
        {
            name: 'location',
            label: 'Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'sublocation',
            label: 'SubLocation',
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
            options: [
                { label: 'General', value: 'General' },
                { label: 'Otp', value: 'Otp' },
                { label: 'Ip address', value: 'Ip address' },
                { label: 'Ip & Otp', value: 'Ip & Otp' },
            ],
            showAsterisk: true,
        },
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(8).max(15, 'Phone must be under 15 characters'),
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location is required'),
        sublocation: z.string().min(1),
        loginMethod: z.string().min(1),
        status: z.string(),
        note: z.string(),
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
            showAsterisk: true,
        },
        {
            name: 'location',
            label: 'Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'sublocation',
            label: 'Sub Location',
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
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        ip: z.string().min(7),
        name: z.string().min(1),
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location is required'),
        sublocation: z.string().min(1),
        status: z.string(),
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
        { name: 'name', label: 'Group Name', type: 'text', colSpan: 1, showAsterisk: true, },
        { name: 'code', label: 'Group Code', type: 'text', colSpan: 1, showAsterisk: true, maxLength: 6 },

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
            label: 'Location',
            type: 'select',
            colSpan: 1,
            showAsterisk: true,
        },
        {
            name: 'sublocation',
            label: 'Sub Location',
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
        { name: 'note', label: 'Remark', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        code: z.string().min(1).max(6, 'Group Code must be under 6 characters'),
        clientGroup: z.string().min(1, 'Client Group is required'),
        company: z.string().min(1, 'Company is required'),
        location: z.string().min(1, 'Location is required'),
        sublocation: z.string().min(1),
        status: z.string(),
        note: z.string(),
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
        { name: 'taskTitle', label: 'Task Title', type: 'text', colSpan: 2, showAsterisk: true },
        {
            name: 'assignmentType',
            label: 'Assignment Type',
            type: 'select',
            colSpan: 1,
            defaultValue: 'INDIVIDUAL',
            options: [
                { label: 'Individual', value: 'INDIVIDUAL' },
                { label: 'Group', value: 'GROUP' },
            ],
            showAsterisk: true,
        },
        {
            name: 'assignedTo',
            label: 'Assign To',
            type: 'select',
            colSpan: 1,
            hidden: (values: any) => values.assignmentType === 'GROUP',
            showAsterisk: true,
        },
        {
            name: 'targetGroupId',
            label: 'Target Group',
            type: 'select',
            colSpan: 1,
            hidden: (values: any) => values.assignmentType === 'INDIVIDUAL',
            showAsterisk: true,
        },
        { name: 'projectId', label: 'Project', type: 'select', colSpan: 1, showAsterisk: true },
        { name: 'deadline', label: 'Deadline', type: 'date', colSpan: 1, showAsterisk: true },
        {
            name: 'priority',
            label: 'Priority',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Low', value: 'Low' },
                { label: 'Medium', value: 'Medium' },
                { label: 'High', value: 'High' },
                { label: 'Critical', value: 'Critical' },
            ],
            showAsterisk: true,
        },
        {
            name: 'attachment',
            label: 'Attachment',
            type: 'file-paste',
            colSpan: 2,
        },
        { name: 'remark', label: 'Remark', type: 'textarea', colSpan: 2 },
        {
            name: 'taskStatus',
            label: 'Task Status',
            type: 'select',
            colSpan: 1,
            defaultValue: 'Pending',
            options: [
                { label: 'Pending', value: 'Pending' },
                { label: 'Working', value: 'Working' },
                { label: 'Review', value: 'Review' },
                { label: 'Success', value: 'Success' },
                { label: 'Hold', value: 'Hold' },
            ],
            showAsterisk: true,
        },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        taskTitle: z.string().min(1, 'Task Title is required'),
        assignedTo: z.string().optional(),
        targetGroupId: z.string().optional(),
        projectId: z.string().optional(),
        priority: z.string().optional(),
        deadline: z.any().optional(),
        remark: z.string().optional(),
        attachment: z.any().optional(),
        taskStatus: z.string().optional(),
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
    ipAddress: ipAddressFormConfig,
    task: taskFormConfig,
    group: groupFormConfig,
} as const

export type FormEntityKey = keyof typeof FORM_CONFIG_MAP
