import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useState } from 'react'
import { apiSubmitForReview, apiFinalizeComplete } from '@/services/TaskService'
import type { Task } from '@/services/TaskService'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'

interface RemarkModalProps {
    isOpen: boolean
    onClose: () => void
    task: Task | null
    onSuccess?: () => void
}

const RemarkModal = ({ isOpen, onClose, task, onSuccess }: RemarkModalProps) => {
    const [remarks, setRemarks] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const isReviewPending = task?.taskStatus === 'ReviewPending'

    const handleSubmit = async () => {
        if (!task) return

        setIsSubmitting(true)
        try {
            if (isReviewPending) {
                await apiFinalizeComplete(task.id, remarks)
                toast.push(
                    <Notification title="Success" type="success">
                        Task finalized and moved to completed
                    </Notification>
                )
            } else {
                await apiSubmitForReview(task.id, remarks)
                toast.push(
                    <Notification title="Success" type="success">
                        Task submitted for review
                    </Notification>
                )
            }

            setRemarks('')
            onSuccess?.()
            onClose()
        } catch (error) {
            console.error('Failed to update task', error)
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to update task. Please try again.
                </Notification>
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
            contentClassName="p-0"
        >
            <div className="p-6">
                <h4 className="text-center mb-2 font-semibold text-gray-800">
                    {isReviewPending
                        ? 'Approve and Finalize Task completion'
                        : 'Enter Remarks to mark as completed'}
                </h4>
                {task && (
                    <div className="text-center mb-6">
                        <p className="text-gray-600 font-medium text-xs mb-1">
                            {task.taskNo}: {task.taskTitle}
                        </p>
                        {isReviewPending && (task as any).remarkChat && (
                            <div className="bg-slate-50 p-2 rounded-lg text-left mt-3 border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Worker's Remark:</span>
                                <p className="text-xs text-slate-600 italic">"{(task as any).remarkChat}"</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="mb-6">
                    <Input
                        textArea
                        placeholder={isReviewPending ? "Enter final remarks (optional)..." : "What did you do in this task?"}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={4}
                        className="resize-none"
                    />
                </div>

                <div className="flex items-center justify-center gap-4 mt-2">
                    <Button
                        variant="solid"
                        loading={isSubmitting}
                        onClick={handleSubmit}
                        className="min-w-[130px] rounded-xl shadow-lg shadow-primary/20"
                    >
                        {isReviewPending ? 'Finalize' : 'Submit'}
                    </Button>
                    <Button
                        variant="default"
                        onClick={onClose}
                        className="min-w-[130px] rounded-xl bg-slate-100 hover:bg-slate-200 border-none text-slate-600"
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default RemarkModal
