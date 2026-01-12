import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'

const ClientGroupList = () => {
    const navigate = useNavigate()

    const columns = clientGroupColumns({
        onEdit: (row: ClientGroupRow) =>
            navigate(`/concepts/organization/client-group/edit/${row.id}`),
        onView: (row: ClientGroupRow) =>
            navigate(`/concepts/organization/client-group/view/${row.id}`),
    })

    return (
        <ReusableTable
            title="Client Group"
            columns={columns}
            onAddNew={() =>
                navigate('/concepts/organization/client-group/create')
            }
        />
    )
}

export default ClientGroupList
