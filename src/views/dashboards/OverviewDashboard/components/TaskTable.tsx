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
} from 'react-icons/tb'
import dayjs from 'dayjs'
import { useNavigate, useLocation } from 'react-router-dom'
import Pagination from '@/components/ui/Pagination'
import appConfig from '@/configs/app.config'
import { apiSendReminder, type Task } from '@/services/TaskService'
import RemarkModal from '@/components/shared/TaskRemarks/RemarkModal'
import TaskDetailModal from '@/components/shared/TaskRemarks/TaskDetailModal'
import { motion, AnimatePresence } from 'framer-motion'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import Tooltip from '@/components/ui/Tooltip'
import { Tag } from '@/components/ui'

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
}: TaskTableProps) => {
    const navigate = useNavigate()
    const location = useLocation()
    const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([])
    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false)
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)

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
                                        className={`flex items-start sm:items-center p-3 rounded-lg group transition-colors ${selectedTaskIds.includes(task.id) ? 'bg-primary-subtle dark:bg-primary/10' : 'bg-[#F8F9FB] dark:bg-gray-800/30 hover:bg-[#F1F5F9] dark:hover:bg-gray-800/50'}`}
                                    >
                                        {/* Checkbox */}
                                        <div className="mr-3 sm:mr-4 pt-1 sm:pt-0">
                                            {task.taskStatus !== 'Completed' &&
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
                                                    {title !==
                                                        'Team Pending Tasks' && (
                                                            <span className="text-gray-400 dark:text-gray-500 text-[10px] sm:text-xs font-normal ml-2 italic flex-shrink-0">
                                                                {task.createdBy ===
                                                                    currentUserId
                                                                    ? '(By me)'
                                                                    : (() => {
                                                                        if (
                                                                            !task.creator
                                                                        )
                                                                            return ''
                                                                        const firstName =
                                                                            task.creator.firstName?.trim()
                                                                        const lastName =
                                                                            task.creator.lastName?.trim()
                                                                        const fullName =
                                                                            [
                                                                                firstName,
                                                                                lastName,
                                                                            ]
                                                                                .filter(
                                                                                    Boolean,
                                                                                )
                                                                                .join(
                                                                                    ' ',
                                                                                )
                                                                        const displayName =
                                                                            fullName ||
                                                                            task
                                                                                .creator
                                                                                .userName
                                                                        return displayName
                                                                            ? `(By ${displayName})`
                                                                            : ''
                                                                    })()}
                                                            </span>
                                                        )}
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
                                                                    title={`Download: ${doc.split('/').pop()}`}
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        className="text-red-500 hover:text-red-700 transition-colors text-lg cursor-pointer"
                                                                        onClick={(
                                                                            e,
                                                                        ) => {
                                                                            e.stopPropagation()
                                                                            let url =
                                                                                doc.startsWith(
                                                                                    'http',
                                                                                )
                                                                                    ? doc
                                                                                    : `${appConfig.apiBaseUrl}${doc}`

                                                                            if (
                                                                                url.includes(
                                                                                    'res.cloudinary.com',
                                                                                )
                                                                            ) {
                                                                                url =
                                                                                    url.replace(
                                                                                        '/upload/',
                                                                                        '/upload/fl_attachment/',
                                                                                    )
                                                                            }
                                                                            // Trigger direct download without opening a new tab
                                                                            const link =
                                                                                document.createElement(
                                                                                    'a',
                                                                                )
                                                                            link.href =
                                                                                url
                                                                            link.setAttribute(
                                                                                'download',
                                                                                '',
                                                                            )
                                                                            document.body.appendChild(
                                                                                link,
                                                                            )
                                                                            link.click()
                                                                            link.remove()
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
                                                            className={`mr-2 rtl:ml-2 mb-2 ${task.priority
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
                                                <div className="whitespace-nowrap text-[#fb2c36] flex items-center justify-start sm:justify-center gap-1">
                                                    Deadline:{' '}
                                                    {dayjs(
                                                        task.deadline,
                                                    ).format(
                                                        'DD-MM-YYYY HH:mm',
                                                    )}
                                                </div>

                                                {/* Right: Empty Spacer for Centering alignment */}
                                                <div className="hidden sm:block" />
                                            </div>
                                        </div>

                                        {/* Action Buttons (Right Aligned) */}
                                        <div className="flex items-center gap-1 sm:gap-2 ml-2 transition-opacity whitespace-nowrap self-center">
                                            {task.createdBy === currentUserId &&
                                                task.taskStatus === 'Pending' &&
                                                title.includes(
                                                    'Team Pending',
                                                ) && (
                                                    <Tooltip title="Send Reminder">
                                                        <Button
                                                            size="sm"
                                                            variant="plain"
                                                            icon={
                                                                <TbBellFilled className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                            }
                                                            className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center"
                                                            onClick={() =>
                                                                handleSendReminder(
                                                                    task.id,
                                                                )
                                                            }
                                                        />
                                                    </Tooltip>
                                                )}
                                            {task.createdBy ===
                                                currentUserId && (
                                                    <Button
                                                        size="sm"
                                                        variant="plain"
                                                        icon={
                                                            <TbPencil className="text-red-500 text-md hover:text-red-700 transition-colors" />
                                                        }
                                                        className="p-1 h-auto w-auto min-h-0 min-w-0 flex items-center justify-center"
                                                        onClick={() =>
                                                            navigate(
                                                                `/workspace/tasks/edit/${task.id}`,
                                                                {
                                                                    state: {
                                                                        rowData:
                                                                            task,
                                                                        returnUrl:
                                                                            location.pathname,
                                                                    },
                                                                },
                                                            )
                                                        }
                                                    />
                                                )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Footer / Pagination - Only show when expanded */}
            {!isCollapsed && (
                <div className="flex justify-end p-4 pt-0 bg-white dark:bg-gray-900 border-none">
                    <Pagination
                        currentPage={pagingData.pageIndex}
                        total={pagingData.total}
                        pageSize={pagingData.pageSize}
                        onChange={() => { }}
                    />
                </div>
            )}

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
        </Card>
    )
}

export default TaskTable
