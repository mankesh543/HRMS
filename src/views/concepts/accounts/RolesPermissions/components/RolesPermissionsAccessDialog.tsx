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
import {
    TbUserCog,
    TbBox,
    TbSettings,
    TbFiles,
    TbFileChart,
    TbCheck,
    TbUsersGroup,
    TbBuilding,
    TbMapPin,
    TbMapPins,
    TbClipboardList,
    TbUsers,
    TbGlobe,
    TbSubtask,
    TbReportAnalytics,
} from 'react-icons/tb'
import type { MutateRolesPermissionsRolesResponse, Roles } from '../types'
import type { ReactNode } from 'react'

type RolesPermissionsAccessDialog = {
    roleList: Roles
    mutate: MutateRolesPermissionsRolesResponse
}

const moduleIcon: Record<string, ReactNode> = {
    client_group: <TbUsersGroup />,
    client_company: <TbBuilding />,
    client_location: <TbMapPin />,
    client_sublocation: <TbMapPins />,
    project: <TbClipboardList />,
    users: <TbUserCog />,
    group: <TbUsers />,
    ip_address: <TbGlobe />,
    task: <TbSubtask />,
    task_advance: <TbReportAnalytics />,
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
        handleClose()
        await sleep(300)
        setSelectedRole('')
    }

    const handleSubmit = async () => {
        const newRoleList = structuredClone(roleList)
        newRoleList.push({
            id: newId,
            name: roleNameRef.current?.value || `Untitle-${newId}`,
            description: descriptionRef.current?.value || '',
            users: [],
            accessRight,
        })
        mutate(newRoleList, false)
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

    return (
        <Dialog
            isOpen={roleDialog.open}
            width={900}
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
                <div className="mt-6 max-h-[70vh] overflow-y-auto pr-2 no-scrollbar">
                    <div className="px-1 space-y-10 pb-6">
                        {roleDialog.type === 'new' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-800/40 p-5 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                                <FormItem label="Role Name" asterisk>
                                    <Input ref={roleNameRef} placeholder="e.g. Sales Manager" />
                                </FormItem>
                                <FormItem label="Description">
                                    <Input ref={descriptionRef} textArea placeholder="Role description..." />
                                </FormItem>
                            </div>
                        )}

                        {Object.entries(groupedModules).map(([category, categoryModules]) => (
                            <div key={category} className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-6 w-1 bg-primary rounded-full" />
                                    <h5 className="text-gray-900 dark:text-gray-100 font-extrabold uppercase tracking-widest text-[11px]">
                                        {category}
                                    </h5>
                                    <div className="h-[1px] flex-1 bg-gray-100 dark:bg-gray-800" />
                                </div>
                                <div className="grid grid-cols-1 gap-4">
                                    {categoryModules.map((module) => (
                                        <div
                                            key={module.id}
                                            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 py-6 border-b border-gray-100 dark:border-gray-800 last:border-0"
                                        >
                                            <div className="flex flex-col lg:max-w-[40%] flex-1">
                                                <h6 className="font-bold text-[15px] text-gray-900 dark:text-gray-100">
                                                    {module.name}
                                                </h6>
                                                <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                                                    {module.description}
                                                </p>
                                            </div>
                                            <div className="flex-1 overflow-x-auto no-scrollbar">
                                                <Segment
                                                    className="bg-transparent dark:bg-transparent border-0 flex flex-nowrap items-center gap-2 min-w-max px-1"
                                                    selectionType="multiple"
                                                    value={
                                                        roleDialog.type === 'new'
                                                            ? accessRight[module.id] || []
                                                            : modules?.accessRight[module.id] || []
                                                    }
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
                                                                        'min-w-[90px] text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5',
                                                                        !active && 'border-gray-200 dark:border-gray-700 text-gray-500 bg-white dark:bg-gray-800',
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
                        size="sm"
                        onClick={handleClose}
                        className="font-bold hover:bg-gray-100 dark:hover:bg-gray-800 px-6 rounded-xl"
                    >
                        {isViewMode ? 'Close' : 'Cancel'}
                    </Button>
                    {!isViewMode && (
                        <Button
                            variant="solid"
                            size="sm"
                            className="px-10 rounded-xl shadow-lg shadow-blue-500/20 font-bold bg-blue-600 hover:bg-blue-700"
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
