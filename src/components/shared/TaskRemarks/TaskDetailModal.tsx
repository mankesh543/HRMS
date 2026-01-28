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
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border-none text-primary">
                {/* Header - Matches the shared image table header style */}
                <div className="bg-primary-subtle p-6 relative h-[160px] flex flex-col justify-end border-b border-primary/10">
                    {/* Background Icon Decoration - Subtle */}
                    <div className="absolute top-0 right-0 p-4 opacity-[0.07] pointer-events-none text-primary">
                        <HiOutlineChatAlt2 size={140} />
                    </div>

                    <div className="relative z-10 space-y-2">
                        <div className="bg-primary/10 text-[10px] font-bold px-3 py-1 rounded-full inline-block tracking-wider uppercase text-primary border border-primary/20">
                            Task #{task.taskNo || '---'}
                        </div>
                        <h2 className="text-2xl font-black tracking-tight leading-tight break-words text-primary uppercase">
                            {task.taskTitle}
                        </h2>
                        <p className="text-primary/60 text-[10px] font-bold uppercase tracking-widest">
                            Task Remark Details
                        </p>
                    </div>
                </div>

                <div className="p-6 sm:p-8">
                    {/* Remark Section Only */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-primary/5 dark:bg-primary/20 rounded-xl text-primary shadow-sm border border-primary/10">
                                <HiOutlineChatAlt2 className="text-xl" />
                            </div>
                            <h4 className="text-[11px] font-black text-primary uppercase tracking-widest">Remark</h4>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-700/50 text-base text-gray-700 dark:text-gray-200 leading-relaxed font-medium shadow-inner min-h-[120px] flex items-center justify-center text-center">
                            {task.remarkChat ? (
                                <span className="italic">"{task.remarkChat}"</span>
                            ) : (
                                <span className="text-gray-400 dark:text-gray-600 italic">No remarks provided yet.</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-gray-50/80 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 backdrop-blur-sm">
                    <Button
                        variant="solid"
                        onClick={onClose}
                        className="rounded-xl px-10 h-11 font-bold shadow-sm w-full sm:w-auto"
                    >
                        Close Details
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default TaskDetailModal
