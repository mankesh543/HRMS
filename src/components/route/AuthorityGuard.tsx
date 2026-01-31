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
            return <>{children}</>
        }

        const modulePermissions = permissions[module] || []

        // If user has any permission for this module, allow entry
        if (modulePermissions.length > 0) {
            return <>{children}</>
        }

        // Access denied if module is set but no permissions found
        return <Navigate to="/access-denied" />
    }

    // 3. Role-based fallback check (usually for system-level pages)
    const roleMatched = useAuthority(userAuthority, authority)

    if (!roleMatched) {
        return <Navigate to="/access-denied" />
    }

    return <>{children}</>
}

export default AuthorityGuard
