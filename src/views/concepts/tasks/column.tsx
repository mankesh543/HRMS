import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'
import { formatDate, formatDateList } from '@/utils/dateHelper'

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
    deletedTime?: string // Conserving type just in case, but column removed
    readingTime?: string
    attachment?: string
    remarkChat?: string
    project?: { projectName: string }
    assignee?: { firstName?: string; lastName?: string; email?: string; userName?: string; teamName?: string }
    creator?: { firstName?: string; lastName?: string; email?: string; userName?: string }
    targetTeam?: { teamName: string }
    targetGroup?: { groupName: string }
    targetTeamId?: string
    targetGroupId?: string
    assigneeId?: string
}

/* ================= ACTIONS ================= */

type TaskTableActions = {
    onEdit?: (row: TaskRow) => void
    onView?: (row: TaskRow) => void
    onCopy?: (row: TaskRow) => void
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
            accessorFn: (row) => {
                // Priority: Assignee (User) -> Target Team -> Target Group
                if (row.assignee) {
                    const parts = [row.assignee.firstName, row.assignee.lastName].filter(Boolean)
                    if (parts.length > 0) return parts.join(' ')
                    return row.assignee.teamName || row.assignee.email || row.assignee.userName || 'Unknown User'
                }

                // Fallback for Team (Check Object first, then try ID lookup if data is missing)
                if (row.targetTeam) {
                    return `👥 ${row.targetTeam.teamName}`
                }

                // Fallback for Group
                if (row.targetGroup) {
                    return `📁 ${row.targetGroup.groupName}`
                }

                // Explicit Debugging: If ID exists but no object, it means backend didn't join it or data is corrupt
                if (row.assignedTo || row.targetTeamId || row.targetGroupId) {
                    console.warn(`Task [${row.taskNo}] has assignment but missing details. User:${row.assignedTo}, Team:${row.targetTeamId}, Group:${row.targetGroupId}`, row)

                    // Fallback to showing ID if name is missing (so user knows SOMETHING is there)
                    if (row.targetTeamId) return `👥 Team ID: ${row.targetTeamId.substring(0, 8)}...`
                    if (row.targetGroupId) return `📁 Group ID: ${row.targetGroupId.substring(0, 8)}...`
                    if (row.assignedTo) return `👤 User ID: ${row.assignedTo.substring(0, 8)}...`

                    return 'Loading...'
                }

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
            accessorFn: (row) => row.attachment ? '📎 View' : '-',
        },
        {
            header: 'Project',
            id: 'project',
            accessorFn: (row) => row.project?.projectName || '-',
        },
        {
            header: 'Task Status',
            id: 'taskStatus',
            accessorKey: 'taskStatus',
        },
        {
            header: 'Created By',
            id: 'createdBy',
            accessorFn: (row) => {
                if (row.creator) {
                    const parts = [row.creator.firstName, row.creator.lastName].filter(Boolean)
                    if (parts.length > 0) return parts.join(' ')
                    return row.creator.email || row.creator.userName || 'Unknown User'
                }
                return '-'
            },
        },
        {
            header: 'Create Time',
            id: 'creatingTime',
            accessorFn: (row) => formatDate(row.creatingTime),
        },
        {
            header: 'Last Update Time',
            id: 'lastUpdateTime',
            accessorFn: (row) => formatDate(row.lastUpdateTime || (row as any).updatedAt),
        },
        {
            header: 'Reminder Time',
            id: 'reminderTime',
            accessorFn: (row) => formatDateList(row.reminderTime),
        },
        {
            header: 'In Review Time',
            id: 'reviewedTime',
            accessorFn: (row) => formatDate(row.reviewedTime),
        },
        {
            header: 'Completed Time',
            id: 'completeTime',
            accessorFn: (row) => formatDate(row.completeTime),
        },
        {
            header: 'Remark',
            id: 'remarkChat',
            accessorKey: 'additionalNote',
        },
    ]
}
