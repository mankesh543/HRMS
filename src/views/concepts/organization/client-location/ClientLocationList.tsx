import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientLocationColumns } from './columns'

const ClientLocationList = () => {
    return (
        <ReusableTable
            title="Client Location"
            columns={clientLocationColumns}
        />
    )
}

export default ClientLocationList
