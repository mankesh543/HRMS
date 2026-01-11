import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientGroupColumns } from './columns'

const ClientGroupList = () => {
    return (
        <ReusableTable
            title="Client Group"
            columns={clientGroupColumns}
        />
    )
}

export default ClientGroupList
