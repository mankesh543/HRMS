import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { apiGetProjectTasks } from '@/services/ProjectService'

const MyCompletedTaskTable = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/edit/${row.id}`),
                onView: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/view/${row.id}`),
            }),
        [navigate],
    )

    const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
        allColumns
            .map((col) => col.id || (col as any).accessorKey)
            .filter(Boolean),
    )

    const filteredColumns = useMemo(
        () =>
            allColumns.filter((col) => {
                const id = col.id || (col as any).accessorKey
                return !id || visibleColumns.includes(id)
            }),
        [allColumns, visibleColumns],
    )

    return (
        <ReusableTable
            title="My Completed Tasks"
            columns={filteredColumns}
            fetchData={apiGetProjectTasks}
            swrKey="my-completed-tasks"
            onAddNew={() => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/create`)}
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

export default MyCompletedTaskTable
