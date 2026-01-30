import { useSessionUser } from '@/store/authStore'
import { toast, Notification } from '@/components/ui'
import { apiRefreshPermissions } from '@/services/AuthService'

export const usePermission = () => {
    const { user, setUser } = useSessionUser()
    const permissions = user?.permissions || {}

    const hasPermission = (module: string, action: string) => {
        // Super Admin check
        if (permissions.isSuperAdmin || permissions.all?.includes(action)) {
            return true
        }

        const modulePermissions = permissions[module]
        return modulePermissions?.includes(action)
    }

    const checkWithToast = (module: string, action: string) => {
        const permitted = hasPermission(module, action)
        if (!permitted) {
            toast.push(
                <Notification title="Permission Denied" type="danger">
                    You do not have permission to perform this action ({action} on {module}).
                </Notification>
            )
        }
        return permitted
    }

    const refreshPermissions = async () => {
        try {
            const updatedUser = await apiRefreshPermissions()
            setUser(updatedUser)
            return updatedUser
        } catch (error) {
            console.error('Failed to refresh permissions:', error)
            return null
        }
    }

    return { hasPermission, checkWithToast, permissions, refreshPermissions }
}
