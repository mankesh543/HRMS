import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from './column'
import type { TaskRow } from './column'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetTasks,
    apiDeleteTask,
    apiSendReminder,
    apiDownloadTasks,
    Task,
} from '@/services/TaskService'
import { apiGetProjects } from '@/services/ProjectService'
import endpointConfig from '@/configs/endpoint.config'
import { toast, Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import RemarkModal from '@/components/shared/TaskRemarks/RemarkModal'
import TaskDetailModal from '@/components/shared/TaskRemarks/TaskDetailModal'

import useAuth from '@/auth/useAuth'

const TaskList = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { user } = useAuth()
    const swrKey = endpointConfig.tasks

    const { setFilterData, setTableData, tableData, triggerRefresh, selectedCustomer, setSelectAllCustomer, filterData, setViewTitle } = useReusableTableStore()

    useEffect(() => {
        const params = new URLSearchParams(location.search)
        const viewMode = params.get('viewMode') as any
        const taskStatus = params.get('taskStatus')

        if (viewMode || taskStatus) {
            const newFilters: any = {}
            if (viewMode) {
                newFilters.viewMode = viewMode

                // Set appropriate title based on viewMode
                const titles: Record<string, string> = {
                    'MY_PENDING': 'My Pending Tasks',
                    'TEAM_PENDING': 'Team Pending Tasks',
                    'MY_COMPLETED': 'My Completed Tasks',
                    'TEAM_COMPLETED': 'Team Completed Tasks',
                    'REVIEW_PENDING_BY_ME': 'Review Pending by Me',
                    'REVIEW_PENDING_BY_TEAM': 'Review Pending by Team'
                }
                setViewTitle(titles[viewMode] || 'All Tasks')
            }
            if (taskStatus) {
                newFilters.taskStatus = taskStatus.split(',')
            }

            setFilterData(newFilters)
            setTableData({ ...tableData, pageIndex: 1 })
        } else {
            setFilterData({ viewMode: 'ALL' })
            setViewTitle('All Tasks')
        }
    }, [location.search])

    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false)
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)

    // Trigger modal when row is selected from the table's "starting" checkbox
    useEffect(() => {
        if (selectedCustomer.length > 0) {
            const task = selectedCustomer[selectedCustomer.length - 1] as any
            if (task && task.taskStatus !== 'Completed') {
                setSelectedTask(task)
                setIsRemarkModalOpen(true)
            }
        }
    }, [selectedCustomer])

    const handleComplete = (row: TaskRow) => {
        setSelectedTask(row as any)
        setIsRemarkModalOpen(true)
    }

    const handleViewDetails = (row: TaskRow) => {
        setSelectedTask(row as any)
        setIsDetailModalOpen(true)
    }

    const handleSendReminder = async (row: TaskRow) => {
        try {
            await apiSendReminder(row.id)
            toast.push(
                <Notification title="Reminder Sent" type="success" variant="centered">
                    The reminder has been sent to the assignee successfully.
                </Notification>,
                { placement: 'middle-center' }
            )
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger" variant="centered">
                    {error?.response?.data?.message || 'Failed to send reminder'}
                </Notification>,
                { placement: 'middle-center' }
            )
        }
    }

    const canEdit = useMemo(() => {
        if (!user?.authority) return false
        return user.authority.includes('ADMIN')
    }, [user?.authority])

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => {
                    navigate(`${WORKSPACE_PREFIX_PATH}/tasks/edit/${row.id}`, {
                        state: { rowData: row, returnUrl: location.pathname }
                    })
                },
                onView: (row: TaskRow) => {
                    navigate(`${WORKSPACE_PREFIX_PATH}/tasks/edit/${row.id}?view=true`, {
                        state: { rowData: row }
                    })
                },
                onCopy: (row: TaskRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/tasks/create`, {
                        state: { copyFrom: row, returnUrl: location.pathname }
                    }),
                onComplete: handleComplete,
                onViewDetails: handleViewDetails,
                onViewActivityLog: (row: TaskRow) => navigate(`${WORKSPACE_PREFIX_PATH}/account/activity-log`, {
                    state: { taskNo: row.taskNo }
                }),
                onSendReminder: handleSendReminder,
                currentUserId: user?.userId || undefined,
                canEdit,
                viewMode: filterData.viewMode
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

    // Delete functionality removed as per user request
    /*
    const handleDelete = async (items: any[]) => {
        try {
            for (const item of items) {
                await apiDeleteTask(item.id)
            }
            toast.push(
                <Notification title="Success" type="success">
                    {items.length} records deleted successfully
                </Notification>
            )
            triggerRefresh()
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Failed to delete records'}
                </Notification>
            )
        }
    }
    */

    const handleFilterChange = (filters: Record<string, any>) => {
        const newFilters = { ...filters }
        if (filterData.viewMode) {
            newFilters.viewMode = filterData.viewMode
        }
        setFilterData(newFilters)
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const handleReset = () => {
        setFilterData(filterData.viewMode ? { viewMode: filterData.viewMode } : {})
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const [projectOptions, setProjectOptions] = useState<{ label: string, value: string }[]>([])

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                // Fetching with a safe high limit to avoid server errors (100k might be too large)
                const response = await apiGetProjects({ pageSize: 2000 })
                console.log('Projects API Response:', response)

                // Handle different response structures
                let projects = []
                if (Array.isArray(response)) {
                    projects = response
                } else if (response && response.data) {
                    // Check if response.data is an object with data property or direct array
                    if (Array.isArray(response.data)) {
                        projects = response.data
                    } else if (response.data.data && Array.isArray(response.data.data)) {
                        projects = response.data.data
                    }
                }

                console.log('Parsed Projects:', projects)

                const options = projects.map((p: any) => ({
                    label: p.projectName || p.name,
                    value: p.id
                }))
                setProjectOptions(options)
            } catch (error) {
                console.error('Failed to fetch projects for filter', error)
            }
        }
        fetchProjects()
    }, [])

    return (
        <>
            <ReusableTable
                title="All Tasks"
                permissionModule="task"
                columns={filteredColumns}
                filterColumns={allColumns}
                onAddNew={() => navigate(`${WORKSPACE_PREFIX_PATH}/tasks/create`, {
                    state: { returnUrl: location.pathname }
                })}
                fetchData={apiGetTasks}
                swrKey={swrKey}
                onDownload={() => apiDownloadTasks(filterData)}
                // onDelete removed to disable delete option in table
                onReset={() => {
                    const params = new URLSearchParams(location.search)
                    const viewMode = (params.get('viewMode') as any) || 'ALL'

                    setFilterData({ viewMode })

                    const titles: Record<string, string> = {
                        'MY_PENDING': 'My Pending Tasks',
                        'TEAM_PENDING': 'Team Pending Tasks',
                        'MY_COMPLETED': 'My Completed Tasks',
                        'TEAM_COMPLETED': 'Team Completed Tasks',
                        'REVIEW_PENDING_BY_ME': 'Review Pending by Me',
                        'REVIEW_PENDING_BY_TEAM': 'Review Pending by Team'
                    }
                    if (viewMode !== 'ALL') {
                        setViewTitle(titles[viewMode] || 'All Tasks')
                    } else {
                        setViewTitle('All Tasks')
                    }

                    setVisibleColumns(
                        allColumns
                            .map((col) => col.id || (col as any).accessorKey)
                            .filter(Boolean),
                    )
                }}
                sideFilter={(onClose: any, defaultValues: any) => (
                    <ReusableVerticalFilter
                        entityKey="task"
                        defaultValues={defaultValues}
                        mainFields={[
                            {
                                id: 'taskStatus',
                                label: 'Task Status',
                                type: 'select',
                                isMulti: true,
                                options: [
                                    { label: 'Pending', value: 'Pending' },
                                    { label: 'Review Pending', value: 'ReviewPending' },
                                    { label: 'Completed', value: 'Completed' },
                                ],
                            },
                            {
                                id: 'projectId',
                                label: 'Project',
                                type: 'select',
                                options: projectOptions
                            },
                            { id: 'assignedTo', label: 'Assigned To', type: 'text' },
                        ]}
                        otherFields={[
                            { id: 'taskNo', label: 'Task No.' },
                            { id: 'taskTitle', label: 'Task Title' },
                            {
                                id: 'priority',
                                label: 'Priority',
                                type: 'select',
                                isMulti: true,
                                options: [
                                    { label: 'Low', value: 'Low' },
                                    { label: 'Medium', value: 'Medium' },
                                    { label: 'High', value: 'High' },
                                    { label: 'Critical', value: 'Critical' },
                                ],
                            },
                            { id: 'document', label: 'Document', type: 'text' },
                            { id: 'createdBy', label: 'Created By', type: 'text' },
                            { id: 'createdTime', label: 'Created Time', type: 'date' },
                            { id: 'deadline', label: 'Deadline', type: 'date' },
                            { id: 'editTime', label: 'Edit Time', type: 'date' },
                            { id: 'reminderTime', label: 'Reminder Time', type: 'date' },
                            { id: 'reviewedTime', label: 'In Review Time', type: 'date' },
                            { id: 'completeTime', label: 'Completed Time', type: 'date' },
                            { id: 'remarkChat', label: 'Remark' },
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

export default TaskList
