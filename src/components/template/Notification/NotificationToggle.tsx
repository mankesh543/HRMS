import classNames from '@/utils/classNames'
import Badge from '@/components/ui/Badge'
import { PiBellDuotone } from 'react-icons/pi'
import { useNotificationStore } from '@/store/notificationStore'

export type NotificationToggleProps = {
    dot?: boolean
    className?: string
    unreadCount?: number
}

const NotificationToggle = ({ className }: NotificationToggleProps) => {
    const unreadCount = useNotificationStore((state) => state.unreadCount)
    const hasUnread = unreadCount > 0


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
