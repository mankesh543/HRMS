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
        // Super Admin bypass (agar backend field bhej raha hai)
        if (permissions.isSuperAdmin) {
            return <>{children}</>
        }

        const modulePermissions = permissions[module] || []

        // Agar us module mein koi bhi permission (read/write) hai, toh access granted
        if (modulePermissions.length > 0) {
            return <>{children}</>
        }

        // Agar module defined hai par permission nahi mil rahi, toh hide it
        return null
    }

    // 3. Fallback to Role Check (for non-module specific items)
    const roleMatched = authority.length > 0 ? useAuthority(userAuthority, authority) : true

    if (!roleMatched) return null

    return <>{children}</>
}

export default AppCheck
