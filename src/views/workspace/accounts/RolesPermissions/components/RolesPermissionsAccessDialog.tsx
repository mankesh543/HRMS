import { useMemo, useState, useEffect } from 'react'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Segment from '@/components/ui/Segment'
import Dialog from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import ScrollBar from '@/components/ui/ScrollBar'
import { FormItem } from '@/components/ui/Form'
import { Notification, toast } from '@/components/ui'
import hooks from '@/components/ui/hooks'
import { useRolePermissionsStore } from '../store/rolePermissionsStore'
import { accessModules } from '../constants'
import classNames from '@/utils/classNames'
import isLastChild from '@/utils/isLastChild'
import sleep from '@/utils/sleep'
import { TbCheck, TbTrash } from 'react-icons/tb'
import {
    apiPostRolesPermissionsRole,
    apiPatchRolesPermissionsRole,
    apiDeleteRolesPermissionsRole
} from '@/services/AccontsService'
import type { MutateRolesPermissionsRolesResponse, Roles } from '../types'
import type { ReactNode } from 'react'

type RolesPermissionsAccessDialog = {
    roleList: Roles
    mutate: MutateRolesPermissionsRolesResponse
}


const { useUniqueId } = hooks

const RolesPermissionsAccessDialog = ({
    roleList,
    mutate,
}: RolesPermissionsAccessDialog) => {
    const { selectedRole, setSelectedRole, setRoleDialog, roleDialog } =
        useRolePermissionsStore()

    const [accessRight, setAccessRight] = useState<Record<string, string[]>>({})
    const [roleName, setRoleName] = useState('')
    const [roleDescription, setRoleDescription] = useState('')

    const newId = useUniqueId('role-')

    const handleClose = () => {
        setRoleDialog({
            type: '',
            open: false,
        })
        setSelectedRole('')
    }

    const isAdminRoleName = (name?: string) => {
        if (!name) return false
        const normalized = name.trim().replace(/\s+/g, '_').toUpperCase()
        return normalized === 'ADMIN' || normalized === 'SUPER_ADMIN'
    }

    // Helper function to transform flat "others.calendar" format to nested format
    const transformToNestedFormat = (flatRights: Record<string, any>): Record<string, any> => {
        const result: Record<string, any> = {};

        for (const [key, value] of Object.entries(flatRights)) {
            // Skip if value is already a nested object (not an array)
            if (!Array.isArray(value) && typeof value === 'object') {
                // Already nested format, just copy
                result[key] = value;
                continue;
            }

            if (key.includes('.')) {
                const [parentKey, childKey] = key.split('.');
                if (!result[parentKey]) {
                    result[parentKey] = {};
                }
                result[parentKey][childKey] = value;
            } else {
                result[key] = value;
            }
        }

        return result;
    }

    const handleUpdate = async () => {
        if (!selectedRole) return

        const roleToUpdate = roleList.find(r => r.id === selectedRole)
        if (!roleToUpdate) return
        if (isAdminRoleName(roleToUpdate.name)) return

        const nextName = roleName.trim() || roleToUpdate.name
        const nextDescription = roleDescription ?? roleToUpdate.description

        // First flatten, then transform back to nested format before saving
        const flattenedRights = flattenNestedRights(roleToUpdate.accessRight || {});
        const transformedAccessRight = transformToNestedFormat(flattenedRights);

        try {
            await apiPatchRolesPermissionsRole(selectedRole, {
                name: nextName,
                description: nextDescription,
                accessRight: transformedAccessRight
            })

            mutate()
            handleClose()
            await sleep(300)
            setSelectedRole('')
        } catch (error: any) {
            toast.push(
                <Notification title="Role update failed" type="danger">
                    {error?.response?.data?.message || 'Unable to update role.'}
                </Notification>,
            )
        }
    }

    const handleDelete = async () => {
        if (!selectedRole || !window.confirm('Are you sure you want to delete this role?')) return

        const roleToDelete = roleList.find(r => r.id === selectedRole)
        if (roleToDelete && isAdminRoleName(roleToDelete.name)) return

        try {
            await apiDeleteRolesPermissionsRole(selectedRole)
            mutate()
            handleClose()
            await sleep(300)
            setSelectedRole('')
        } catch (error: any) {
            toast.push(
                <Notification title="Role delete failed" type="danger">
                    {error?.response?.data?.message || 'Unable to delete role.'}
                </Notification>,
            )
        }
    }

    const handleSubmit = async () => {
        // Transform accessRight to nested format before saving
        const transformedAccessRight = transformToNestedFormat(accessRight)

        const payload = {
            name: roleName.trim() || `Untitle-${newId}`,
            description: roleDescription || '',
            accessRight: transformedAccessRight,
        }

        try {
            await apiPostRolesPermissionsRole(payload)
            mutate()
            handleClose()
        } catch (error: any) {
            toast.push(
                <Notification title="Role create failed" type="danger">
                    {error?.response?.data?.message || 'Unable to create role.'}
                </Notification>,
            )
        }
    }

    const modules = useMemo(() => {
        return roleList.find((role) => role.id === selectedRole)
    }, [selectedRole, roleList])

    const isViewMode = roleDialog.type === 'view'
    const isEditMode = roleDialog.type === 'edit'
    const isNewMode = roleDialog.type === 'new'
    const isSystemRole = !isNewMode && isAdminRoleName(modules?.name)
    const isReadOnly = isViewMode || isSystemRole

    // Helper function to flatten nested permissions format for display
    // Converts { others: { calendar: ["view"] } } to { "others.calendar": ["view"] }
    const flattenNestedRights = (rights: Record<string, any>): Record<string, string[]> => {
        const result: Record<string, string[]> = {};

        for (const [key, value] of Object.entries(rights)) {
            if (Array.isArray(value)) {
                result[key] = value;
            } else if (typeof value === 'object' && value !== null) {
                // This is a nested object like { calendar: ["view"], ai: ["view"] }
                for (const [childKey, childValue] of Object.entries(value)) {
                    if (Array.isArray(childValue)) {
                        result[`${key}.${childKey}`] = childValue;
                    }
                }
            }
        }

        return result;
    }

    const handleChange = (val: string[], key: string) => {
        if (isReadOnly) return

        if (roleDialog.type === 'new') {
            setAccessRight((prev) => ({
                ...prev,
                [key]: val,
            }))
        }

        if (roleDialog.type === 'edit') {
            const newRoleList = structuredClone(roleList).map((role) => {
                if (role.id === selectedRole) {
                    // First flatten the accessRight to ensure consistent format
                    const flattenedRights = flattenNestedRights(role.accessRight || {});
                    // Then update with the new value
                    flattenedRights[key] = val;
                    // Store back the flattened version (will be nested on save)
                    role.accessRight = flattenedRights as any;
                }

                return role
            })

            mutate(newRoleList, false)
        }
    }

    const groupedModules = useMemo(() => {
        return accessModules.reduce(
            (acc, module) => {
                const category = module.category || 'Other'
                if (!acc[category]) {
                    acc[category] = []
                }
                acc[category].push(module)
                return acc
            },
            {} as Record<string, typeof accessModules>,
        )
    }, [])

    const parseAccessRights = (rights: any): Record<string, string[]> => {
        if (!rights) return {}
        let parsed = rights;
        if (typeof rights === 'string') {
            try {
                parsed = JSON.parse(rights)
            } catch {
                return {}
            }
        }
        // Flatten nested structure for display
        return flattenNestedRights(parsed)
    }

    useEffect(() => {
        if (!roleDialog.open) return
        if (isNewMode) {
            setRoleName('')
            setRoleDescription('')
            return
        }
        setRoleName(modules?.name || '')
        setRoleDescription(modules?.description || '')
    }, [roleDialog.open, isNewMode, modules?.name, modules?.description])

    return (
        <Dialog
            isOpen={roleDialog.open}
            width={1100}
            onClose={handleClose}
            onRequestClose={handleClose}
        >
            <div className="flex flex-col h-full max-h-[85vh]">
                <h4 className="font-bold">
                    {roleDialog.type === 'new'
                        ? 'Create role'
                        : isReadOnly
                            ? `View ${modules?.name}`
                            : modules?.name}
                </h4>
                <div className="mt-6 max-h-[70vh] overflow-y-auto pr-2">
                    <div className="px-1 space-y-10 pb-6">
                        {(isNewMode || isEditMode) && (
                            <div className="grid grid-cols-2 md:grid-cols-1 gap-6 rounded-2xl ">
                                <FormItem label="Role Name" asterisk>
                                    <Input
                                        value={roleName}
                                        onChange={(e) => setRoleName(e.target.value)}
                                        placeholder="Enter the Role"
                                        disabled={isSystemRole}
                                    />
                                </FormItem>
                                <FormItem label="Description">
                                    <Input
                                        value={roleDescription}
                                        onChange={(e) => setRoleDescription(e.target.value)}
                                        textArea
                                        placeholder="Role description..."
                                        disabled={isSystemRole}
                                    />
                                </FormItem>
                            </div>
                        )}

                        {Object.entries(groupedModules).map(([category, categoryModules]) => (
                            <div key={category} className="space-y-4">
                                {/* <div className="flex items-center gap-3">
                                    <div className="h-6 w-1 bg-primary rounded-full" />
                                    <h5 className="text-gray-900 dark:text-gray-100 font-extrabold uppercase tracking-widest text-[11px]">
                                        {category}
                                    </h5>
                                    <div className="h-[1px] flex-1 bg-gray-200 dark:bg-gray-600" />
                                </div> */}
                                <div className="grid grid-cols-1 gap-4">
                                    {categoryModules.map((module) => (
                                        <div
                                            key={module.id}
                                            className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 border-gray-200 dark:border-gray-600 border-b"
                                        >
                                            <div className="flex flex-col lg:max-w-[40%] flex-1">
                                                <h6 className="text-[16px] font-bold text-[15px] text-gray-900 dark:text-gray-100">
                                                    {module.name}
                                                </h6>
                                                <p className="text-[14px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                                                    {module.description || ''}
                                                </p>
                                            </div>
                                            <div className="flex-1 flex gap-3 items-center">
                                                {/* All button for multi-option modules */}
                                                {module.accessor.length > 2 && !isReadOnly && (() => {
                                                    const currentValues = (() => {
                                                        const rights = roleDialog.type === 'new'
                                                            ? accessRight
                                                            : parseAccessRights(modules?.accessRight)
                                                        const moduleRights = rights[module.id]
                                                        return Array.isArray(moduleRights) ? moduleRights : []
                                                    })()

                                                    const allValues = module.accessor.map(a => a.value)
                                                    const isAllSelected = allValues.every(v => currentValues.includes(v)) && currentValues.length > 0

                                                    return (
                                                        <Button
                                                            variant={isAllSelected ? "solid" : "default"}
                                                            type="button"
                                                            size="sm"
                                                            className={classNames(
                                                                'min-w-[90px] text-[14px] font-bold px-3 py-1.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5',
                                                                !isAllSelected && 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800',
                                                                isAllSelected && 'shadow-sm shadow-primary/20',
                                                            )}
                                                            customColorClass={() =>
                                                                classNames(
                                                                    isAllSelected && 'bg-primary text-white border-primary ring-0',
                                                                    !isAllSelected && 'hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300',
                                                                )
                                                            }
                                                            onClick={() => {
                                                                // Toggle: If all selected, clear; otherwise select all
                                                                handleChange(isAllSelected ? [] : allValues, module.id)
                                                            }}
                                                        >
                                                            {isAllSelected && <TbCheck className="text-[14px]" />}
                                                            All
                                                        </Button>
                                                    )
                                                })()}
                                                <Segment
                                                    className="bg-transparent dark:bg-transparent border-0 flex flex-nowrap items-center gap-2 min-w-max px-1"
                                                    selectionType="multiple"
                                                    value={(() => {
                                                        const rights = roleDialog.type === 'new'
                                                            ? accessRight
                                                            : parseAccessRights(modules?.accessRight)
                                                        const moduleRights = rights[module.id]
                                                        return Array.isArray(moduleRights) ? moduleRights : []
                                                    })()}
                                                    onChange={(val) =>
                                                        handleChange(val as string[], module.id)
                                                    }
                                                >
                                                    {module.accessor.map((access) => (
                                                        <Segment.Item
                                                            key={module.id + access.value}
                                                            value={access.value}
                                                            disabled={isReadOnly}
                                                        >
                                                            {({ active, onSegmentItemClick, disabled }) => (
                                                                <Button
                                                                    variant={active ? 'solid' : 'default'}
                                                                    active={active}
                                                                    type="button"
                                                                    title={disabled ? 'View Only Mode' : access.label}
                                                                    className={classNames(
                                                                        'min-w-[90px] text-[14px] font-bold px-3 py-1.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5',
                                                                        !active && 'border-gray-200 dark:border-gray-700  bg-white dark:bg-gray-800',
                                                                        active && 'shadow-sm shadow-primary/20',
                                                                    )}
                                                                    size="sm"
                                                                    disabled={disabled}
                                                                    customColorClass={({ active }) =>
                                                                        classNames(
                                                                            active && 'bg-primary text-white border-primary ring-0',
                                                                            isReadOnly && active && 'opacity-100',
                                                                            !active && 'hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300',
                                                                        )
                                                                    }
                                                                    onClick={onSegmentItemClick}
                                                                >
                                                                    {active && <TbCheck className="text-[14px]" />}
                                                                    {access.label}
                                                                </Button>
                                                            )}
                                                        </Segment.Item>
                                                    ))}
                                                </Segment>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end items-center gap-4 mt-8 pt-5 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky bottom-0">
                    <Button
                        variant="plain"
                        size="md"
                        onClick={handleClose}
                        className="font-bold px-6 rounded-xl"
                    >
                        {isReadOnly ? 'Close' : 'Cancel'}
                    </Button>
                    {isViewMode && !isSystemRole && (
                        <Button
                            variant="default"
                            size="md"
                            color="red-600"
                            icon={<TbTrash />}
                            onClick={handleDelete}
                            
                        >
                            Delete Role
                        </Button>
                    )}
                    {!isReadOnly && (
                        <Button
                            variant="solid"
                            size="md"
                            className="px-10 rounded-xl font-bold"
                            onClick={
                                roleDialog.type === 'edit'
                                    ? handleUpdate
                                    : handleSubmit
                            }
                        >
                            {roleDialog.type === 'edit'
                                ? 'Update'
                                : 'Create Role'}
                        </Button>
                    )}
                </div>
            </div>
            <style>
                {`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                `}
            </style>
        </Dialog>
    )
}

export default RolesPermissionsAccessDialog
