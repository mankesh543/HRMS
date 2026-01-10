import EntityList from '@/components/shared/EntityList/EntityList'
import { userColumns } from './columns'

const UserList = () => {
  return (
    <EntityList
      title="Users"
      columns={userColumns}
    />
  )
}

export default UserList
