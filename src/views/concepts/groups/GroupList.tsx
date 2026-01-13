import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { groupColumns } from './columns'
import type { GroupRow } from './columns'
import { GROUP_ROUTES } from '@/constants/route.constant'

const GroupList = () => {
    const navigate = useNavigate()

    const columns = groupColumns({
        onEdit: (row: GroupRow) =>
            navigate(GROUP_ROUTES.edit(row.id)),
        onView: (row: GroupRow) =>
            navigate(GROUP_ROUTES.view(row.id)),
    })

    return (
        <ReusableTable
            title="Groups"
            columns={columns}
            onAddNew={() => navigate(GROUP_ROUTES.create)}
        />
    )
}

export default GroupList
