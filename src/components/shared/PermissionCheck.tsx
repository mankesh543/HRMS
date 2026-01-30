import { ReactElement, cloneElement } from 'react'
import Tooltip from '@/components/ui/Tooltip'
import { usePermission } from '@/utils/hooks/usePermission'

interface PermissionCheckProps {
    module: string
    action: string
    children: ReactElement
    hideIfNoPermission?: boolean
}

const PermissionCheck = ({
    module,
    action,
    children,
    hideIfNoPermission = false,
}: PermissionCheckProps) => {
    const { hasPermission } = usePermission()
    const allowed = hasPermission(module, action)

    if (allowed) {
        return children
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
