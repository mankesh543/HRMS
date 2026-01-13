import { z } from 'zod'
import type { FormFieldConfig } from '@/components/shared/DynamicForm/types'

/* ======================================================
   CLIENT GROUP
====================================================== */

export const clientGroupFormConfig = {
    title: 'Create Client Group',
    submitLabel: 'Create Client Group',
    fields: [
        { name: 'name', label: 'Client Group Name', type: 'text', colSpan: 1 },
        { name: 'code', label: 'Client Group Code', type: 'text', colSpan: 1 },

        { name: 'country', label: 'Country', type: 'text', colSpan: 1 },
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

        { name: 'note', label: 'Additional Note', type: 'textarea', colSpan: 2,rows:6 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        country: z.string().min(1),
        status: z.string(),
        note: z.string().optional(),
    }),
}

/* ======================================================
   CLIENT COMPANY
====================================================== */

export const clientCompanyFormConfig = {
    title: 'Create Client Company',
    submitLabel: 'Create Client Company',
    fields: [
        { name: 'name', label: 'Client Company Name', type: 'text', colSpan: 1 },
        { name: 'code', label: 'Client Company Code', type: 'text', colSpan: 1 },

        { name: 'city', label: 'City', type: 'text', colSpan: 1 },
        { name: 'state', label: 'State', type: 'text', colSpan: 1 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        city: z.string().min(1),
        state: z.string().min(1),
    }),
}

/* ======================================================
   CLIENT LOCATION
====================================================== */

export const clientLocationFormConfig = {
    title: 'Create Client Location',
    submitLabel: 'Create Client Location',
    fields: [
        { name: 'name', label: 'Client Location Name', type: 'text', colSpan: 1 },
        { name: 'code', label: 'Client Location Code', type: 'text', colSpan: 1 },

        { name: 'city', label: 'City', type: 'text', colSpan: 1 },
        { name: 'state', label: 'State', type: 'text', colSpan: 1 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        city: z.string().min(1),
        state: z.string().min(1),
    }),
}

/* ======================================================
   CLIENT SUB LOCATION
====================================================== */

export const clientSubLocationFormConfig = {
    title: 'Create Client Sub Location',
    submitLabel: 'Create Client Sub Location',
    fields: [
        {
            name: 'name',
            label: 'Client Sub Location Name',
            type: 'text',
            colSpan: 1,
        },
        {
            name: 'code',
            label: 'Client Sub Location Code',
            type: 'text',
            colSpan: 1,
        },

        { name: 'city', label: 'City', type: 'text', colSpan: 1 },
        { name: 'state', label: 'State', type: 'text', colSpan: 1 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        city: z.string().min(1),
        state: z.string().min(1),
    }),
}

/* ======================================================
   PROJECT
====================================================== */

export const projectFormConfig = {
    title: 'Create Project',
    submitLabel: 'Create Project',
    fields: [
        { name: 'name', label: 'Project Name', type: 'text', colSpan: 1 },
        { name: 'sublocation', label: 'Sub Location', type: 'select', colSpan: 1 },

        { name: 'timeline', label: 'Time Line', type: 'text', colSpan: 1 },

        { name: 'note', label: 'Additional Note', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        sublocation: z.string().min(1),
        timeline: z.string().min(1),
        note: z.string().optional(),
    }),
}

/* ======================================================
   USER
====================================================== */

export const userFormConfig = {
    title: 'Create User',
    submitLabel: 'Create User',
    fields: [
        { name: 'name', label: 'User Name', type: 'text', colSpan: 1 },
        { name: 'email', label: 'Email', type: 'email', colSpan: 1 },

        { name: 'phone', label: 'Phone', type: 'text', colSpan: 1 },
        { name: 'sublocation', label: 'Sub Location', type: 'select', colSpan: 1 },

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

        { name: 'loginMethod', label: 'Login Method', type: 'select', colSpan: 1 },

        { name: 'address', label: 'Address', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(8),
        sublocation: z.string().min(1),
        status: z.string(),
        loginMethod: z.string().min(1),
        address: z.string().optional(),
    }),
}

/* ======================================================
   GROUP
====================================================== */

export const groupFormConfig = {
    title: 'Create Group',
    submitLabel: 'Create Group',
    fields: [
        { name: 'name', label: 'Group Name', type: 'text', colSpan: 1 },
        { name: 'location', label: 'Location', type: 'select', colSpan: 1 },

        { name: 'project', label: 'Project', type: 'select', colSpan: 1 },

        { name: 'note', label: 'Additional Note', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        name: z.string().min(1),
        location: z.string().min(1),
        project: z.string().min(1),
        note: z.string().optional(),
    }),
}

/* ======================================================
   IP ADDRESS
====================================================== */

export const ipAddressFormConfig = {
    title: 'Add IP Address',
    submitLabel: 'Add IP Address',
    fields: [
        { name: 'ip', label: 'IP Address', type: 'text', colSpan: 1 },
        { name: 'name', label: 'IP Address Name', type: 'text', colSpan: 1 },

        {
            name: 'sublocation',
            label: 'Client Sub Location',
            type: 'select',
            colSpan: 1,
        },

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

        { name: 'note', label: 'Additional Note', type: 'textarea', colSpan: 2 },
    ] as FormFieldConfig[],
    validationSchema: z.object({
        ip: z.string().min(7),
        name: z.string().min(1),
        sublocation: z.string().min(1),
        status: z.string(),
        note: z.string().optional(),
    }),
}



/* ======================================================
   Tasks
====================================================== */

export const taskFormConfig = {
    title: 'Create Task',
    submitLabel: 'Create Task',
    fields: [
        { name: 'taskNo', label: 'Task No. (T-110011)', type: 'text', colSpan: 1 },
        { name: 'taskTitle', label: 'Task Title', type: 'text', colSpan: 1 },

        { name: 'createdBy', label: 'Created By', type: 'select', colSpan: 1 },
        { name: 'assignedTo', label: 'Assigned To', type: 'select', colSpan: 1 },

        { name: 'workingBy', label: 'Working By', type: 'select', colSpan: 1 },
        {
            name: 'priority',
            label: 'Priority',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Low', value: 'low' },
                { label: 'Medium', value: 'medium' },
                { label: 'High', value: 'high' },
                { label: 'Critical', value: 'critical' },
            ],
        },

        {
            name: 'taskStatus',
            label: 'Task Status',
            type: 'select',
            colSpan: 1,
            options: [
                { label: 'Open', value: 'open' },
                { label: 'In Progress', value: 'in_progress' },
                { label: 'Completed', value: 'completed' },
                { label: 'On Hold', value: 'on_hold' },
            ],
        },

        { name: 'project', label: 'Project', type: 'select', colSpan: 1 },

        { name: 'additionalNote', label: 'Additional Note', type: 'textarea', colSpan: 2, rows: 4 },
        { name: 'remark', label: 'Remark / Chat', type: 'textarea', colSpan: 2, rows: 4 },

        { name: 'attachment', label: 'Attachment', type: 'text', colSpan: 1 },

        { name: 'reminderTime', label: 'Reminder Time', type: 'date', colSpan: 1 },
        { name: 'completeTime', label: 'Complete Time', type: 'date', colSpan: 1 },

        { name: 'reviewedTime', label: 'Reviewed Time', type: 'date', colSpan: 1 },
        { name: 'deletedTime', label: 'Deleted Time', type: 'date', colSpan: 1 },
        { name: 'readingTime', label: 'Reading Time', type: 'date', colSpan: 1 },
    ] as FormFieldConfig[],

    validationSchema: z.object({
        taskNo: z.string().min(1),
        taskTitle: z.string().min(1),

        createdBy: z.string().min(1),
        assignedTo: z.string().min(1),
        workingBy: z.string().optional(),

        priority: z.string(),
        taskStatus: z.string(),

        project: z.string().min(1),

        additionalNote: z.string().optional(),
        remark: z.string().optional(),

        attachment: z.string().optional(),

        reminderTime: z.string().optional(),
        completeTime: z.string().optional(),
        reviewedTime: z.string().optional(),
        deletedTime: z.string().optional(),
        readingTime: z.string().optional(),
    }),
}




/* ======================================================
   CENTRAL EXPORT MAP
====================================================== */

export const FORM_CONFIG_MAP = {
    clientGroup: clientGroupFormConfig,
    clientCompany: clientCompanyFormConfig,
    clientLocation: clientLocationFormConfig,
    clientSubLocation: clientSubLocationFormConfig,
    project: projectFormConfig,
    user: userFormConfig,
    group: groupFormConfig,
    ipAddress: ipAddressFormConfig,
    task: taskFormConfig,
} as const

export type FormEntityKey = keyof typeof FORM_CONFIG_MAP
