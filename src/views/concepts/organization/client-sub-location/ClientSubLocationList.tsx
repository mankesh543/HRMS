import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientSubLocationColumns } from './columns'
import type { ClientSubLocationRow } from './columns'

const ClientSubLocationList = () => {
    const navigate = useNavigate()

    const columns = clientSubLocationColumns({
        onEdit: (row: ClientSubLocationRow) =>
            navigate(
                `/concepts/organization/client-sub-location/edit/${row.id}`
            ),
        onView: (row: ClientSubLocationRow) =>
            navigate(
                `/concepts/organization/client-sub-location/view/${row.id}`
            ),
    })

    return (
        <ReusableTable
            title="Client Sub Location"
            columns={columns}
            onAddNew={() =>
                navigate(
                    '/concepts/organization/client-sub-location/create'
                )
            }
        />
    )
}

export default ClientSubLocationList
