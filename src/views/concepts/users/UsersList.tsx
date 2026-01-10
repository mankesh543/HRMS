import EntityList from '@/components/shared/EntityList/EntityList'
import { userColumns } from './columns'

const UsersList = () => {
  return (
    <EntityList
      title="Users"
      columns={userColumns}
    />
  )
}

export default UsersList
