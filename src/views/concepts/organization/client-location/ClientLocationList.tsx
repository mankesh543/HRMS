import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientLocationColumns } from './columns'
import type { ClientLocationRow } from './columns'

const ClientLocationList = () => {
    const navigate = useNavigate()

    const columns = clientLocationColumns({
        onEdit: (row: ClientLocationRow) =>
            navigate(`/concepts/organization/client-location/edit/${row.id}`),
        onView: (row: ClientLocationRow) =>
            navigate(`/concepts/organization/client-location/view/${row.id}`),
    })

    return (
        <ReusableTable
            title="Client Location"
            columns={columns}
            onAddNew={() =>
                navigate('/concepts/organization/client-location/create')
            }
        />
    )
}

export default ClientLocationList
