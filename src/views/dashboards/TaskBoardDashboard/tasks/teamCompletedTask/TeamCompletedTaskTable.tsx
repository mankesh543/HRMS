import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { apiGetTeamCompletedTasks } from '@/services/TaskService'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const TeamCompletedTaskTable = () => {
    const navigate = useNavigate()
    const { setFilterData, setTableData, tableData } = useReusableTableStore()

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-completed/edit/${row.id}`, { state: { rowData: row } }),
                onView: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-completed/view/${row.id}`, { state: { rowData: row } }),
            }),
        [navigate],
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
        setFilterData(filters)
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const handleReset = () => {
        setFilterData({})
        setTableData({ ...tableData, pageIndex: 1 })
    }

    return (
        <ReusableTable
            title="Team Completed Tasks"
            columns={filteredColumns}
            fetchData={apiGetTeamCompletedTasks}
            swrKey="team-completed-tasks"
            onAddNew={() => navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-completed/create`)}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="task"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                    ]}
                    otherFields={[
                        { id: 'taskNo', label: 'Task No.' },
                        { id: 'taskTitle', label: 'Task Title' },
                        { id: 'assignedTo', label: 'Assigned To' },
                        { id: 'priority', label: 'Priority' },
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
    )
}

export default TeamCompletedTaskTable
