import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientLocationColumns } from './columns'
import type { ClientLocationRow } from './columns'
import { CLIENT_LOCATION_ROUTES } from '@/constants/route.constant'

const ClientLocationList = () => {
    const navigate = useNavigate()

    const columns = clientLocationColumns({
        onEdit: (row: ClientLocationRow) =>
            navigate(CLIENT_LOCATION_ROUTES.edit(row.id)),
        onView: (row: ClientLocationRow) =>
            navigate(CLIENT_LOCATION_ROUTES.view(row.id)),
    })

    return (
        <ReusableTable
            title="Client Location"
            columns={columns}
            onAddNew={() =>
                navigate(CLIENT_LOCATION_ROUTES.create)
            }
        />
    )
}

export default ClientLocationList
