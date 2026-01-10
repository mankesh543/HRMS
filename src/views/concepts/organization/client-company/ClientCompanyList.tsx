import EntityList from '@/components/shared/EntityList/EntityList'
import { clientCompanyColumns } from './columns'

const ClientCompanyList = () => {
    return (
        <EntityList
            title="Client Company"
            columns={clientCompanyColumns}
        />
    )
}

export default ClientCompanyList
