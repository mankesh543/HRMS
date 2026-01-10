import EntityList from '@/components/shared/EntityList/EntityList'
import { ipAddressColumns } from './columns'

const IpAddressList = () => {
    return (
        <EntityList
            title="IP Address"
            columns={ipAddressColumns}
        />
    )
}

export default IpAddressList
