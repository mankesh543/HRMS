import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import { IoIosAttach } from "react-icons/io"
import {
    HiOutlineClock,
    HiOutlineDocumentText,
    HiOutlineFolder,
    HiOutlineChatAlt2,
    HiOutlineClipboardList
} from "react-icons/hi"
import { formatDate } from '@/utils/dateHelper'
import appConfig from '@/configs/app.config'
import Tooltip from '@/components/ui/Tooltip'
import type { TaskRow } from '@/views/concepts/tasks/column'
import { motion, AnimatePresence } from 'framer-motion'

interface TaskDetailModalProps {
    isOpen: boolean
    onClose: () => void
    task: TaskRow | null
}

const TaskDetailModal = ({ isOpen, onClose, task }: TaskDetailModalProps) => {
    if (!task) return null

    const baseUrl = appConfig.apiBaseUrl
    const documents = task.document ? task.document.split(',').filter(Boolean) : []

    // Helper to generate activity log
    const activityLog = [
        {
            event: 'Task Created',
            time: task.createdTime,
            icon: <HiOutlineClipboardList className="text-blue-500" />,
            color: 'bg-blue-50'
        },
        ...(Array.isArray(task.editTime) ? task.editTime : []).map(time => ({
            event: 'Task Updated',
            time,
            icon: <HiOutlineClock className="text-amber-500" />,
            color: 'bg-amber-50'
        })),
        ...(Array.isArray(task.reviewedTime) ? task.reviewedTime : []).map(time => ({
            event: 'Submitted for Review',
            time,
            icon: <HiOutlineChatAlt2 className="text-purple-500" />,
            color: 'bg-purple-50'
        })),
        {
            event: 'Completion Finalized',
            time: task.completeTime,
            icon: <HiOutlineDocumentText className="text-green-500" />,
            color: 'bg-green-50'
        }
    ]
        .filter(item => item.time)
        .sort((a, b) => new Date(b.time as string).getTime() - new Date(a.time as string).getTime())

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
            contentClassName="p-0 overflow-hidden"
            closable={false}
            className="max-w-[95vw] sm:max-w-[600px]"
        >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-primary-dark p-4 sm:p-6 text-white relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <HiOutlineDocumentText size={120} />
                    </div>
                    <div className="relative z-10">
                        <span className="bg-white/20 text-xs font-bold px-2 py-1 rounded-full backdrop-blur-sm mb-2 inline-block">
                            {task.taskNo || '---'}
                        </span>
                        <h3 className="text-lg sm:text-2xl font-bold mb-1 leading-tight break-words overflow-wrap-anywhere">
                            {task.taskTitle}
                        </h3>
                        <p className="text-white/80 text-sm font-medium">
                            Detailed View & Audit Log
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Project Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                    <HiOutlineFolder className="text-xl" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Project</h4>
                                    <p className="text-gray-800 dark:text-gray-200 font-semibold break-words">
                                        {task.project?.projectName || 'No Project Assigned'}
                                    </p>
                                </div>
                            </div>

                            {/* Remark Section */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                                        <HiOutlineChatAlt2 className="text-xl" />
                                    </div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Worker's Remark</h4>
                                </div>
                                <div className="bg-slate-50 dark:bg-gray-700/50 p-3 rounded-xl border border-slate-100 dark:border-gray-600 italic text-sm text-gray-600 dark:text-gray-400 leading-relaxed shadow-inner">
                                    "{task.remarkChat || 'No remarks provided yet.'}"
                                </div>
                            </div>

                            {/* Attachment Section */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                        <IoIosAttach className="text-xl" />
                                    </div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Attachments ({documents.length})</h4>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {documents.length > 0 ? documents.map((doc, index) => {
                                        const trimmed = doc.trim()
                                        const fileName = trimmed.split('/').pop() || 'File'
                                        return (
                                            <Tooltip key={index} title={fileName}>
                                                <a
                                                    href={`${baseUrl}${trimmed}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download
                                                    className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-200 transition-all shadow-sm group"
                                                >
                                                    <IoIosAttach className="group-hover:text-emerald-500 transition-colors" />
                                                    <span className="truncate max-w-[100px]">{fileName}</span>
                                                </a>
                                            </Tooltip>
                                        )
                                    }) : (
                                        <p className="text-xs text-gray-400 italic">No files attached.</p>
                                    )}
                                </div>
                            </div>
                        </div>


                        {/* Activity Log Section */}
                        <div className="border-l border-slate-100 dark:border-gray-700 pl-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                    <HiOutlineClock className="text-xl" />
                                </div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Activity Log</h4>
                            </div>

                            <div className="max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                                <div className="relative space-y-4 before:absolute before:inset-y-0 before:left-[11px] before:w-0.5 before:bg-slate-100 dark:before:bg-gray-700">
                                    <AnimatePresence initial={false}>
                                        {activityLog.map((log, index) => (
                                            <motion.div
                                                key={index}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="relative pl-8"
                                            >
                                                <div className={`absolute left-0 top-0.5 w-6 h-6 rounded-full ${log.color} flex items-center justify-center border-2 border-white dark:border-gray-800 z-10 shadow-sm`}>
                                                    {log.icon}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-200 leading-none mb-1">
                                                        {log.event}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 font-medium">
                                                        {formatDate(log.time)}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 sm:p-6 bg-slate-50 dark:bg-gray-800/80 border-t border-slate-100 dark:border-gray-700 flex justify-end">
                    <Button
                        variant="solid"
                        onClick={onClose}
                        className="rounded-xl px-8 shadow-lg shadow-primary/25"
                    >
                        Close Details
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default TaskDetailModal
