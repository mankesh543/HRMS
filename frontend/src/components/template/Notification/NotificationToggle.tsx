import classNames from '@/utils/classNames'
import Badge from '@/components/ui/Badge'
import { PiBellDuotone } from 'react-icons/pi'
import { useNotificationStore } from '@/store/notificationStore'
import { useEffect } from 'react'

export type NotificationToggleProps = {
    dot?: boolean
    className?: string
    unreadCount?: number
}

const NotificationToggle = ({ className }: NotificationToggleProps) => {
    const unreadCount = useNotificationStore((state) => {
        console.log('🎯 NotificationToggle: Zustand selector FIRED, count:', state.unreadCount)
        return state.unreadCount
    })
    const hasUnread = unreadCount > 0

    // Debug: Log every time count changes
    useEffect(() => {
        console.log('🔔🔔🔔 NotificationToggle: COUNT CHANGED TO:', unreadCount)
    }, [unreadCount])

    console.log('🔔 NotificationToggle RENDER - count:', unreadCount, 'hasUnread:', hasUnread, 'WILL SHOW BADGE:', hasUnread ? 'YES ✅' : 'NO ❌')

    return (
        <div className={classNames('text-2xl pt-1.5', className)}>
            {hasUnread ? (
                <Badge
                    key={`badge-${unreadCount}`}
                    badgeStyle={{
                        top: '-2px',
                        right: '-2px',
                        minWidth: '18px',
                        height: '18px',
                        fontSize: '11px',
                        fontWeight: 'bold'
                    }}
                    innerClass="absolute bg-red-500 text-white"
                    className="flex p-0"
                    content={unreadCount}
                >
                    <PiBellDuotone />
                </Badge>
            ) : (
                <PiBellDuotone />
            )}
        </div>
    )
}

export default NotificationToggle
