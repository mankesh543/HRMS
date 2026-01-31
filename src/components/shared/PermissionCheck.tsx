import { ReactElement, cloneElement, useEffect, useState } from 'react'
import Tooltip from '@/components/ui/Tooltip'
import { usePermission } from '@/utils/hooks/usePermission'

interface PermissionCheckProps {
    module: string
    action: string
    children: ReactElement
    hideIfNoPermission?: boolean
    showNoPermission?: boolean
}

const PermissionCheck = ({
    module,
    action,
    children,
    hideIfNoPermission = false,
    showNoPermission = false,
}: PermissionCheckProps) => {
    const { hasPermission, refreshPermissions, permissions } = usePermission()
    const [isRefreshing, setIsRefreshing] = useState(false)
    
    // Re-calculate allowed whenever permissions change
    const allowed = hasPermission(module, action)

    useEffect(() => {
        // Sync permissions with backend on mount to ensure real-time updates work
        const doRefresh = async () => {
            setIsRefreshing(true)
            await refreshPermissions()
            setIsRefreshing(false)
        }
        doRefresh()
    }, [])
    
    // If still refreshing on first load and no permissions yet, show loading state
    if (isRefreshing && Object.keys(permissions).length === 0) {
        return children // Show children while loading (optimistic)
    }

    if (allowed) {
        return children
    }

    if (showNoPermission) {
        return (
            <div className="h-full flex flex-col items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 rounded-full bg-red-100 text-red-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h3>
                    <p className="text-gray-500 max-w-sm mx-auto">
                        You do not have the required permissions to view this section.
                        Please contact your administrator if you think this is a mistake.
                    </p>
                    <div className="mt-2 text-sm text-gray-400 font-mono">
                        Module: {module} | Action: {action}
                    </div>
                </div>
            </div>
        )
    }

    if (hideIfNoPermission) {
        return null
    }

    // If not allowed, we return the children but in a disabled state with a tooltip
    return (
        <Tooltip title="Permission Denied">
            <span className="cursor-not-allowed inline-block">
                {cloneElement(children as ReactElement<any>, {
                    disabled: true,
                    style: {
                        pointerEvents: 'none',
                        opacity: 0.6,
                        ...((children.props as any)?.style || {})
                    },
                    onClick: (e: any) => {
                        e.preventDefault()
                        e.stopPropagation()
                    }
                })}
            </span>
        </Tooltip>
    )
}

export default PermissionCheck
