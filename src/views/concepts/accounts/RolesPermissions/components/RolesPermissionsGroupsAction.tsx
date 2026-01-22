import Button from '@/components/ui/Button'
import { useRolePermissionsStore } from '../store/rolePermissionsStore'

const RolesPermissionsGroupsAction = () => {
    const { setRoleDialog } = useRolePermissionsStore()

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="solid"
                size="sm"
                className="font-bold rounded-xl"
                onClick={() =>
                    setRoleDialog({
                        type: 'new',
                        open: true,
                    })
                }
            >
                Create role
            </Button>
        </div>
    )
}

export default RolesPermissionsGroupsAction
