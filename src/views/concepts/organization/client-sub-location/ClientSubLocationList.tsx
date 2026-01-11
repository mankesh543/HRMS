import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { clientSubLocationColumns } from './columns'

const ClientSubLocationList = () => {
    return (
        <ReusableTable
            title="Client Sub Location"
            columns={clientSubLocationColumns}
        />
    )
}

export default ClientSubLocationList
