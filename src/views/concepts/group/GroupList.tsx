import EntityList from '@/components/shared/EntityList/EntityList'
import { groupColumns } from './columns'

const GroupList = () => {
    return (
        <EntityList
            title="Groups"
            columns={groupColumns}
        />
    )
}

export default GroupList
