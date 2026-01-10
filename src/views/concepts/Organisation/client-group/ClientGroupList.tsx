import EntityList from '@/components/shared/EntityList/EntityList'
import { clientGroupColumns } from './columns'

const ClientGroupList = () => {
    return (
        <EntityList
            title="Client Group"
            columns={clientGroupColumns}
        />
    )
}

export default ClientGroupList
