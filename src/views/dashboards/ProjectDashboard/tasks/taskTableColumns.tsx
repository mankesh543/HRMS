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
            header: 'Assigned To',
            accessorKey: 'assignedTo',
        },
        {
            header: 'Priority',
            accessorKey: 'priority',
        },
        {
            header: 'Attachment',
            accessorKey: 'attachment',
        },
        {
            header: 'Project',
            accessorKey: 'project',
        },
        {
            header: 'Task Status',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Created By',
            accessorKey: 'createdBy',
        },
        {
            header: 'Last Update Time',
            accessorKey: 'lastUpdateTime',
        },
        {
            header: 'Reminder Time',
            accessorKey: 'reminderTime',
        },
        {
            header: 'Reviewed Time',
            accessorKey: 'reviewedTime',
        },
        {
            header: 'Complete Time',
            accessorKey: 'completeTime',
        },
        {
            header: 'Deleted Time',
            accessorKey: 'deletedTime',
        },
        {
            header: 'Remark',
            accessorKey: 'remarkChat',
        },
    ]
}
