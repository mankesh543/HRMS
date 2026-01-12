import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'

const ClientCompanyList = () => {
    const navigate = useNavigate()

    const columns = clientCompanyColumns({
        onEdit: (row: ClientCompanyRow) =>
            navigate(`/concepts/organization/client-company/edit/${row.id}`),
        onView: (row: ClientCompanyRow) =>
            navigate(`/concepts/organization/client-company/view/${row.id}`),
    })

    return (
        <ReusableTable
            title="Client Company"
            columns={columns}
            onAddNew={() =>
                navigate('/concepts/organization/client-company/create')
            }
        />
    )
}

export default ClientCompanyList
