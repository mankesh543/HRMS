import PermissionCheck from '@/components/shared/PermissionCheck'
import appConfig from '@/configs/app.config'
import Tooltip from '@/components/ui/Tooltip'
import Checkbox from '@/components/ui/Checkbox'
import { TbPencil, TbEye, TbCheck, TbInfoCircle, TbHistory, TbPaperclip, TbBellFilled, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'
import { formatDate, formatDateList } from '@/utils/dateHelper'
import { TaskViewMode } from '@/services/TaskService'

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
    createdTime?: string
    editTime?: string
    completeTime?: string
    taskStatus?: string
    reviewedTime?: string
    reminderTime?: string
    deletedTime?: string // Conserving type just in case, but column removed
    readingTime?: string
    document?: string
    remarkChat?: string
    project?: { projectName: string }
    assignee?: { id?: string; firstName?: string; lastName?: string; email?: string; userName?: string; teamName?: string }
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
    onComplete?: (row: TaskRow) => void
    onViewDetails?: (row: TaskRow) => void
    onViewActivityLog?: (row: TaskRow) => void
    onSendReminder?: (row: TaskRow) => void
    currentUserId?: string
    canEdit?: boolean
    viewMode?: string
}

/* ================= COLUMNS ================= */

export const taskColumns = (
    actions: TaskTableActions
): ColumnDef<TaskRow>[] => {
    const { onEdit, onView, currentUserId, canEdit, onCopy } = actions

    return [
        {
            header: '#',
            id: 'row_index',
        },
        {
            id: 'action',
            header: 'Action',
            size: 180,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3 pr-4 h-full">
                        {(onEdit && canEdit) && (data.createdBy === currentUserId || canEdit) && (
                            <PermissionCheck module="task" action="edit">
                                <Tooltip title="Edit Task">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="task" action="view">
                                <Tooltip title="View Task Details">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="task" action="add">
                                <Tooltip title="Copy Task">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                        onClick={() => onCopy(data)}
                                    >
                                        <TbCopy />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {actions.onViewActivityLog && (
                            <PermissionCheck module="task" action="view">
                                <Tooltip title="Activity Log">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                        onClick={() => actions.onViewActivityLog?.(data)}
                                    >
                                        <TbHistory />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {actions.onSendReminder &&
                            data.taskStatus === 'Pending' &&
                            (data.createdBy === currentUserId || canEdit) &&
                            (actions.viewMode === TaskViewMode.TEAM_PENDING ||
                                (actions.viewMode === TaskViewMode.ALL && data.assignedTo !== currentUserId && data.targetTeamId !== currentUserId)) && (
                                <Tooltip title="Send Reminder">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                        onClick={() => actions.onSendReminder?.(data)}
                                    >
                                        <TbBellFilled />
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
            size: 120,
        },
        {
            header: 'Task Title',
            id: 'taskTitle',
            accessorKey: 'taskTitle',
            size: 200,
            cell: ({ row }) => {
                const status = row.original.taskStatus
                const title = row.original.taskTitle
                return (
                    <span className={status === 'Completed' ? 'line-through opacity-50' : ''}>
                        {title}
                    </span>
                )
            }
        },
        {
            header: 'Assigned To',
            id: 'assignedTo',
            size: 180,
            accessorFn: (row) => {
                // Priority: Assignee (User) -> Target Team -> Target Group
                if (row.assignee) {
                    const parts = [row.assignee.firstName, row.assignee.lastName].filter(Boolean)
                    let name = parts.length > 0
                        ? parts.join(' ')
                        : (row.assignee.teamName || row.assignee.email || row.assignee.userName || 'Unknown User')
                    return name
                }

                // Fallback for Team (Check Object first, then try ID lookup if data is missing)
                if (row.targetTeam) {
                    let teamName = `${row.targetTeam.teamName}`
                    return teamName
                }

                // Fallback for Group
                if (row.targetGroup) {
                    return `👥 ${row.targetGroup.groupName}`
                }

                // Explicit Debugging: If ID exists but no object, it means backend didn't join it or data is corrupt
                if (row.assignedTo || row.targetTeamId || row.targetGroupId) {
                    if (row.targetTeamId) return `👥 Team ID: ${row.targetTeamId.substring(0, 8)}...`
                    if (row.targetGroupId) return `📁 Group ID: ${row.targetGroupId.substring(0, 8)}...`
                    if (row.assignedTo) {
                        return `👤 User ID: ${row.assignedTo.substring(0, 8)}...`
                    }
                    return 'Loading...'
                }

                return '-'
            },
        },
        {
            header: 'Priority',
            id: 'priority',
            accessorKey: 'priority',
            size: 100,
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <span>{row.original.priority}</span>
                </div>
            )
        },
        {
            header: 'Document',
            id: 'document',
            size: 120,
            cell: ({ row }) => {
                const { document } = row.original
                if (!document || typeof document !== 'string') return <div className="flex justify-center">-</div>

                const files = document.split(',').map(s => s.trim()).filter(Boolean)
                const baseUrl = appConfig.apiBaseUrl

                return (
                    <div className="flex justify-center gap-1">
                        {files.map((file, index) => {
                            let fullUrl = file.startsWith('http') ? file : `${baseUrl}${file}`

                            // If it's a Cloudinary URL, force download using fl_attachment
                            if (fullUrl.includes('cloudinary.com') && fullUrl.includes('/upload/')) {
                                fullUrl = fullUrl.replace('/upload/', '/upload/fl_attachment/')
                            }

                            const fileName = file.split('/').pop() || 'attachment'

                            return (
                                <Tooltip key={index} title={`Download: ${fileName}`}>
                                    <a
                                        href={fullUrl}
                                        rel="noopener noreferrer"
                                        download={fileName}
                                        className="text-xl hover:text-primary transition-colors cursor-pointer text-slate-500"
                                    >
                                        <TbPaperclip />
                                    </a>
                                </Tooltip>
                            )
                        })}
                    </div>
                )
            },
        },
        {
            header: 'Project',
            id: 'project',
            size: 150,
            accessorFn: (row) => row.project?.projectName || '-',
        },
        {
            header: 'Status',
            id: 'taskStatus',
            accessorKey: 'taskStatus',
            size: 100,
        },
        {
            header: 'Created By',
            id: 'createdBy',
            size: 150,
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
            header: 'Created Time',
            id: 'createdTime',
            size: 150,
            accessorFn: (row) => formatDate(row.createdTime),
        },
        {
            header: 'Edit Time',
            id: 'editTime',
            size: 150,
            accessorFn: (row) => {
                // Return '-' if no edit time entries exist
                if (!row.editTime || !Array.isArray(row.editTime) || row.editTime.length === 0) {
                    return '-'
                }
                // Return '-' if there is only one edit entry and it's the same as createdTime (init entry)
                if (row.editTime.length === 1 && row.editTime[0] === row.createdTime) {
                    return '-'
                }
                return formatDateList(row.editTime)
            },
        },
        {
            header: 'Reminder Time',
            id: 'reminderTime',
            size: 150,
            accessorFn: (row) => formatDateList(row.reminderTime),
        },
        {
            header: 'In Review Time',
            id: 'reviewedTime',
            size: 150,
            accessorFn: (row) => formatDateList(row.reviewedTime),
        },
        {
            header: 'Completed Time',
            id: 'completeTime',
            size: 150,
            accessorFn: (row) => formatDate(row.completeTime),
        },
        {
            header: 'Remark',
            id: 'remarkChat',
            accessorKey: 'remarkChat',
            size: 200,
        },
    ]
}
