import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type TaskRow = {
    id: string
    taskNo?: string
    taskTitle?: string
    createdBy?: string
    assignedTo?: string
    workingBy?: string
    priority?: string
    additionalNote?: string
    creatingTime?: string
    lastUpdateTime?: string
    completeTime?: string
    taskStatus?: string
    reviewedTime?: string
    reminderTime?: string
    deletedTime?: string
    readingTime?: string
    attachment?: string
    remarkChat?: string
    project?: string
}

/* ================= ACTIONS ================= */

type TaskTableActions = {
    onEdit?: (row: TaskRow) => void
    onView?: (row: TaskRow) => void
}

/* ================= COLUMNS ================= */

export const taskColumns = (
    actions: TaskTableActions
): ColumnDef<TaskRow>[] => {
    const { onEdit, onView } = actions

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
                                    className="text-xl cursor-pointer"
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
                                    className="text-xl cursor-pointer"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                )
            },
        },
        {
            header: '#',
        },
        {
            header: 'Task No.',
            accessorKey: 'taskNo',
        },
        {
            header: 'Task Title',
            accessorKey: 'taskTitle',
        },
        {
            header: 'Created By',
            accessorKey: 'createdBy',
        },
        {
            header: 'Assigned To',
            accessorKey: 'assignedTo',
        },
        {
            header: 'Working By',
            accessorKey: 'workingBy',
        },
        {
            header: 'Priority',
            accessorKey: 'priority',
        },
        {
            header: 'Additional Note',
            accessorKey: 'additionalNote',
        },
        {
            header: 'Creating Time',
            accessorKey: 'creatingTime',
        },
        {
            header: 'Last Update Time',
            accessorKey: 'lastUpdateTime',
        },
        {
            header: 'Complete Time',
            accessorKey: 'completeTime',
        },
        {
            header: 'Task Status',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Reviewed Time',
            accessorKey: 'reviewedTime',
        },
        {
            header: 'Reminder Time',
            accessorKey: 'reminderTime',
        },
        {
            header: 'Deleted Time',
            accessorKey: 'deletedTime',
        },
        {
            header: 'Reading Time',
            accessorKey: 'readingTime',
        },
        {
            header: 'Attachment',
            accessorKey: 'attachment',
        },
        {
            header: 'Remark Chat',
            accessorKey: 'remarkChat',
        },
        {
            header: 'Project',
            accessorKey: 'project',
        },
    ]
}
