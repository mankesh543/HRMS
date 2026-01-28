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

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
            contentClassName="p-0 overflow-hidden"
            closable={false}
            className="max-w-[95vw] sm:max-w-[500px]"
        >
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border-none text-primary flex flex-col max-h-[90vh]">
                {/* Header - Responsive height */}
                <div className="bg-primary-subtle p-5 sm:p-6 relative min-h-[80px] border-b border-primary/10 shrink-0 text-2xl">
                    <div className="flex z-10  gap-2">
                        <p>
                            {task.taskNo || '---'}
                        </p>
                        <p>
                            {task.taskTitle}
                        </p>
                    </div>
                </div>

                {/* Scrollable Body Content */}
                <div className="p-5 sm:p-8 overflow-y-auto custom-scrollbar">
                    {/* Remark Section */}
                    <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                            <div className="p-2 sm:p-2.5 bg-primary/5 dark:bg-primary/20 rounded-xl text-primary shadow-sm border border-primary/10">
                                <HiOutlineChatAlt2 className="text-lg sm:text-xl" />
                            </div>
                            <h4 className="text-[10px] sm:text-[11px] font-black text-primary uppercase tracking-widest">Remark</h4>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800/50 p-5 sm:p-6 rounded-2xl border border-gray-100 dark:border-gray-700/50 text-sm sm:text-base text-gray-700 dark:text-gray-200 leading-relaxed font-medium shadow-inner min-h-[100px] sm:min-h-[120px] flex items-center justify-center text-center">
                            {task.remarkChat ? (
                                <span className="italic">"{task.remarkChat}"</span>
                            ) : (
                                <span className="text-gray-400 dark:text-gray-600 italic">No remarks provided yet.</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer - Stays at bottom */}
                <div className="p-4 sm:p-6 bg-gray-50/80 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 backdrop-blur-sm shrink-0">
                    <Button
                        variant="solid"
                        onClick={onClose}
                        className="rounded-xl px-8 sm:px-10 h-10 sm:h-11 text-xs sm:text-sm font-bold shadow-sm w-full sm:w-auto"
                    >
                        Close Details
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default TaskDetailModal
