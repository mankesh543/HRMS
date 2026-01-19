import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { toast, Notification } from '@/components/ui'

import { apiGetProjectTasks } from '@/services/ProjectService'

const TeamPendingTaskTable = () => {
    const navigate = useNavigate()

    const location = useLocation()

    useEffect(() => {
        const params = new URLSearchParams(location.search)
        if (params.get('action') === 'shared') {
            toast.push(
                <Notification title="File Shared" type="success">
                    File received from external app. Redirecting to task creation...
                </Notification>
            )
            // Redirect to create page to handle the file
            // Use replace: true to prevent back button loop
            navigate(
                `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/create?origin=shared`,
                { replace: true },
            )
        }
    }, [location.search, navigate])

    const allColumns = useMemo(
        () =>
            taskColumns({
                onEdit: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/edit/${row.id}`),
                onView: (row: TaskRow) => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/view/${row.id}`),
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
            title="Team Pending Tasks"
            columns={filteredColumns}
            fetchData={apiGetProjectTasks}
            swrKey="team-pending-tasks"
            onAddNew={() => navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/create`)}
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

export default TeamPendingTaskTable
