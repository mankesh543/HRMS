import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { ipAddressesColumns } from './columns'

const IpAddressesList = () => {
    return (
        <ReusableTable
            title="IP Address"
            columns={ipAddressesColumns}
        />
    )
}

export default IpAddressesList
