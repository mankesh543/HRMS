import Button from '@/components/ui/Button'
import { useRolePermissionsStore } from '../store/rolePermissionsStore'

const RolesPermissionsGroupsAction = () => {
    const { setRoleDialog, setSelectedRole } = useRolePermissionsStore()

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="solid"
                size="md"
                className="font-bold rounded-xl"
                onClick={() => {
                    setSelectedRole('')
                    setRoleDialog({
                        type: 'new',
                        open: true,
                    })
                }}
            >
                Create role
            </Button>
        </div>
    )
}

export default RolesPermissionsGroupsAction
