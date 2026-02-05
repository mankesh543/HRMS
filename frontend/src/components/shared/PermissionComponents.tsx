import { useSessionUser } from '@/store/authStore'
import { hasPermission, getPermissionDeniedMessage } from '@/utils/permissionUtils'
import { useState } from 'react'
import { toast, Notification } from '@/components/ui'

interface PermissionGateProps {
    module: string
    action: 'read' | 'write' | 'delete'
    children: React.ReactNode
    fallback?: React.ReactNode
    showDeniedMessage?: boolean
}

/**
 * 🚪 Permission Gate Component
 * Renders children only if user has permission, otherwise shows fallback
 */
export const PermissionGate = ({
    module,
    action,
    children,
    fallback = null,
    showDeniedMessage = false
}: PermissionGateProps) => {
    const { user } = useSessionUser()
    
    const hasAccess = hasPermission(user, module, action)
    
    if (!hasAccess) {
        if (showDeniedMessage) {
            return (
                <div className="text-gray-400 text-sm italic">
                    {getPermissionDeniedMessage(action)}
                </div>
            )
        }
        return <>{fallback}</>
    }
    
    return <>{children}</>
}

interface PermissionButtonProps {
    module: string
    action: 'read' | 'write' | 'delete'
    onClick: () => void
    children: React.ReactNode
    className?: string
    disabled?: boolean
    showToast?: boolean
}

/**
 * 🔘 Permission Button Component  
 * Button that checks permission before executing action
 */
export const PermissionButton = ({
    module,
    action,
    onClick,
    children,
    className = '',
    disabled = false,
    showToast = true
}: PermissionButtonProps) => {
    const { user } = useSessionUser()
    const [loading, setLoading] = useState(false)
    
    const hasAccess = hasPermission(user, module, action)
    
    const handleClick = async () => {
        if (!hasAccess) {
            if (showToast) {
                toast.push(
                    <Notification title="Permission Denied" type="danger">
                        {getPermissionDeniedMessage(action)}
                    </Notification>
                )
            }
            return
        }
        
        setLoading(true)
        try {
            await onClick()
        } finally {
            setLoading(false)
        }
    }
    
    return (
        <button
            onClick={handleClick}
            disabled={disabled || loading}
            className={`${className} ${!hasAccess ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={!hasAccess ? getPermissionDeniedMessage(action) : undefined}
        >
            {children}
        </button>
    )
}

interface ConditionalWrapperProps {
    module: string
    children: React.ReactNode
    fallback?: React.ReactNode
}

/**
 * 🏠 Module Wrapper Component
 * Shows component only if user has ANY permission for the module
 */
export const ModuleWrapper = ({
    module,
    children,
    fallback = null
}: ConditionalWrapperProps) => {
    const { user } = useSessionUser()
    
    if (!user?.permissions?.[module]) {
        return <>{fallback}</>
    }
    
    const modulePerms = user.permissions[module];
    const allPerm = user.permissions.all;
    
    const hasAnyPermission = user.role === 'ADMIN' ||
        allPerm === true ||
        (Array.isArray(allPerm) && allPerm.length > 0) ||
        (typeof modulePerms === 'boolean' && modulePerms) ||
        (Array.isArray(modulePerms) && modulePerms.length > 0) ||
        (typeof modulePerms === 'object' && modulePerms !== null && !Array.isArray(modulePerms) && (
            (modulePerms as any).read ||
            (modulePerms as any).write ||
            (modulePerms as any).delete
        ));
    
    if (!hasAnyPermission) {
        return <>{fallback}</>
    }
    
    return <>{children}</>
}

export default {
    PermissionGate,
    PermissionButton,
    ModuleWrapper
}