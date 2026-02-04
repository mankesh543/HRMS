import PermissionCheck from '@/components/shared/PermissionCheck'
import appConfig from '@/configs/app.config'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbHistory, TbPaperclip, TbBellFilled, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'
import { formatDate, formatDateList } from '@/utils/dateHelper'
import { TaskViewMode } from '@/services/TaskService'
import { downloadFile } from '@/utils/downloadFile'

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
    deletedTime?: string
    readingTime?: string
    document?: string
    remarkChat?: string
    project?: { projectName: string }
    assignee?: { id?: string; teamName?: string; email?: string; userName?: string }
    creator?: { teamName?: string; email?: string; userName?: string }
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
            enableSorting: false,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3 pr-4 h-full">
                        {onEdit && (canEdit || data.createdBy === currentUserId) && (
                            <Tooltip title="Edit Task">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary transition-colors flex items-center justify-center"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </Tooltip>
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
            cell: ({ row }) => row.original.taskNo || '-',
        },
        {
            header: 'Task Title',
            id: 'taskTitle',
            accessorKey: 'taskTitle',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => {
                const status = row.original.taskStatus
                const title = row.original.taskTitle || '-'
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
            enableSorting: false,
            cell: ({ row: { original } }) => {
                const row = original
                if (row.targetGroup) {
                    const groupName = row.targetGroup.groupName
                    const assigneeName = row.assignee
                        ? row.assignee.teamName || row.assignee.userName
                        : null
                    return `👥 ${assigneeName || groupName}`
                }
                if (row.assignee) {
                    return row.assignee.teamName || row.assignee.userName || row.assignee.email || '-'
                }
                if (row.targetTeam) return row.targetTeam.teamName
                return '-'
            },
        },
        {
            header: 'Priority',
            id: 'priority',
            accessorKey: 'priority',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.priority || '-',
        },
        {
            header: 'Document',
            id: 'document',
            size: 120,
            enableSorting: false,
            cell: ({ row }) => {
                const { document } = row.original
                if (!document || typeof document !== 'string') return <span>-</span>
                const files = document.split(',').map(s => s.trim()).filter(Boolean)
                if (files.length === 0) return <span>-</span>
                const baseUrl = appConfig.apiBaseUrl
                return (
                    <div className="flex justify-center gap-1">
                        {files.map((file, index) => {
                            let fullUrl = file.startsWith('http') ? file : `${baseUrl}${file}`
                            const fileName = file.split('/').pop() || 'attachment'
                            return (
                                <Tooltip key={index} title={`Download: ${fileName}`}>
                                    <button
                                        type="button"
                                        className="text-xl hover:text-primary transition-colors cursor-pointer text-slate-500 flex items-center justify-center p-1"
                                        onClick={(e) => {
                                            e.preventDefault()
                                            downloadFile(fullUrl, fileName)
                                        }}
                                    >
                                        <TbPaperclip />
                                    </button>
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
            enableSorting: false,
            cell: ({ row }) => row.original.project?.projectName || '-',
        },
        {
            header: 'Status',
            id: 'taskStatus',
            accessorKey: 'taskStatus',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.taskStatus || '-',
        },
        {
            header: 'Created By',
            id: 'createdBy',
            size: 150,
            enableSorting: false,
            cell: ({ row: { original } }) => {
                const row = original
                if (row.creator) {
                    return row.creator.teamName || row.creator.userName || row.creator.email || '-'
                }
                return '-'
            },
        },
        {
            header: 'Created Time',
            id: 'createdTime',
            size: 150,
            cell: ({ row }) => row.original.createdTime ? formatDate(row.original.createdTime) : '-',
        },
        {
            header: 'Edit Time',
            id: 'editTime',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => {
                if (!row.original.editTime || !Array.isArray(row.original.editTime) || row.original.editTime.length === 0) return '-'
                return formatDateList(row.original.editTime)
            },
        },
        {
            header: 'Reminder Time',
            id: 'reminderTime',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => formatDateList(row.original.reminderTime) || '-',
        },
        {
            header: 'In Review Time',
            id: 'reviewedTime',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => formatDateList(row.original.reviewedTime) || '-',
        },
        {
            header: 'Completed Time',
            id: 'completeTime',
            size: 150,
            cell: ({ row }) => row.original.completeTime ? formatDate(row.original.completeTime) : '-',
        },
        {
            header: 'Remark',
            id: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remarkChat || row.original.additionalNote || '-',
        },
    ]
}
