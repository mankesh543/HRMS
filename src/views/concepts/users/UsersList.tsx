import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { userColumns } from './columns'

const UsersList = () => {
  return (
    <ReusableTable
      title="Users"
      columns={userColumns}
    />
  )
}

export default UsersList
