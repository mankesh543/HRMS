import PermissionCheck from '@/components/shared/PermissionCheck'
import { useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import {
    TbPlus,
    TbPencil,
    TbTrash,
    TbEye,
    TbBellFilled,
    TbChevronDown,
    TbChevronUp,
    TbInfoCircle,
    TbPaperclip,
    TbHistory,
    TbUsers,
} from 'react-icons/tb'
import dayjs from 'dayjs'
import { useNavigate, useLocation } from 'react-router-dom'
import Pagination from '@/components/ui/Pagination'
import appConfig from '@/configs/app.config'
import { apiSendReminder, apiRevertToPending, type Task } from '@/services/TaskService'
import RemarkModal from '@/components/shared/TaskRemarks/RemarkModal'
import TaskDetailModal from '@/components/shared/TaskRemarks/TaskDetailModal'
import { motion, AnimatePresence } from 'framer-motion'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import Tooltip from '@/components/ui/Tooltip'
import { Tag } from '@/components/ui'
import Dialog from '@/components/ui/Dialog'
import { downloadFile } from '@/utils/downloadFile'
import { formatTaskFileName } from '@/utils/taskFileName'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

type TaskTableProps = {
    title: string
    data: Task[]
    count: number
    pagingData?: {
        total: number
        pageIndex: number
        pageSize: number
    }
    createTaskRoute?: string
    viewAllRoute?: string
    currentUserId?: string
    onRefresh?: () => void
    collapsible?: boolean
    defaultCollapsed?: boolean
    onPageChange?: (page: number) => void
}

const labelClass: Record<string, string> = {
    'In Progress': 'bg-sky-200 dark:bg-sky-200 dark:text-gray-900',
    Completed: 'bg-emerald-200 dark:bg-emerald-200 dark:text-gray-900',
    Pending: 'bg-amber-200 dark:bg-amber-200 dark:text-gray-900',
    Critical: 'bg-[#8c62ff] tag border-gray-100 dark:border-gray-700',
    High: 'tag border-gray-100 dark:border-gray-700 bg-emerald-200 dark:bg-emerald-200 text-gray-900 dark:text-gray-900',
    Low: 'bg-purple-200 dark:bg-purple-200 tag border-gray-100 dark:border-gray-700 text-gray-900 dark:text-gray-900',
    Medium: 'tag border-gray-100 dark:border-gray-700 bg-red-200 dark:bg-red-200 text-gray-900 dark:text-gray-900',
}

const TaskTable = ({
    title,
    data,
    count,
    pagingData = { total: count, pageIndex: 1, pageSize: 25 },
    createTaskRoute,
    viewAllRoute,
    currentUserId,
    onRefresh,
    collapsible = false,
    defaultCollapsed = false,
    onPageChange
}: TaskTableProps) => {
    const navigate = useNavigate()
    const location = useLocation()
    const triggerGlobalRefresh = useReusableTableStore((state) => state.triggerRefresh)
    const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([])
    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false)
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)
    const [isRevertDialogOpen, setIsRevertDialogOpen] = useState(false)
    const [taskToRevert, setTaskToRevert] = useState<Task | null>(null)
    const [isReverting, setIsReverting] = useState(false)

    // Check if this is a completed tasks section
    const isCompletedSection = title.toLowerCase().includes('completed')

    const handleSelectOne = (checked: boolean, task: Task) => {
        if (checked) {
            // CRITICAL: Validate task has ID before opening modal
            if (!task?.id) {
                console.error('[TaskTable] Task missing ID, cannot open remark modal:', task)
                return
            }
            console.log('[TaskTable] Opening remark modal for task:', { id: task.id, title: task.taskTitle })
            setSelectedTask(task)
            setIsRemarkModalOpen(true)
            setSelectedTaskIds((prev) => [...prev, task.id])
        } else {
            setSelectedTaskIds((prev) => prev.filter((id) => id !== task.id))
        }
    }

    const handleModalSuccess = () => {
        onRefresh?.()
        triggerGlobalRefresh()
    }

    const handleRevertClick = (task: Task) => {
        if (!task?.id) {
            console.error('[TaskTable] Task missing ID, cannot revert:', task)
            return
        }
        setTaskToRevert(task)
        setIsRevertDialogOpen(true)
    }

    const handleConfirmRevert = async () => {
        if (!taskToRevert?.id) return

        setIsReverting(true)
        try {
            await apiRevertToPending(taskToRevert.id)
            toast.push(
                <Notification title="Task Reverted" type="success">
                    Task has been moved back to pending successfully.
                </Notification>,
            )
            setIsRevertDialogOpen(false)
            setTaskToRevert(null)
            onRefresh?.()
            triggerGlobalRefresh()
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Failed to revert task'}
                </Notification>,
            )
        } finally {
            setIsReverting(false)
        }
    }

    const toggleCollapse = () => {
        if (collapsible) {
            setIsCollapsed(!isCollapsed)
        }
    }

    const handleSendReminder = async (id: string) => {
        try {
            await apiSendReminder(id)
            toast.push(
                <Notification title="Reminder Sent" type="success">
                    The reminder has been sent to the assignee successfully.
                </Notification>,
            )
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message ||
                        'Failed to send reminder'}
                </Notification>,
            )
        }
    }

    return (
        <Card
            className="mb-4 overflow-hidden"
            bodyClass="p-0 border-none shadow-sm"
        >
            {/* Header Section - Theme Light Background */}
            <div
                className={`bg-primary-subtle px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2 rounded-t-lg transition-all ${collapsible ? 'cursor-pointer hover:bg-primary-subtle/80' : ''}`}
                onClick={toggleCollapse}
            >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    {collapsible && (
                        <div className="text-primary-deep text-lg flex-shrink-0">
                            {isCollapsed ? <TbChevronDown /> : <TbChevronUp />}
                        </div>
                    )}
                    <h5 className="font-bold text-primary text-sm sm:text-base md:text-lg truncate">
                        {title} ({count})
                    </h5>
                </div>
                <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                >
                    {viewAllRoute && (
                        <Button
                            size="xs"
                            variant="plain"
                            className="bg-white shadow-sm text-primary text-[10px] sm:text-xs hover:bg-gray-50 h-8 px-2 sm:px-3"
                            icon={<TbEye />}
                            onClick={() => navigate(viewAllRoute)}
                        >
                            <span className="hidden xs:inline">View All</span>
                        </Button>
                    )}
                    {createTaskRoute && (
                        <PermissionCheck module="task" action="add">
                            <Tooltip title="Add Task">
                                <Button
                                    size="xs"
                                    variant="plain"
                                    className="bg-white shadow-sm text-primary hover:bg-gray-50 h-8 w-8 min-w-[32px] flex items-center justify-center p-0"
                                    icon={<TbPlus />}
                                    onClick={() =>
                                        navigate(createTaskRoute, {
                                            state: { returnUrl: location.pathname },
                                        })
                                    }
                                />
                            </Tooltip>
                        </PermissionCheck>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <AnimatePresence initial={false}>
                {!isCollapsed && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="p-3 sm:p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
                            <div className="space-y-3">
                                {data.length === 0 && (
                                    <div className="text-center py-6 text-slate-400 text-sm italic">
                                        No record found
                                    </div>
                                )}
                                {data.map((task) => (
                                    <div
                                        key={task.id}
                                        className={`flex items-start sm:items-center p-2 rounded-lg group transition-colors ${selectedTaskIds.includes(task.id) ? 'bg-primary-subtle dark:bg-primary/10' : 'bg-[#F8F9FB] dark:bg-gray-800/30 hover:bg-[#F1F5F9] dark:hover:bg-gray-800/50'}`}
                                    >
                                        {/* Checkbox */}
                                        <div className="mr-3 sm:mr-4 pt-1 sm:pt-0">
                                            {/* For completed tasks - show checked checkbox that can be unchecked to revert */}
                                            {isCompletedSection && task.createdBy === currentUserId && (
                                                <Tooltip title="Uncheck to move back to pending">
                                                    <Checkbox
                                                        checked={true}
                                                        onChange={() => handleRevertClick(task)}
                                                    />
                                                </Tooltip>
                                            )}
                                            {/* For non-completed tasks - show normal checkbox for marking complete */}
                                            {!isCompletedSection && task.taskStatus !== 'Completed' &&
                                                !(
                                                    title.includes(
                                                        'Review Pending',
                                                    ) &&
                                                    task.createdBy !==
                                                    currentUserId
                                                ) && (
                                                    <Checkbox
                                                        checked={selectedTaskIds.includes(
                                                            task.id,
                                                        )}
                                                        onChange={(checked) =>
                                                            handleSelectOne(
                                                                checked as boolean,
                                                                task,
                                                            )
                                                        }
                                                    />
                                                )}
                                        </div>

                                        {/* Task Content Layout */}
                                        <div className="flex-grow flex flex-col justify-center min-w-0">
                                            {/* Row 1: Title (Project Theme Font) */}
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="flex items-center min-w-0">
                                                    <span
                                                        className={`text-sm sm:text-[14px] sm:text-base truncate ${task.taskStatus ===
                                                            'Completed'
                                                            ? 'line-through decoration-2 opacity-60'
                                                            : task.deadline &&
                                                                dayjs(
                                                                    task.deadline,
                                                                ).isBefore(
                                                                    dayjs(),
                                                                )
                                                                ? 'text-[#fb2c36]'
                                                                : ''
                                                            } ${task.taskStatus ===
                                                                'Completed' ||
                                                                (task.deadline &&
                                                                    dayjs(
                                                                        task.deadline,
                                                                    ).isBefore(
                                                                        dayjs(),
                                                                    ))
                                                                ? ''
                                                                : 'text-gray-900 dark:text-gray-100'
                                                            }`}
                                                    >
                                                        {task.taskNo}{' '}
                                                        {task.taskTitle}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Row 2: Documents/Priority & Deadline */}
                                            <div className="flex flex-col sm:grid sm:grid-cols-3 sm:items-center text-[10px] sm:text-xs text-slate-500 font-medium gap-1 sm:gap-4 mt-0.5">
                                                {/* Left: Dynamic Documents, Activity Log & Priority */}
                                                <div className="whitespace-nowrap flex items-center gap-2">
                                                    {/* Dynamic Document Icons */}
                                                    {task.document &&
                                                        task.document
                                                            .split(',')
                                                            .map((s) =>
                                                                s.trim(),
                                                            )
                                                            .filter(Boolean)
                                                            .map((doc, idx) => (
                                                                <Tooltip
                                                                    key={idx}
                                                                    title={`Download: ${formatTaskFileName(doc, 'Attachment')}`}
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        className="text-red-500 hover:text-red-700 transition-colors text-lg cursor-pointer"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            let url = doc.startsWith('http') ? doc : `${appConfig.apiBaseUrl}${doc}`

                                                                            if (url.includes('res.cloudinary.com')) {
                                                                                url = url.replace('/upload/', '/upload/fl_attachment/')
                                                                            }

                                                                            const fileName = formatTaskFileName(doc, 'Attachment')
                                                                            downloadFile(url, fileName)
                                                                        }}
                                                                    >
                                                                        <TbPaperclip />
                                                                    </button>
                                                                </Tooltip>
                                                            ))}

                                                    {/* Activity Log / History Icon */}
                                                    <Tooltip title="History / Activity Log">
                                                        <button
                                                            type="button"
                                                            className="text-red-500 hover:text-red-700 transition-colors text-lg cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                navigate(
                                                                    '/workspace/account/activity-log',
                                                                    {
                                                                        state: {
                                                                            taskNo: task.taskNo?.replace(
                                                                                /^#/,
                                                                                '',
                                                                            ),
                                                                        },
                                                                    },
                                                                )
                                                            }}
                                                        >
                                                            <TbHistory />
                                                        </button>
                                                    </Tooltip>

                                                    {/* Remark / Details Icon */}
                                                    <Tooltip title="Remark / Details">
                                                        <button
                                                            type="button"
                                                            className="text-red-500 hover:text-red-700 transition-colors text-lg cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                setSelectedTask(
                                                                    task,
                                                                )
                                                                setIsDetailModalOpen(
                                                                    true,
                                                                )
                                                            }}
                                                        >
                                                            <TbInfoCircle />
                                                        </button>
                                                    </Tooltip>

                                                    <div>
                                                        <Tag
                                                            className={`mr-2 rtl:ml-2 ${task.priority
                                                                ? labelClass[
                                                                task
                                                                    .priority
                                                                ]
                                                                : ''
                                                                }`}
                                                        >
                                                            {task.priority}
                                                        </Tag>
                                                    </div>
                                                </div>

                                                {/* Center: Deadline */}
                                                <div className="w-full sm:w-auto text-[#fb2c36] flex items-center justify-between sm:justify-center gap-1">
                                                    <div className="whitespace-nowrap flex items-center gap-1">
                                                        Deadline: {dayjs(task.deadline).format('DD-MM-YYYY HH:mm')}
                                                    </div>

                                                    {/* Mobile Action Buttons */}
                                                    <div className="flex sm:hidden items-center gap-1 ml-2">
                                                        {task.createdBy === currentUserId &&
                                                            task.taskStatus === 'Pending' &&
                                                            title.includes('Team Pending') && (
                                                                <Tooltip title="Send Reminder">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="plain"
                                                                        icon={
                                                                            <TbBellFilled className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                                        }
                                                                        className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center pt-0 pb-0"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            handleSendReminder(task.id)
                                                                        }}
                                                                    />
                                                                </Tooltip>
                                                            )}
                                                        {task.createdBy === currentUserId && (
                                                            <Button
                                                                size="sm"
                                                                variant="plain"
                                                                icon={
                                                                    <TbPencil className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                                }
                                                                className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center pt-0 pb-0"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    navigate(`/workspace/tasks/edit/${task.id}`, {
                                                                        state: {
                                                                            rowData: task,
                                                                            returnUrl: location.pathname,
                                                                        },
                                                                    })
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Right: To/By Info */}
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start sm:justify-end gap-1 sm:gap-3 text-[10px] sm:text-xs text-slate-500 w-full sm:w-auto mt-2 sm:mt-0">
                                                    <div className="flex items-center gap-1">
                                                        <span className="font-semibold text-slate-700 dark:text-slate-300">To:</span>
                                                        <span className="text-slate-600 dark:text-slate-400 font-normal flex items-center gap-1">
                                                            {task.targetGroup ? (
                                                                <>
                                                                    <TbUsers className="text-lg text-indigo-500" />
                                                                    {task.assignee ? (
                                                                        task.assignee.teamName || task.assignee.userName
                                                                    ) : (
                                                                        task.targetGroup.groupName
                                                                    )}
                                                                </>
                                                            ) : (
                                                                task.targetTeam?.teamName ||
                                                                (task.assignee ? (
                                                                    task.assignee.teamName || task.assignee.userName
                                                                ) : 'Unknown')
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="hidden sm:block w-px h-3 bg-slate-300 dark:bg-slate-700"></div>
                                                    <div className="flex items-center gap-1">
                                                        <span className="font-semibold text-slate-700 dark:text-slate-300">By:</span>
                                                        <span className="text-slate-600 dark:text-slate-400 font-normal">
                                                            {task.creator?.teamName || task.creator?.userName || 'Unknown'}
                                                        </span>
                                                    </div>

                                                    {/* Desktop Action Buttons */}
                                                    <div className="hidden sm:flex items-center gap-1 ml-2 whitespace-nowrap">
                                                        {task.createdBy === currentUserId &&
                                                            task.taskStatus === 'Pending' &&
                                                            title.includes('Team Pending') && (
                                                                <Tooltip title="Send Reminder">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="plain"
                                                                        icon={
                                                                            <TbBellFilled className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                                        }
                                                                        className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center pt-0 pb-0"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            handleSendReminder(task.id)
                                                                        }}
                                                                    />
                                                                </Tooltip>
                                                            )}
                                                        {task.createdBy === currentUserId && (
                                                            <Button
                                                                size="sm"
                                                                variant="plain"
                                                                icon={
                                                                    <TbPencil className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                                }
                                                                className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center pt-0 pb-0"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    navigate(`/workspace/tasks/edit/${task.id}`, {
                                                                        state: {
                                                                            rowData: task,
                                                                            returnUrl: location.pathname,
                                                                        },
                                                                    })
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Footer / Pagination - Only show when expanded */}
            {
                !isCollapsed && (
                    <div className="flex justify-end p-4 pt-0 bg-white dark:bg-gray-900 border-none">
                        <Pagination
                            currentPage={pagingData.pageIndex}
                            total={pagingData.total}
                            pageSize={pagingData.pageSize}
                            onChange={onPageChange}
                        />
                    </div>
                )
            }

            <RemarkModal
                isOpen={isRemarkModalOpen}
                onClose={() => {
                    setIsRemarkModalOpen(false)
                    setSelectedTaskIds([])
                    setSelectedTask(null)
                }}
                task={selectedTask}
                onSuccess={handleModalSuccess}
            />
            <TaskDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => {
                    setIsDetailModalOpen(false)
                    setSelectedTask(null)
                }}
                task={selectedTask as any}
            />

            {/* Confirmation Dialog for Reverting Completed Task to Pending */}
            <Dialog
                isOpen={isRevertDialogOpen}
                onClose={() => {
                    setIsRevertDialogOpen(false)
                    setTaskToRevert(null)
                }}
                onRequestClose={() => {
                    setIsRevertDialogOpen(false)
                    setTaskToRevert(null)
                }}
            >
                <div className="p-2">
                    <h5 className="text-lg font-semibold mb-4">Confirm Revert</h5>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Do you really want to move this task back to{' '}
                        <span className="font-semibold text-primary">
                            {title.toLowerCase().includes('my') ? 'My Pending' : 'Team Pending'}
                        </span>
                        ?
                    </p>
                    <div className="text-sm text-gray-500 mb-6 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <strong>{taskToRevert?.taskNo}</strong> - {taskToRevert?.taskTitle}
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="plain"
                            onClick={() => {
                                setIsRevertDialogOpen(false)
                                setTaskToRevert(null)
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="solid"
                            color="red"
                            loading={isReverting}
                            onClick={handleConfirmRevert}
                        >
                            Yes, Move to Pending
                        </Button>
                    </div>
                </div>
            </Dialog>
        </Card >
    )
}

export default TaskTable
