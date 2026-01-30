import useAuthority from '@/utils/hooks/useAuthority'
import { useSessionUser } from '@/store/authStore'
import type { CommonProps } from '@/@types/common'

interface AppCheckProps extends CommonProps {
    userAuthority: string[]
    authority?: string[]
    module?: string
}

const AppCheck = (props: AppCheckProps) => {
    const { userAuthority = [], authority = [], module, children } = props
    const user = useSessionUser((state) => state.user)
    const permissions = user?.permissions || {}

    // 1. Role Check
    const roleMatched = authority.length > 0 ? useAuthority(userAuthority, authority) : true

    if (!roleMatched) return null

    // 2. Module Permission Check (Dynamic RBAC)
    if (module) {
        // Super Admin bypass
        if (permissions.isSuperAdmin) {
            return <>{children}</>
        }

        // If 'all' permission exists for any action, grant access
        // (This might be overkill, usually we check specific module)

        const modulePermissions = permissions[module] || []

        // If the module exists in permissions and has at least one action allowed
        if (modulePermissions.length === 0) {
            return null
        }
    }

    return <>{children}</>
}

export default AppCheck
