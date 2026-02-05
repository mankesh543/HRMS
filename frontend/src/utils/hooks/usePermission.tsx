import { useSessionUser } from '@/store/authStore'
import { toast, Notification } from '@/components/ui'
import { apiRefreshPermissions } from '@/services/AuthService'

export const usePermission = () => {
    const { user, setUser } = useSessionUser()
    const permissions = user?.permissions || {}

    const hasPermission = (module: string, action: string) => {
        if (!user || !user.permissions) return false
        const perms = user.permissions

        // Admin check - full access
        if (user.role === 'ADMIN' || perms.all === true) {
            return true
        }

        // Super Admin backward compatibility
        if (perms.isSuperAdmin || (Array.isArray(perms.all) && perms.all.includes(action))) {
            return true
        }

        // Handle nested module format like "others.calendar", "others.ai", etc.
        if (module.includes('.')) {
            const [parentKey, childKey] = module.split('.');
            const parentPerms = perms[parentKey];
            
            if (!parentPerms || typeof parentPerms !== 'object') {
                return false;
            }
            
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

        // Handle Array format (backward compatibility): ['view', 'add', 'create']
        if (Array.isArray(modulePermissions)) {
            const lowerActions = modulePermissions.map((a: string) => a.toLowerCase())
            const actionLower = action.toLowerCase()
            
            // Direct match
            if (lowerActions.includes(actionLower)) {
                return true
            }
            
            // Action equivalence mapping for array format
            // 'add' and 'create' are equivalent
            // 'view' and 'read' are equivalent
            // 'edit' and 'update' and 'write' are equivalent
            const equivalentActions: Record<string, string[]> = {
                'add': ['create', 'add'],
                'create': ['add', 'create'],
                'view': ['read', 'view'],
                'read': ['view', 'read'],
                'edit': ['update', 'write', 'edit'],
                'update': ['edit', 'write', 'update'],
                'write': ['edit', 'update', 'write'],
                'delete': ['remove', 'delete'],
                'remove': ['delete', 'remove'],
            }
            
            const equivalents = equivalentActions[actionLower] || []
            return equivalents.some(eq => lowerActions.includes(eq))
        }

        // Handle new Object format: { read: true, write: false, delete: true }
        if (typeof modulePermissions === 'object') {
            // Map common action names to standardized permissions
            const actionMap: Record<string, string> = {
                'view': 'read',
                'read': 'read',
                'add': 'write',
                'create': 'write',
                'edit': 'write',
                'update': 'write',
                'write': 'write',
                'delete': 'delete',
                'remove': 'delete',
            }

            // Get standardized action
            const standardAction = actionMap[action.toLowerCase()] || action.toLowerCase()

            // Check for direct permission
            if (modulePermissions[standardAction] === true) {
                return true
            }

            // Backward compatibility: check original action name
            const actionKey = Object.keys(modulePermissions).find(k => k.toLowerCase() === action.toLowerCase());
            if (actionKey) {
                return modulePermissions[actionKey] === true || modulePermissions[actionKey] === 'true';
            }
        }

        // Boolean true means full access to module
        if (modulePermissions === true) {
            return true
        }

        return false
    }

    const hasModuleAccess = (module: string) => {
        if (!user || !user.permissions) return false
        
        // Admin has access to everything
        if (user.role === 'ADMIN' || user.permissions.all === true) return true
        
        const modulePermissions = user.permissions[module];
        if (!modulePermissions) {
            // Case-insensitive lookup
            const key = Object.keys(user.permissions).find(k => k.toLowerCase() === module.toLowerCase());
            if (!key) return false
            const perms = user.permissions[key];
            
            if (typeof perms === 'object' && perms !== null && !Array.isArray(perms)) {
                return !!(perms.read || perms.write || perms.delete);
            }
            return !!perms;
        }
        
        // If it's an object, check if any permission exists
        if (typeof modulePermissions === 'object' && modulePermissions !== null && !Array.isArray(modulePermissions)) {
            return !!(modulePermissions.read || modulePermissions.write || modulePermissions.delete);
        }
        
        // If it's array or boolean, check if truthy
        return !!modulePermissions && (Array.isArray(modulePermissions) ? modulePermissions.length > 0 : true);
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

    return { 
        hasPermission, 
        hasModuleAccess,
        checkWithToast, 
        permissions, 
        refreshPermissions 
    }
}
