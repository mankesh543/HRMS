import { useSessionUser } from '@/store/authStore'
import { toast, Notification } from '@/components/ui'
import { apiRefreshPermissions } from '@/services/AuthService'

export const usePermission = () => {
    const { user, setUser } = useSessionUser()
    const permissions = user?.permissions || {}

    const hasPermission = (module: string, action: string) => {
        if (!user || !user.permissions) return false
        const perms = user.permissions

        // Super Admin check
        if (perms.isSuperAdmin || perms.all?.includes(action)) {
            return true
        }

        // Handle nested module format like "others.calendar", "others.ai", etc.
        if (module.includes('.')) {
            const [parentKey, childKey] = module.split('.');
            const parentPerms = perms[parentKey];
            
            if (!parentPerms || typeof parentPerms !== 'object') {
                return false;
            }
            
            // Check if child module has the action permission
            // Expected structure: others: { calendar: ["view"], ai: ["view"], ... }
            const childPerms = (parentPerms as Record<string, any>)[childKey];
            if (Array.isArray(childPerms)) {
                return childPerms.map((a: string) => a.toLowerCase()).includes(action.toLowerCase());
            }
            
            return false;
        }

        // Case-insensitive module lookup (handles 'task' vs 'Task')
        const getModulePermissions = (modName: string) => {
            const key = Object.keys(perms).find(k => k.toLowerCase() === modName.toLowerCase());
            return key ? perms[key] : null;
        }

        const modulePermissions = getModulePermissions(module)

        if (!modulePermissions) return false

        // Handle Array format: ['view', 'add']
        if (Array.isArray(modulePermissions)) {
            return modulePermissions.map((a: string) => a.toLowerCase()).includes(action.toLowerCase())
        }

        // Handle Object format: { view: true, add: false }
        if (typeof modulePermissions === 'object') {
            // Case-insensitive action lookup in object keys
            const actionKey = Object.keys(modulePermissions).find(k => k.toLowerCase() === action.toLowerCase());
            return actionKey ? (modulePermissions[actionKey] === true || modulePermissions[actionKey] === 'true') : false;
        }

        return false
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
