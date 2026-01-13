import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'
import { CLIENT_GROUP_ROUTES } from '@/constants/route.constant'

const ClientGroupList = () => {
    const navigate = useNavigate()

    const columns = clientGroupColumns({
        onEdit: (row: ClientGroupRow) =>
            navigate(CLIENT_GROUP_ROUTES.edit(row.id)),
        onView: (row: ClientGroupRow) =>
            navigate(CLIENT_GROUP_ROUTES.view(row.id)),
    })

    return (
        <ReusableTable
            title="Client Group"
            columns={columns}
            onAddNew={() =>
                navigate(CLIENT_GROUP_ROUTES.create)
            }
        />
    )
}

export default ClientGroupList
