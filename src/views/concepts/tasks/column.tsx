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
            header: '#',
            id: 'row_index',
        },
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
            accessorFn: (row: any) => {
                if (row.assignee) {
                    const name = [row.assignee.firstName, row.assignee.lastName].filter(Boolean).join(' ')
                    return name || row.assignee.email || row.assignee.userName || 'Unknown User'
                }
                if (row.targetTeam) return `👥 ${row.targetTeam.teamName}`
                if (row.targetGroup) return `📁 ${row.targetGroup.groupName}`
                return '-'
            },
        },
        {
            header: 'Priority',
            id: 'priority',
            accessorKey: 'priority',
        },
        {
            header: 'Attachment',
            id: 'attachment',
            accessorFn: (row: any) => row.attachment ? '📎 View' : '-',
        },
        {
            header: 'Project',
            id: 'project',
            accessorFn: (row: any) => row.project?.projectName || '-',
        },
        {
            header: 'Task Status',
            id: 'taskStatus',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Created By',
            id: 'createdBy',
            accessorFn: (row: any) => {
                if (row.creator) {
                    const name = [row.creator.firstName, row.creator.lastName].filter(Boolean).join(' ')
                    return name || row.creator.email || row.creator.userName || 'Unknown User'
                }
                return '-'
            },
        },
        {
            header: 'Last Update Time',
            id: 'lastUpdateTime',
            accessorFn: (row: any) => row.updatedAt ? new Date(row.updatedAt).toLocaleString() : '-',
        },
        {
            header: 'Reminder Time',
            id: 'reminderTime',
            accessorFn: (row: any) => row.reminderTime ? new Date(row.reminderTime).toLocaleString() : '-',
        },
        {
            header: 'Reviewed Time',
            id: 'reviewedTime',
            accessorFn: (row: any) => row.reviewedTime ? new Date(row.reviewedTime).toLocaleString() : '-',
        },
        {
            header: 'Complete Time',
            id: 'completeTime',
            accessorFn: (row: any) => row.completeTime ? new Date(row.completeTime).toLocaleString() : '-',
        },
        {
            header: 'Deleted Time',
            id: 'deletedTime',
            accessorFn: (row: any) => row.deletedTime ? new Date(row.deletedTime).toLocaleString() : '-',
        },
        {
            header: 'Remark',
            id: 'remarkChat',
            accessorKey: 'additionalNote',
        },
    ]
}
