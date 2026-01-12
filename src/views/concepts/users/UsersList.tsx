import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { userColumns } from './columns'
import type { UserRow } from './columns'

const UsersList = () => {
    const navigate = useNavigate()

    const columns = userColumns({
        onEdit: (row: UserRow) => {
            navigate(`/concepts/users/edit/${row.id}`)
        },
        onView: (row: UserRow) => {
            navigate(`/concepts/users/view/${row.id}`)
        },
    })

    return (
        <ReusableTable
            title="Users"
            columns={columns}
            onAddNew={() => navigate('/concepts/users/create')}
        />
    )
}

export default UsersList
