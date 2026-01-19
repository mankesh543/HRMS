import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { apiGetProjectTasks } from '@/services/ProjectService'

const TeamCompletedTaskTable = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/edit/${row.id}`),
                onView: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/view/${row.id}`),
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
            title="Team Completed Tasks"
            columns={filteredColumns}
            fetchData={apiGetProjectTasks}
            swrKey="team-completed-tasks"
            onAddNew={() => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/create`)}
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
