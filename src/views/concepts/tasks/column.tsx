import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type TaskRow = {
    id: string
    taskNo: string
    taskTitle: string
    priority?: string
    taskStatus: string
    deadline?: string
    projectId?: string
    project?: {
        projectName: string
    }
    assignedTo?: string
    assignee?: {
        firstName: string
        lastName: string
    }
    createdBy?: string
    creator?: {
        firstName: string
        lastName: string
    }
    targetGroupId?: string
    targetGroup?: {
        groupName: string
    }
}

/* ================= ACTION HANDLERS ================= */

type TaskTableActions = {
    onEdit?: (row: TaskRow) => void
    onView?: (row: TaskRow) => void
    onCopy?: (row: TaskRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const taskColumns = (
    actions: TaskTableActions
): ColumnDef<TaskRow>[] => {
    const { onEdit, onView, onCopy } = actions

    return [
        {
            id: 'action',
            header: 'Action',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <Tooltip title="Edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </Tooltip>
                        )}
                        {onView && (
                            <Tooltip title="View">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </Tooltip>
                        )}
                        {onCopy && (
                            <Tooltip title="Copy">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onCopy(data)}
                                >
                                    <TbCopy />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                )
            },
        },
        {
            header: '#',
            id: 'row_index',
        },
        {
            header: 'Task No.',
            accessorKey: 'taskNo',
        },
        {
            header: 'Title',
            accessorKey: 'taskTitle',
        },
        {
            header: 'Project',
            accessorKey: 'project.projectName',
        },
        {
            header: 'Assignee',
            accessorKey: 'assignee',
            cell: ({ row }) => {
                const assignee = row.original.assignee
                return assignee ? `${assignee.firstName} ${assignee.lastName}` : '-'
            }
        },
        {
            header: 'Group',
            accessorKey: 'targetGroup.groupName',
        },
        {
            header: 'Deadline',
            accessorKey: 'deadline',
            cell: ({ row }) => row.original.deadline ? new Date(row.original.deadline).toLocaleDateString() : '-'
        },
        {
            header: 'Status',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Priority',
            accessorKey: 'priority',
        },
    ]
}
