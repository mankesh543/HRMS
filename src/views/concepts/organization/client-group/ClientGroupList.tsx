import ReusableTable from '@/components/shared/ReusableTable'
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
