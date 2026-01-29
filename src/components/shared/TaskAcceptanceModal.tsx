import { useState, useEffect } from 'react'
import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import { apiGetTasks } from '@/services/TaskService'
import ApiService from '@/services/ApiService'
import endpointConfig from '@/configs/endpoint.config'
import { toast, Notification } from '@/components/ui'
import { useNavigate } from 'react-router-dom'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import { useAuth } from '@/auth'
import { apiGetPendingAcceptances, apiUpdateTaskAcceptanceStatus } from '@/services/TaskService'
import {
    HiOutlineUserCircle,
    HiOutlineCalendar,
    HiOutlineFolder,
    HiOutlineChatAlt2,
    HiOutlinePaperClip
} from 'react-icons/hi'
import { formatDate } from '@/utils/dateHelper'
import appConfig from '@/configs/app.config'
const TaskAcceptanceModal = () => {
    const [pendingTasks, setPendingTasks] = useState<any[]>([])
    const [currentTask, setCurrentTask] = useState<any>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { user } = useAuth()

    const fetchPendingAcceptances = async () => {
        try {
            const response = await apiGetPendingAcceptances<any>()
            const tasks = Array.isArray(response) ? response : (response?.data || []);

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

            const remaining = pendingTasks.filter((t) => t.id !== currentTask.id)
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
                </Notification>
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
                <div className="p-6 text-center border-b border-gray-100 dark:border-gray-800">
                    <h2 className="text-2xl font-bold mb-1 text-slate-900 dark:text-white">New Group Task Assigned</h2>
                    <div className="text-lg font-medium text-primary flex items-center justify-center gap-2">
                        <span>{task.taskNo || '---'} :</span>
                        <span>{task.taskTitle}</span>
                    </div>
                </div>

                {/* Body Content */}
                <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    <p className="text-center text-slate-500 text-sm leading-relaxed px-4">
                        This task has been assigned to group: <strong className="text-slate-900 dark:text-white">{currentTask.group?.groupName}</strong>.
                        Please accept it to add to your pending tasks or reject it.
                    </p>

                    <div className="grid grid-cols-1 gap-4 mt-6">
                        {/* Detail Items */}
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <HiOutlineUserCircle className="text-xl text-slate-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Created By</p>
                                <p className="text-slate-700 dark:text-gray-200 font-semibold leading-none">
                                    {task.creator ? `${task.creator.firstName} ${task.creator.lastName}` : '---'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <HiOutlineCalendar className="text-xl text-slate-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deadline</p>
                                <p className="text-slate-700 dark:text-gray-200 font-semibold leading-none">
                                    {task.deadline ? formatDate(new Date(task.deadline)) : 'No Deadline'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <HiOutlineFolder className="text-xl text-slate-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project</p>
                                <p className="text-slate-700 dark:text-gray-200 font-semibold leading-none">
                                    {task.project?.projectName || 'No Project'}
                                </p>
                            </div>
                        </div>

                        {/* Remark Section */}
                        <div className="pt-2">
                            <div className="flex items-center gap-2 mb-2">
                                <HiOutlineChatAlt2 className="text-lg text-slate-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Remark</span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-sm italic text-slate-600 dark:text-slate-300">
                                {task.additionalNote || "No initial remarks provided."}
                            </div>
                        </div>

                        {/* Attachment Section */}
                        {task.document && (
                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <HiOutlinePaperClip className="text-lg text-slate-400" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attachment</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {task.document.split(',').map((doc: string, idx: number) => (
                                        <a
                                            key={idx}
                                            href={`${appConfig.apiPrefix}${doc}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-bold rounded-full transition-colors border border-primary/10"
                                        >
                                            <HiOutlinePaperClip />
                                            Doc {idx + 1}
                                        </a>
                                    ))}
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
                        Reject
                    </Button>
                    <Button
                        variant="solid"
                        className="rounded-xl h-11 font-bold"
                        onClick={() => handleAction('ACCEPTED')}
                        loading={loading}
                    >
                        Accept Task
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default TaskAcceptanceModal
