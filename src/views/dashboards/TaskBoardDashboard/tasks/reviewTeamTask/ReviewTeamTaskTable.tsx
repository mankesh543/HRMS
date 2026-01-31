import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { apiGetTasks, TaskViewMode, apiSendReminder, Task } from '@/services/TaskService'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import useAuth from '@/auth/useAuth'
import { usePermission } from '@/utils/hooks/usePermission'
import { toast, Notification } from '@/components/ui'
import RemarkModal from '@/components/shared/TaskRemarks/RemarkModal'
import TaskDetailModal from '@/components/shared/TaskRemarks/TaskDetailModal'

const ReviewTeamTaskTable = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { user } = useAuth()
    const { hasPermission } = usePermission()
    const canEdit = hasPermission('task', 'edit')
    const swrKey = 'task-board-review-team'

    const {
        setFilterData,
        setTableData,
        tableData,
        setViewTitle,
        triggerRefresh,
        selectedCustomer,
        setSelectAllCustomer,
        filterData
    } = useReusableTableStore()

    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false)
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)

    useEffect(() => {
        setFilterData({
            viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM,
            taskStatus: ['ReviewPending']
        })
        setViewTitle('Review Pending by Team')
    }, [])

    useEffect(() => {
        if (selectedCustomer.length > 0) {
            const lastSelected = selectedCustomer[selectedCustomer.length - 1] as any
            if (lastSelected && lastSelected.taskStatus !== 'Completed') {
                setSelectedTask(lastSelected)
                setIsRemarkModalOpen(true)
            }
        }
    }, [selectedCustomer])

    const handleSendReminder = async (row: TaskRow) => {
        try {
            await apiSendReminder(row.id)
            toast.push(
                <Notification title="Success" type="success">
                    Reminder sent successfully
                </Notification>
            )
        } catch (error) {
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to send reminder
                </Notification>
            )
        }
    }

    const handleComplete = (row: TaskRow) => {
        setSelectedTask(row as any)
        setIsRemarkModalOpen(true)
    }

    const handleViewDetails = (row: TaskRow) => {
        setSelectedTask(row as any)
        setIsDetailModalOpen(true)
    }

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team/edit/${row.id}`, { state: { rowData: row, returnUrl: location.pathname } }),
                onView: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team/view/${row.id}?view=true`, { state: { rowData: row } }),
                onCopy: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team/create`, { state: { copyFrom: row, returnUrl: location.pathname } }),
                onSendReminder: handleSendReminder,
                onComplete: handleComplete,
                onViewDetails: handleViewDetails,
                onViewActivityLog: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team/view/${row.id}`, { state: { rowData: row, tab: 'activity' } }),
                currentUserId: user?.userId || undefined,
                canEdit,
                viewMode: filterData.viewMode || TaskViewMode.REVIEW_PENDING_BY_TEAM
            }),
        [navigate, user?.userId, canEdit, location.pathname, filterData.viewMode],
    )

    const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
        allColumns
            .map((col) => col.id || (col as any).accessorKey)
            .filter(Boolean),
    )

    const filteredColumns = useMemo(
        () => {
            const colMap = new Map(allColumns.map((col) => [col.id || (col as any).accessorKey, col]))
            return visibleColumns
                .map((id) => colMap.get(id))
                .filter(Boolean) as any[]
        },
        [allColumns, visibleColumns],
    )

    const handleFilterChange = (filters: Record<string, any>) => {
        setFilterData({ ...filters, viewMode: filters.viewMode || filterData.viewMode })
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const handleReset = () => {
        setFilterData({
            viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM,
            taskStatus: ['ReviewPending']
        })
        setTableData({ ...tableData, pageIndex: 1 })
    }

    return (
        <>
            <ReusableTable
                title="Review Pending by Team"
                columns={filteredColumns}
                fetchData={apiGetTasks}
                swrKey={swrKey}
                onAddNew={() => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team/create`, { state: { returnUrl: location.pathname } })}
                sideFilter={(onClose: any, defaultValues: any) => (
                    <ReusableVerticalFilter
                        entityKey="task"
                        defaultValues={defaultValues}
                        mainFields={[
                            { id: 'taskStatus', label: 'Status', isMulti: true },
                        ]}
                        otherFields={[
                            { id: 'taskNo', label: 'Task No.' },
                            { id: 'taskTitle', label: 'Task Title' },
                            { id: 'assignedTo', label: 'Assigned To' },
                            { id: 'priority', label: 'Priority', isMulti: true },
                            { id: 'project', label: 'Project' },
                            { id: 'createdBy', label: 'Created By' },
                            { id: 'reminderTime', label: 'Reminder Time' },
                            { id: 'lastpdateTime', label: 'Last Update Time' },
                            { id: 'reviewedTime', label: 'ReviewedTime' },
                            { id: 'completedTime', label: 'CompletedTime' },
                            { id: 'deletedTime', label: 'DeletedTime' },
                            { id: 'note', label: 'Remark' },

                        ]}
                        onFilterChange={handleFilterChange}
                        onReset={handleReset}
                        onClose={onClose}
                    />
                )}
                actionTools={
                    <ColumnSelector
                        columns={allColumns}
                        visibleColumns={visibleColumns}
                        onColumnChange={setVisibleColumns}
                    />
                }
            />
            <RemarkModal
                isOpen={isRemarkModalOpen}
                onClose={() => {
                    setIsRemarkModalOpen(false)
                    setSelectAllCustomer([])
                }}
                task={selectedTask}
                onSuccess={() => {
                    triggerRefresh()
                    setSelectAllCustomer([])
                }}
            />
            <TaskDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                task={selectedTask as any}
            />
        </>
    )
}

export default ReviewTeamTaskTable
