import classNames from '@/utils/classNames'
import Badge from '@/components/ui/Badge'
import { PiBellDuotone } from 'react-icons/pi'
import { useNotificationStore } from '@/store/notificationStore'

export type NotificationToggleProps = {
    dot?: boolean
    className?: string
    unreadCount?: number
}

const NotificationToggle = ({ className, unreadCount }: NotificationToggleProps) => {
    const { unreadCount: storeUnreadCount } = useNotificationStore()
    const totalUnread = unreadCount || storeUnreadCount
    const hasUnread = totalUnread > 0

    // DEBUG
    console.log('🔔 NotificationToggle render:', {
        propCount: unreadCount,
        storeCount: storeUnreadCount,
        totalUnread,
        hasUnread
    })

    return (
        <div className={classNames('text-2xl pt-1.5', className)}>
            {hasUnread ? (
                <Badge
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
                    content={totalUnread}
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
