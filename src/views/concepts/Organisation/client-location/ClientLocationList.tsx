import EntityList from '@/components/shared/EntityList/EntityList'
import { clientLocationColumns } from './columns'

const ClientLocationList = () => {
    return (
        <EntityList
            title="Client Location"
            columns={clientLocationColumns}
        />
    )
}

export default ClientLocationList
