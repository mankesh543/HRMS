import classNames from '@/utils/classNames'
import Badge from '@/components/ui/Badge'
import { PiBellDuotone } from 'react-icons/pi'

const NotificationToggle = ({
    className,
    dot,
    unreadCount = 0,
}: {
    className?: string
    dot: boolean
    unreadCount?: number
}) => {
    const hasUnread = unreadCount > 0

    return (
        <div className={classNames('text-2xl pt-1.5', className)}>
            {dot || hasUnread ? (
                <Badge
                    badgeStyle={{ top: '2px', right: '2px' }}
                    innerClass="absolute bg-primary shadow-sm"
                    className="flex p-0"
                    content={undefined}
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
