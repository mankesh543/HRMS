import useAuthority from '@/utils/hooks/useAuthority'
import { useSessionUser } from '@/store/authStore'
import type { CommonProps } from '@/@types/common'
import { ADMIN } from '@/constants/roles.constant'

interface AppCheckProps extends CommonProps {
    userAuthority: string[]
    authority?: string[]
    module?: string
    moduleAction?: string
}

const AppCheck = (props: AppCheckProps) => {
    const { userAuthority = [], authority = [], module, moduleAction, children } = props
    const user = useSessionUser((state) => state.user)
    const permissions = user?.permissions || {}

    // 0. Hook must be called at top level
    const roleMatched = useAuthority(userAuthority, authority)

    // 1. ADMIN Bypass - Agar user Admin hai, toh sab allow hai
    if (userAuthority.includes(ADMIN)) {
        return <>{children}</>
    }

    // 2. Dynamic Module Permission Check
    if (module) {
        const perms = permissions || {};

        // Super Admin bypass
        if (perms.isSuperAdmin) {
            return <>{children}</>
        }

        // Case-insensitive module lookup (handles 'task' vs 'Task')
        const moduleKey = Object.keys(perms).find(k => k.toLowerCase() === module.toLowerCase());
        const modulePermissions = moduleKey ? perms[moduleKey] : null;

        if (!modulePermissions) {
            return null;
        }

        // If moduleAction is provided, check if that specific action is in the permissions array
        // This handles the "others" module with actions like "calendar", "ai", "mail", etc.
        if (moduleAction && Array.isArray(modulePermissions)) {
            if (modulePermissions.includes(moduleAction)) {
                return <>{children}</>
            }
            return null;
        }

        // Access Granted if:
        // 1. It's an array and has items (standard permissions like ["view", "add", "edit"])
        // 2. It's an object and has truthy values
        const hasPermission = Array.isArray(modulePermissions)
            ? modulePermissions.length > 0
            : (modulePermissions && typeof modulePermissions === 'object' && Object.values(modulePermissions).some(val => val === true || val === 'true'));

        if (hasPermission) {
            return <>{children}</>
        }

        return null
    }

    // 3. Fallback to Role Check (for non-module specific items)
    if (!roleMatched && authority.length > 0) {
        return null
    }

    return <>{children}</>
}

export default AppCheck
