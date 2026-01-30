import { PropsWithChildren } from 'react'
import { Navigate } from 'react-router'
import useAuthority from '@/utils/hooks/useAuthority'
import { useSessionUser } from '@/store/authStore'

type AuthorityGuardProps = PropsWithChildren<{
    userAuthority?: string[]
    authority?: string[]
    module?: string
}>

const AuthorityGuard = (props: AuthorityGuardProps) => {
    const { userAuthority = [], authority = [], module, children } = props
    const user = useSessionUser((state) => state.user)
    const permissions = user?.permissions || {}

    // Role check
    const roleMatched = useAuthority(userAuthority, authority)

    if (!roleMatched) {
        return <Navigate to="/access-denied" />
    }

    // Module permission check
    if (module) {
        // Super Admin bypass
        if (permissions.isSuperAdmin) {
            return <>{children}</>
        }

        const modulePermissions = permissions[module] || []
        if (modulePermissions.length === 0) {
            return <Navigate to="/access-denied" />
        }
    }

    return <>{children}</>
}

export default AuthorityGuard
