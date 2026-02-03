import { useState, useEffect } from 'react'
import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'

import ApiService from '@/services/ApiService'
import endpointConfig from '@/configs/endpoint.config'
import { toast, Notification } from '@/components/ui'
import { useNavigate } from 'react-router-dom'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import { useAuth } from '@/auth'
import {
    apiGetPendingAcceptances,
    apiUpdateTaskAcceptanceStatus,
    apiGetTaskById,
} from '@/services/TaskService'
import {
    HiOutlineUserCircle,
    HiOutlineCalendar,
    HiOutlineFolder,
    HiOutlineChatAlt2,
    HiOutlinePaperClip,
} from 'react-icons/hi'
import { formatDate } from '@/utils/dateHelper'
import appConfig from '@/configs/app.config'
import { downloadFile } from '@/utils/downloadFile'
const TaskAcceptanceModal = () => {
    const [pendingTasks, setPendingTasks] = useState<any[]>([])
    const [currentTask, setCurrentTask] = useState<any>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { user } = useAuth()

    const fetchPendingAcceptances = async () => {
        try {
            const response = await apiGetPendingAcceptances<any>()
            const tasks = Array.isArray(response)
                ? response
                : response?.data || []

            if (tasks.length > 0) {
                setPendingTasks(tasks)
                setCurrentTask(tasks[0])
                setIsOpen(true)
            } else {
                setIsOpen(false)
            }
        } catch (error) {
            console.error('Failed to fetch pending acceptances', error)
        }
    }

    useEffect(() => {
        if (user) {
            fetchPendingAcceptances()
            const interval = setInterval(fetchPendingAcceptances, 5000)
            return () => clearInterval(interval)
        }
    }, [user])

    useEffect(() => {
        if (currentTask?.pendingTask?.id && !currentTask.pendingTask.creator) {
            const fetchFullTask = async () => {
                try {
                    const fullTask = await apiGetTaskById(currentTask.pendingTask.id)
                    setCurrentTask((prev: any) => {
                        if (prev?.pendingTask?.id === fullTask.id) {
                            return {
                                ...prev,
                                pendingTask: {
                                    ...prev.pendingTask,
                                    creator: fullTask.creator,
                                },
                            }
                        }
                        return prev
                    })
                } catch (error) {
                    console.error('Failed to fetch task creator details', error)
                }
            }
            fetchFullTask()
        }
    }, [currentTask?.pendingTask?.id])

    const handleAction = async (status: 'ACCEPTED' | 'REJECTED') => {
        if (!currentTask) return
        setLoading(true)
        try {
            await apiUpdateTaskAcceptanceStatus(currentTask.id, status)

            toast.push(
                <Notification title="Success" type="success">
                    Task {status.toLowerCase()} successfully
                </Notification>,
            )

            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.tasks)

            const remaining = pendingTasks.filter(
                (t) => t.id !== currentTask.id,
            )
            setPendingTasks(remaining)
            if (remaining.length > 0) {
                setCurrentTask(remaining[0])
            } else {
                setIsOpen(false)
            }
        } catch (error) {
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to update task status
                </Notification>,
            )
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen || !currentTask) return null

    const task = currentTask.pendingTask
    if (!task) return null

    return (
        <Dialog
            isOpen={isOpen}
            onClose={() => { }}
            closable={false}
            className="max-w-[95vw] sm:max-w-[500px]"
            contentClassName="p-0 overflow-hidden"
        >
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border-none text-slate-700 dark:text-gray-200">
                {/* Header Section */}
                <div className="p-6 text-center border-b border-gray-200 dark:border-gray-800">
                    <h2 className="text-xl font-bold mb-1 text-slate-900 dark:text-white">
                        New Task For {currentTask.group?.groupName}
                    </h2>
                    <div className='flex justify-center gap-1'>
                        <p className="text-[10px] font-bold dark:text-gray-400 text-[#666566] tracking-wider">
                            Created By:
                        </p>
                        <p className="font-semibold leading-none">
                            {(() => {
                                if (!task.creator) return '---'
                                const fullName = [task.creator.firstName, task.creator.lastName].filter(Boolean).join(' ')
                                return fullName || task.creator.userName || '---'
                            })()}
                        </p>
                    </div>
                </div>

                {/* Body Content */}
                <div className="px-6 py-2 space-y-5 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 gap-4 ">
                        {/* Detail Items */}

                        <div className="text-lg font-semibold font-medium gap-2">
                            <span>{task.taskNo || '---'} :</span>
                            <span>{task.taskTitle}</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <HiOutlineCalendar className="text-xl text-slate-400" />
                            </div>
                            <div className='flex gap-1 items-center'>
                                <p className="text-[10px] font-bold dark:text-gray-400 text-[#666566] tracking-wider">
                                    Deadline:
                                </p>
                                <p className="font-semibold leading-none">
                                    {task.deadline
                                        ? formatDate(new Date(task.deadline))
                                        : 'No Deadline'}
                                </p>
                                <div className='py-2 px-3 ml-4 bg-primary/10 text-primary text-xs font-bold rounded-full'>
                                    {task.priority}
                                </div>

                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <HiOutlineFolder className="text-xl text-slate-400" />
                            </div>
                            <div className='flex gap-1'>
                                <p className="text-[10px] font-bold dark:text-gray-400 text-[#666566] tracking-wider">
                                    Project:
                                </p>
                                <p className="font-semibold leading-none">
                                    {task.project?.projectName || 'No Project'}
                                </p>
                            </div>
                        </div>

                        {/* Remark Section */}
                        <div className="pt-2">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                    <HiOutlineChatAlt2 className="text-xl text-slate-400 shrink-0" />
                                </div>
                                <span className="text-[10px] font-bold dark:text-gray-400 text-[#666566] tracking-wider uppercase">
                                    Remark
                                </span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-800 text-sm italic text-slate-600 dark:text-slate-300 min-h-[80px] flex items-start">
                                {task.additionalNote ||
                                    'No initial remarks provided.'}
                            </div>
                        </div>

                        {/* Attachment Section */}
                        {task.document && typeof task.document === 'string' && task.document.trim() !== '' && (
                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <HiOutlinePaperClip className="text-lg text-slate-400" />
                                    <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                                        Attachment
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {task.document
                                        .split(',')
                                        .map((s: string) => s.trim())
                                        .filter(Boolean)
                                        .map((doc: string, idx: number) => {
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-bold rounded-full transition-colors border border-primary/10 cursor-pointer"
                                                    onClick={() => {
                                                        let url = doc.startsWith('http') ? doc : `${appConfig.apiBaseUrl}${doc}`
                                                        if (url.includes('res.cloudinary.com')) {
                                                            url = url.replace('/upload/', '/upload/fl_attachment/')
                                                        }
                                                        const fileName = doc.split('/').pop() || `Doc ${idx + 1}`
                                                        downloadFile(url, fileName)
                                                    }}
                                                >
                                                    <HiOutlinePaperClip />
                                                    {doc.split('/').pop() || `Doc ${idx + 1}`}
                                                </button>
                                            )
                                        })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-6 grid grid-cols-2 gap-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-gray-100 dark:border-gray-800">
                    <Button
                        variant="default"
                        className="rounded-xl h-11 font-bold text-slate-600 dark:text-gray-300"
                        onClick={() => handleAction('REJECTED')}
                        loading={loading}
                    >
                        Decline
                    </Button>
                    <Button
                        variant="solid"
                        className="rounded-xl h-11 font-bold"
                        onClick={() => handleAction('ACCEPTED')}
                        loading={loading}
                    >
                        Accept
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default TaskAcceptanceModal
