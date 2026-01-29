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

// ...

const TaskAcceptanceModal = () => {
    const [pendingTasks, setPendingTasks] = useState<any[]>([])
    const [currentTask, setCurrentTask] = useState<any>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { user } = useAuth()

    const fetchPendingAcceptances = async () => {
        try {
            const response = await apiGetPendingAcceptances<any>()
            console.log('Pending Acceptances Raw Response:', response);

            // Defensive check: response might be the array OR an object with data property
            const tasks = Array.isArray(response) ? response : (response?.data || []);

            // DEBUG TOAST: Remove after fixing
            toast.push(
                <Notification title="Debug Status" type="info" duration={2000}>
                    {`Type: ${Array.isArray(response) ? 'Array' : 'Object'}, Count: ${tasks.length}`}
                </Notification>
            )

            if (tasks.length > 0) {
                setPendingTasks(tasks)
                setCurrentTask(tasks[0])
                setIsOpen(true)
            } else {
                setIsOpen(false)
            }
        } catch (error) {
            console.error('Failed to fetch pending acceptances', error)
            toast.push(
                <Notification title="Debug Error" type="danger">
                    Failed to fetch tasks
                </Notification>
            )
        }
    }

    useEffect(() => {
        if (user) {
            fetchPendingAcceptances()
            // Poll every 3 seconds for near real-time updates
            const interval = setInterval(fetchPendingAcceptances, 3000)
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

            // Trigger refresh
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

    return (
        <Dialog
            isOpen={isOpen}
            onClose={() => { }} // Disallow closing without action
            closable={false}
        >
            <div className="p-4">
                <h3 className="mb-2">New Group Task Assigned</h3>
                <h4 className="mb-2">{currentTask.pendingTask?.taskTitle}</h4>
                <p className="text-gray-500 mb-4">
                    This task has been assigned to group: <strong>{currentTask.group?.groupName}</strong>.
                    Please accept to add it to your pending tasks or reject it.
                </p>
                <div className="flex justify-end gap-2">
                    <Button
                        variant="solid"
                        className="bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => handleAction('REJECTED')}
                        loading={loading}
                    >
                        Reject
                    </Button>
                    <Button
                        variant="solid"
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
