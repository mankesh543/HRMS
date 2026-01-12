import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { groupColumns } from './columns'
import type { GroupRow } from './columns'

const GroupList = () => {
    const navigate = useNavigate()

    const columns = groupColumns({
        onEdit: (row: GroupRow) =>
            navigate(`/concepts/groups/edit/${row.id}`),
        onView: (row: GroupRow) =>
            navigate(`/concepts/groups/view/${row.id}`),
    })

    return (
        <ReusableTable
            title="Groups"
            columns={columns}
            onAddNew={() => navigate('/concepts/groups/create')}
        />
    )
}

export default GroupList
