import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'
import { TASK_ROUTES } from '@/constants/route.constant'

const TeamCompletedTaskTable = () => {
    const navigate = useNavigate()

    const columns = taskColumns({
        onEdit: (row: TaskRow) =>
            navigate(TASK_ROUTES.edit(row.id)),
        onView: (row: TaskRow) =>
            navigate(TASK_ROUTES.view(row.id)),
    })

    return (
        <ReusableTable
            title="Team Completed Tasks"
            columns={columns}
            onAddNew={() => navigate(TASK_ROUTES.create)}
        />
    )
}

export default TeamCompletedTaskTable
