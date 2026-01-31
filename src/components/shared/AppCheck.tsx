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

    console.log(`[AppCheck] Checking access:`, {
        module,
        authority,
        userAuthority,
        userRole: user?.role,
        permissions: permissions
    });

    // 1. ADMIN Bypass - Agar user Admin hai, toh sab allow hai
    if (userAuthority.includes(ADMIN)) {
        console.log(`[AppCheck] ✓ ADMIN bypass - Access granted`);
        return <>{children}</>
    }

    // 2. Dynamic Module Permission Check
    if (module) {
        const perms = permissions || {};
        // Case-insensitive module lookup (handles 'task' vs 'Task')
        const moduleKey = Object.keys(perms).find(k => k.toLowerCase() === module.toLowerCase());
        const modulePermissions = moduleKey ? perms[moduleKey] : null;

        console.log(`[AppCheck] Checking module: ${module} (Matched key: ${moduleKey})`, { modulePermissions })

        // Super Admin bypass
        if (perms.isSuperAdmin) {
            return <>{children}</>
        }

        if (!modulePermissions) {
            console.log(`[AppCheck] ✗ No permissions found for module: ${module}`);
            return null;
        }

        // Access Granted if:
        // 1. It's an array and has items
        // 2. It's an object and has truthy values
        const hasPermission = Array.isArray(modulePermissions)
            ? modulePermissions.length > 0
            : (modulePermissions && typeof modulePermissions === 'object' && Object.values(modulePermissions).some(val => val === true || val === 'true'));

        if (hasPermission) {
            console.log(`[AppCheck] ✓ Success - Access granted for module: ${module}`);
            return <>{children}</>
        }

        console.log(`[AppCheck] ✗ Denied - No truthy permissions for module: ${module}`);
        return null
    }

    // 3. Fallback to Role Check (for non-module specific items)
    const roleMatched = authority.length > 0 ? useAuthority(userAuthority, authority) : true

    if (!roleMatched) {
        console.log(`[AppCheck] ✗ Role check failed - Access denied`);
        return null
    }

    console.log(`[AppCheck] ✓ Role check passed - Access granted`);
    return <>{children}</>
}

export default AppCheck
