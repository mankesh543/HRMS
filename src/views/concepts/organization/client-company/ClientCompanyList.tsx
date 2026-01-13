import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'
import { CLIENT_COMPANY_ROUTES } from '@/constants/route.constant'

const ClientCompanyList = () => {
    const navigate = useNavigate()

    const columns = clientCompanyColumns({
        onEdit: (row: ClientCompanyRow) =>
            navigate(CLIENT_COMPANY_ROUTES.edit(row.id)),
        onView: (row: ClientCompanyRow) =>
            navigate(CLIENT_COMPANY_ROUTES.view(row.id)),
    })

    return (
        <ReusableTable
            title="Client Company"
            columns={columns}
            onAddNew={() =>
                navigate(CLIENT_COMPANY_ROUTES.create)
            }
        />
    )
}

export default ClientCompanyList
