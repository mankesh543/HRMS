import { PropsWithChildren } from 'react'
import { Navigate } from 'react-router'
import useAuthority from '@/utils/hooks/useAuthority'
import { useSessionUser } from '@/store/authStore'
import { ADMIN } from '@/constants/roles.constant'

type AuthorityGuardProps = PropsWithChildren<{
    userAuthority?: string[]
    authority?: string[]
    module?: string
}>

const AuthorityGuard = (props: AuthorityGuardProps) => {
    const { userAuthority = [], authority = [], module, children } = props
    const user = useSessionUser((state) => state.user)
    const permissions = user?.permissions || {}

    // 1. ADMIN Bypass - Professional check for top-level access
    if (userAuthority.includes(ADMIN)) {
        return <>{children}</>
    }

    // 2. Dynamic Module Permission Check
    if (module) {
        if (permissions.isSuperAdmin) {
            return <>{children} </>
        }

        const perms = permissions || {};

        // Handle nested module format like "others.calendar", "others.ai", etc.
        if (module.includes('.')) {
            const [parentKey, childKey] = module.split('.');
            const parentPerms = perms[parentKey];
            
            if (!parentPerms || typeof parentPerms !== 'object') {
                return <Navigate to="/access-denied" />
            }
            
            // Check if child module has 'view' permission
            // Expected structure: others: { calendar: ["view"], ai: ["view"], ... }
            const childPerms = (parentPerms as Record<string, any>)[childKey];
            if (Array.isArray(childPerms) && childPerms.includes('view')) {
                return <>{children}</>
            }
            
            return <Navigate to="/access-denied" />
        }

        const moduleKey = Object.keys(perms).find(k => k.toLowerCase() === module.toLowerCase());
        const modulePermissions = moduleKey ? perms[moduleKey] : null;

        if (!modulePermissions) {
            return <Navigate to="/access-denied" />
        }

        // Access Granted if:
        // 1. It's an array and has items
        // 2. It's an object and has truthy values
        const hasPermission = Array.isArray(modulePermissions)
            ? modulePermissions.length > 0
            : (modulePermissions && typeof modulePermissions === 'object' && Object.values(modulePermissions).some(val => val === true || val === 'true'));

        if (hasPermission) {
            return <>{children} </>
        }

        // Access denied if module is set but no permissions found
        return <Navigate to="/access-denied" />
    }

    // 3. Role-based fallback check (usually for system-level pages)
    // If authority is empty and no module is defined, allow access (public/general routes)
    if (authority.length === 0 && !module) {
        return <>{children}</>
    }

    const roleMatched = useAuthority(userAuthority, authority)

    if (!roleMatched) {
        return <Navigate to="/access-denied" />
    }

    return <>{children}</>
}

export default AuthorityGuard
