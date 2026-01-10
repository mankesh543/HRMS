import EntityList from '@/components/shared/EntityList/EntityList'
import { ipAddressesColumns } from './columns'

const IpAddressesList = () => {
    return (
        <EntityList
            title="IP Address"
            columns={ipAddressesColumns}
        />
    )
}

export default IpAddressesList
