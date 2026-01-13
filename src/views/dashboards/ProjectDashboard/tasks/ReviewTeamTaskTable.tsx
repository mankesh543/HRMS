import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { taskColumns } from '../taskTableColumns'
import type { TaskRow } from '../taskTableColumns'          

const ReviewTeamTaskTable = () => {
    const navigate = useNavigate()

    const columns = taskColumns({
        onEdit: (row: TaskRow) =>
            navigate(`/concepts/tasks/edit/${row.id}`),
        onView: (row: TaskRow) =>
            navigate(`/concepts/tasks/view/${row.id}`),
    })

    return (
        <ReusableTable
            title="Review Team Tasks"
            columns={columns}
            onAddNew={() => navigate('/concepts/tasks/create')}
        />
    )
}

export default ReviewTeamTaskTable
