import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientCompanyColumns } from './columns'

const ClientCompanyList = () => {
    return (
        <ReusableTable
            title="Client Company"
            columns={clientCompanyColumns}
        />
    )
}

export default ClientCompanyList
