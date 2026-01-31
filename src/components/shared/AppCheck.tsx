import useAuthority from '@/utils/hooks/useAuthority'
import { useSessionUser } from '@/store/authStore'
import type { CommonProps } from '@/@types/common'
import { ADMIN } from '@/constants/roles.constant'

interface AppCheckProps extends CommonProps {
    userAuthority: string[]
    authority?: string[]
    module?: string
}

const AppCheck = (props: AppCheckProps) => {
    const { userAuthority = [], authority = [], module, children } = props
    const user = useSessionUser((state) => state.user)
    const permissions = user?.permissions || {}

    // 1. ADMIN Bypass - Agar user Admin hai, toh sab allow hai
    if (userAuthority.includes(ADMIN)) {
        return <>{children}</>
    }

    // 2. Dynamic Module Permission Check
    if (module) {
        const perms = permissions || {};
        // Case-insensitive module lookup (handles 'task' vs 'Task')
        const moduleKey = Object.keys(perms).find(k => k.toLowerCase() === module.toLowerCase());
        const modulePermissions = moduleKey ? perms[moduleKey] : null;

        // Super Admin bypass
        if (perms.isSuperAdmin) {
            return <>{children}</>
        }

        if (!modulePermissions) {
            return null;
        }

        // Access Granted if:
        // 1. It's an array and has items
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
    const roleMatched = authority.length > 0 ? useAuthority(userAuthority, authority) : true

    if (!roleMatched) {
        return null
    }

    return <>{children}</>
}

export default AppCheck
