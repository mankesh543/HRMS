import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { groupColumns } from './columns'

const GroupList = () => {
    return (
        <ReusableTable
            title="Groups"
            columns={groupColumns}
        />
    )
}

export default GroupList
