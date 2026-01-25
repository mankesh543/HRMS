import { useMemo, useState, useRef } from 'react'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Segment from '@/components/ui/Segment'
import Dialog from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import ScrollBar from '@/components/ui/ScrollBar'
import { FormItem } from '@/components/ui/Form'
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

    const roleNameRef = useRef<HTMLInputElement>(null)
    const descriptionRef = useRef<HTMLTextAreaElement>(null)

    const newId = useUniqueId('role-')

    const handleClose = () => {
        setRoleDialog({
            type: '',
            open: false,
        })
    }

    const handleUpdate = async () => {
        if (!selectedRole) return

        const roleToUpdate = roleList.find(r => r.id === selectedRole)
        if (!roleToUpdate) return

        await apiPatchRolesPermissionsRole(selectedRole, {
            name: roleToUpdate.name,
            description: roleToUpdate.description,
            accessRight: roleToUpdate.accessRight
        })

        mutate()
        handleClose()
        await sleep(300)
        setSelectedRole('')
    }

    const handleDelete = async () => {
        if (!selectedRole || !window.confirm('Are you sure you want to delete this role?')) return

        await apiDeleteRolesPermissionsRole(selectedRole)
        mutate()
        handleClose()
        await sleep(300)
        setSelectedRole('')
    }

    const handleSubmit = async () => {
        const payload = {
            name: roleNameRef.current?.value || `Untitle-${newId}`,
            description: descriptionRef.current?.value || '',
            accessRight,
        }

        await apiPostRolesPermissionsRole(payload)
        mutate()
        handleClose()
    }

    const modules = useMemo(() => {
        return roleList.find((role) => role.id === selectedRole)
    }, [selectedRole, roleList])

    const isViewMode = roleDialog.type === 'view'

    const handleChange = (val: string[], key: string) => {
        if (isViewMode) return

        if (roleDialog.type === 'new') {
            setAccessRight((prev) => ({
                ...prev,
                [key]: val,
            }))
        }

        if (roleDialog.type === 'edit') {
            const newRoleList = structuredClone(roleList).map((role) => {
                if (role.id === selectedRole) {
                    role.accessRight[key] = val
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
        if (typeof rights === 'string') {
            try {
                return JSON.parse(rights)
            } catch {
                return {}
            }
        }
        return rights
    }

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
                        : isViewMode
                            ? `View ${modules?.name}`
                            : modules?.name}
                </h4>
                <div className="mt-6 max-h-[70vh] overflow-y-auto pr-2">
                    <div className="px-1 space-y-10 pb-6">
                        {roleDialog.type === 'new' && (
                            <div className="grid grid-cols-2 md:grid-cols-1 gap-6 rounded-2xl ">
                                <FormItem label="Role Name" asterisk>
                                    <Input ref={roleNameRef} placeholder="Enter the Role" />
                                </FormItem>
                                <FormItem label="Description">
                                    <Input ref={descriptionRef} textArea placeholder="Role description..." />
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
                                            <div className="flex-1">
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
                                                            disabled={isViewMode}
                                                        >
                                                            {({ active, onSegmentItemClick, disabled }) => (
                                                                <Button
                                                                    variant={active ? 'solid' : 'default'}
                                                                    active={active}
                                                                    type="button"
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
                                                                            isViewMode && active && 'opacity-100',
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
                        {isViewMode ? 'Close' : 'Cancel'}
                    </Button>
                    {isViewMode && (
                        <Button
                            variant="default"
                            size="md"
                            color="red-600"
                            icon={<TbTrash />}
                            onClick={handleDelete}
                            className="font-bold px-6 rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-600 dark:hover:bg-red-950"
                        >
                            Delete Role
                        </Button>
                    )}
                    {!isViewMode && (
                        <Button
                            variant="solid"
                            size="lg"
                            className="px-10 rounded-xl shadow-lg shadow-blue-500/20 font-bold bg-primary hover:bg-primary-mild"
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
