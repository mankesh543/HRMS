import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientSubLocationColumns } from './columns'
import type { ClientSubLocationRow } from './columns'
import { CLIENT_SUB_LOCATION_ROUTES } from '@/constants/route.constant'

const ClientSubLocationList = () => {
    const navigate = useNavigate()

    const columns = clientSubLocationColumns({
        onEdit: (row: ClientSubLocationRow) =>
            navigate(
                CLIENT_SUB_LOCATION_ROUTES.edit(row.id)
            ),
        onView: (row: ClientSubLocationRow) =>
            navigate(
                CLIENT_SUB_LOCATION_ROUTES.view(row.id)
            ),
    })

    return (
        <ReusableTable
            title="Client Sub Location"
            columns={columns}
            onAddNew={() =>
                navigate(
                    CLIENT_SUB_LOCATION_ROUTES.create
                )
            }
        />
    )
}

export default ClientSubLocationList
