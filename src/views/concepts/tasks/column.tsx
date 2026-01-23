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
            id: 'row_index',
        },
        {
            header: 'Task No.',
            id: 'taskNo',
            accessorKey: 'taskNo',
        },
        {
            header: 'Task Title',
            id: 'taskTitle',
            accessorKey: 'taskTitle',
        },
        {
            header: 'Assigned To',
            id: 'assignedTo',
            accessorKey: 'assignedTo',
        },
        {
            header: 'Priority',
            id: 'priority',
            accessorKey: 'priority',
        },
        {
            header: 'Attachment',
            id: 'attachment',
            accessorKey: 'attachment',
        },
        {
            header: 'Project',
            id: 'project',
            accessorKey: 'project',
        },
        {
            header: 'Task Status',
            id: 'taskStatus',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Created By',
            id: 'createdBy',
            accessorKey: 'createdBy',
        },
        {
            header: 'Last Update Time',
            id: 'lastUpdateTime',
            accessorKey: 'lastUpdateTime',
        },
        {
            header: 'Reminder Time',
            id: 'reminderTime',
            accessorKey: 'reminderTime',
        },
        {
            header: 'Reviewed Time',
            id: 'reviewedTime',
            accessorKey: 'reviewedTime',
        },
        {
            header: 'Complete Time',
            id: 'completeTime',
            accessorKey: 'completeTime',
        },
        {
            header: 'Deleted Time',
            id: 'deletedTime',
            accessorKey: 'deletedTime',
        },
        {
            header: 'Remark',
            id: 'remarkChat',
            accessorKey: 'remarkChat',
        },
    ]
}
