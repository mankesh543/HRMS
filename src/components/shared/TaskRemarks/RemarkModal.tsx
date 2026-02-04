import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Upload from '@/components/ui/Upload'
import { useState, useEffect } from 'react'
import { apiSubmitForReview, apiFinalizeComplete, apiRejectTask } from '@/services/TaskService'
import type { Task } from '@/services/TaskService'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { HiOutlinePaperClip, HiX } from 'react-icons/hi'

interface RemarkModalProps {
    isOpen: boolean
    onClose: () => void
    task: Task | null
    onSuccess?: () => void
}

const RemarkModal = ({ isOpen, onClose, task, onSuccess }: RemarkModalProps) => {
    const [remarks, setRemarks] = useState('')
    const [files, setFiles] = useState<File[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currentTask, setCurrentTask] = useState<Task | null>(null)

    // Helper to normalize task object (handles nested {data: {...}} structure)
    const normalizeTask = (t: any): Task | null => {
        if (!t) return null
        // If task is wrapped in {data: {...}}, unwrap it
        const unwrapped = t?.data && typeof t.data === 'object' && t.data.id ? t.data : t
        return unwrapped as Task
    }

    // Sync prop task to local state when it changes
    useEffect(() => {
        const normalized = normalizeTask(task)
        console.log('[RemarkModal] Normalized task:', { original: task, normalized })
        setCurrentTask(normalized)
    }, [task])

    // Poll for updates when modal is open to show real-time messages/remarks
    useEffect(() => {
        const taskId = normalizeTask(task)?.id
        if (!isOpen || !taskId) return

        let isMounted = true
        const fetchLatestTask = async () => {
            // Avoid fetching if submitting to prevent race conditions
            if (isSubmitting) return

            try {
                // We need to dynamically import apiGetTaskById here or import it at top
                // Assuming it's exported from TaskService
                const { apiGetTaskById } = await import('@/services/TaskService')
                const latestTask = await apiGetTaskById(taskId)
                if (isMounted && latestTask) {
                    const normalizedLatest = normalizeTask(latestTask)
                    setCurrentTask(prev => {
                        // Only update if there are changes to relevant fields to avoid jitter
                        if (
                            prev?.remarkChat !== normalizedLatest?.remarkChat ||
                            prev?.taskStatus !== normalizedLatest?.taskStatus
                        ) {
                            return normalizedLatest
                        }
                        return prev
                    })
                }
            } catch (error) {
                console.error('Background task sync failed', error)
            }
        }

        // Initial fetch
        fetchLatestTask()

        // Poll every 3 seconds
        const intervalId = setInterval(fetchLatestTask, 3000)

        return () => {
            isMounted = false
            clearInterval(intervalId)
        }
    }, [isOpen, normalizeTask(task)?.id, isSubmitting])

    const isReviewPending = currentTask?.taskStatus === 'ReviewPending' || (currentTask?.taskStatus as any) === 'Review Pending' || (currentTask?.taskStatus as any) === 'REVIEW_PENDING'

    const handleSubmit = async () => {
        console.log('[RemarkModal] Submitting task:', { id: currentTask?.id, status: currentTask?.taskStatus, isReviewPending });
        
        // CRITICAL: Guard against missing task ID
        if (!currentTask?.id) {
            console.error('[RemarkModal] Cannot submit - task ID is missing!', currentTask);
            toast.push(
                <Notification title="Error" type="danger">
                    Task data is incomplete. Please refresh and try again.
                </Notification>
            )
            return
        }

        setIsSubmitting(true)
        try {
            if (isReviewPending) {
                console.log('[RemarkModal] Calling apiFinalizeComplete');
                await apiFinalizeComplete(currentTask.id, remarks, files)
                toast.push(
                    <Notification title="Success" type="success">
                        Task finalized and moved to completed
                    </Notification>
                )
            } else {
                console.log('[RemarkModal] Calling apiSubmitForReview');
                await apiSubmitForReview(currentTask.id, remarks, files)
                toast.push(
                    <Notification title="Success" type="success">
                        Task submitted for review
                    </Notification>
                )
            }

            setRemarks('')
            setFiles([])
            onSuccess?.()
            onClose()
        } catch (error: any) {
            console.error('Failed to update task', error)
            const errorMsg = error?.response?.data?.message || error?.message || 'Unknown Error: Please check console'
            toast.push(
                <Notification title="Error" type="danger" duration={5000}>
                    {errorMsg}
                </Notification>
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleReject = async () => {
        if (!currentTask) return
        if (!remarks) {
            toast.push(
                <Notification title="Action Required" type="warning">
                    Please provide a reason for rejection in remarks.
                </Notification>
            )
            return
        }

        setIsSubmitting(true)
        try {
            await apiRejectTask(currentTask.id, remarks, files)

            toast.push(
                <Notification title="Task Rejected" type="success">
                    Task has been rejected and moved back to pending.
                </Notification>
            )

            setRemarks('')
            setFiles([])
            onSuccess?.()
            onClose()
        } catch (error) {
            console.error('Failed to reject task', error)
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to reject task. Please try again.
                </Notification>
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleRemoveFile = (index: number) => {
        const updatedFiles = [...files]
        updatedFiles.splice(index, 1)
        setFiles(updatedFiles)
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
            contentClassName="p-0"
            closable={false}
            className="max-w-[95vw] sm:max-w-[500px]"
        >
            <div className="p-5 sm:p-6 max-w-[95vw] mx-auto sm:max-w-none relative">
                {isReviewPending && (
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer rounded-full hover:bg-slate-50"
                        aria-label="Close"
                    >
                        <HiX className="text-xl" />
                    </button>
                )}
                <h4 className="text-center mb-2 font-semibold text-gray-800 text-lg sm:text-xl px-8">
                    {isReviewPending
                        ? 'Approve and Finalize Task completion'
                        : 'Enter Remarks to mark as Done'}
                </h4>
                {currentTask && (
                    <div className="text-center mb-4 sm:mb-6 px-2">
                        <p className="text-gray-800 dark:text-gray-200 font-semibold text-[13px] sm:text-sm mb-1 break-words line-clamp-2">
                            {currentTask.taskNo}: {currentTask.taskTitle}
                        </p>
                        {isReviewPending && (currentTask as any).remarkChat && (
                            <div className="bg-slate-50 p-2 rounded-lg text-left mt-2 border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Remark:</span>
                                <p className="text-[11px] sm:text-xs text-slate-600 italic leading-relaxed">"{(currentTask as any).remarkChat}"</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="mb-4">
                    <Input
                        textArea
                        placeholder={isReviewPending ? "Enter final remarks (optional)..." : "What did you do in this task?"}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={3}
                        className="resize-none rounded-xl text-sm sm:text-base border-gray-200 focus:border-primary"
                    />
                </div>

                <div className="mb-6">
                    <Upload
                        multiple
                        showList={false}
                        accept="image/png,image/jpeg,image/jpg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
                        beforeUpload={(files) => {
                            const allowedExtensions = ['png', 'jpeg', 'jpg', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt']
                            if (files) {
                                for (const file of Array.from(files)) {
                                    const extension = file.name.split('.').pop()?.toLowerCase()
                                    if (!extension || !allowedExtensions.includes(extension)) {
                                        return `File type not allowed: ${file.name}. Please upload PNG, JPG, PDF, Word, Excel, or TXT files.`
                                    }
                                }
                            }
                            return true
                        }}
                        onChange={(updatedFiles) => setFiles(updatedFiles)}
                        fileList={files}
                    >
                        <div className="flex items-center gap-2 text-gray-600 cursor-pointer hover:text-primary transition-colors w-fit group py-1">
                            <HiOutlinePaperClip className="text-xl group-hover:rotate-12 transition-transform" />
                            <span className="text-sm font-semibold">Attach Files (Multi)</span>
                        </div>
                    </Upload>

                    {files.length > 0 && (
                        <div className="mt-3 border-t border-gray-100 pt-2 max-h-[140px] overflow-y-auto custom-scrollbar">
                            {files.map((file, index) => (
                                <div key={index} className="flex items-center justify-between py-1.5 px-1 hover:bg-gray-50/50 rounded-lg transition-all group/item mb-0.5 last:mb-0">
                                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                                        <div className="w-1 h-1 rounded-full bg-slate-300 flex-shrink-0" />
                                        <span className="text-xs font-medium text-gray-600 truncate" title={file.name}>
                                            {file.name}
                                        </span>
                                        <span className="text-[10px] text-slate-400 flex-shrink-0">
                                            ({(file.size / 1024).toFixed(0)}kb)
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFile(index)}
                                        className="text-slate-300 hover:text-red-500 p-1 transition-colors opacity-0 group-hover/item:opacity-100"
                                    >
                                        <HiX className="text-sm" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2 font-medium">
                    {isReviewPending ? (
                        <>
                            <Button
                                variant="solid"
                                loading={isSubmitting}
                                onClick={handleSubmit}
                                className="w-full sm:min-w-[140px] rounded-xl h-11"
                            >
                                Accept
                            </Button>
                            <Button
                                variant="default"
                                loading={isSubmitting}
                                onClick={handleReject}
                                className="w-full sm:min-w-[140px] rounded-xl bg-slate-100/80 hover:bg-slate-200 border-none text-slate-600 h-11"
                            >
                                Decline
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant="solid"
                                loading={isSubmitting}
                                onClick={handleSubmit}
                                className="w-full sm:min-w-[140px] rounded-xl shadow-primary/25 h-11"
                            >
                                Mark Done
                            </Button>
                            <Button
                                variant="default"
                                onClick={onClose}
                                className="w-full sm:min-w-[140px] rounded-xl bg-slate-100/80 hover:bg-slate-200 border-none text-slate-600 h-11"
                            >
                                Cancel
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </Dialog>
    )
}

export default RemarkModal
