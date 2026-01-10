import EntityList from '@/components/shared/EntityList/EntityList'
import { clientSubLocationColumns } from './columns'

const ClientSubLocationList = () => {
    return (
        <EntityList
            title="Client Sub Location"
            columns={clientSubLocationColumns}
        />
    )
}

export default ClientSubLocationList
