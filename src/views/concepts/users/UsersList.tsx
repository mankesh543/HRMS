import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { userColumns } from './columns'
import type { UserRow } from './columns'
import { USER_ROUTES } from '@/constants/route.constant'

const UsersList = () => {
    const navigate = useNavigate()

    const columns = userColumns({
        onEdit: (row: UserRow) => {
            navigate(USER_ROUTES.edit(row.id))
        },
        onView: (row: UserRow) => {
            navigate(USER_ROUTES.view(row.id))
        },
    })

    return (
        <ReusableTable
            title="Users"
            columns={columns}
            onAddNew={() => navigate(USER_ROUTES.create)}
        />
    )
}

export default UsersList
