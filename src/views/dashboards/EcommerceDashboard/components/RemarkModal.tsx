import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useState } from 'react'
import { apiUpdateTask } from '@/services/TaskService'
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

    const handleSubmit = async () => {
        if (!task) return

        setIsSubmitting(true)
        try {
            await apiUpdateTask(task.id, {
                remarkChat: remarks,
                taskStatus: 'Completed'
            })

            toast.push(
                <Notification title="Success" type="success">
                    Task marked as completed
                </Notification>
            )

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
                    Enter Remarks to mark as completed
                </h4>
                {task && (
                    <p className="text-center mb-6 text-gray-600 font-medium">
                        {task.taskNo}: {task.taskTitle}
                    </p>
                )}

                <div className="mb-6">
                    <Input
                        textArea
                        placeholder="Enter your remarks here..."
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
                        Submit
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
