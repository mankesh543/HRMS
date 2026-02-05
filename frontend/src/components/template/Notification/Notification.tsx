import { useEffect, useState, useRef } from 'react'
import classNames from 'classnames'
import withHeaderItem from '@/utils/hoc/withHeaderItem'
import Dropdown from '@/components/ui/Dropdown'
import ScrollBar from '@/components/ui/ScrollBar'
import Spinner from '@/components/ui/Spinner'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import NotificationAvatar from './NotificationAvatar'
import NotificationToggle from './NotificationToggle'
import { HiOutlineMailOpen } from 'react-icons/hi'
import {
    apiGetNotificationList,
    apiGetNotificationCount,
    apiMarkAllNotificationsAsRead,
    apiMarkNotificationAsRead,
} from '@/services/CommonService'
import isLastChild from '@/utils/isLastChild'
import useResponsive from '@/utils/hooks/useResponsive'
import { useNavigate } from 'react-router'
import { useNotificationStore } from '@/store/notificationStore'

import type { DropdownRef } from '@/components/ui/Dropdown'

type NotificationList = {
    id: string
    target: string
    description: string
    date: string
    image: string
    type: number
    location: string
    locationLabel: string
    status: string
    readed: boolean
    metadata?: { taskId?: string } // Added metadata to type
}

const notificationHeight = 'h-[280px]'

const _Notification = ({ className }: { className?: string }) => {
    const [notificationList, setNotificationList] = useState<
        NotificationList[]
    >([])
    const { setUnreadCount, decrementUnreadCount, latestNotification } = useNotificationStore()
    const [noResult, setNoResult] = useState(false)
    const [loading, setLoading] = useState(false)
    const { larger } = useResponsive()
    const navigate = useNavigate()

    // Listen to latest notification from store and update list
    useEffect(() => {
        if (latestNotification) {
            console.log('🆕 Notification.tsx: Adding new notification to list:', latestNotification.title)
            const mappedItem: NotificationList = {
                id: latestNotification.id,
                target: latestNotification.title,
                description: latestNotification.description,
                date: new Date(latestNotification.createdAt).toLocaleString(),
                readed: false,
                type: 0,
                image: '',
                location: '',
                locationLabel: '',
                status: '',
                metadata: latestNotification.metadata
            }
            setNotificationList(prev => [mappedItem, ...prev])
            setNoResult(false)
        }
    }, [latestNotification])

    const onNotificationClick = async (notification: NotificationList) => {
        if (!notification.readed) {
            try {
                // Mark as read and decrease count
                await apiMarkNotificationAsRead(notification.id)
                setNotificationList(prev =>
                    prev.filter(item => item.id !== notification.id)
                )
                decrementUnreadCount()
                if (notificationList.length === 1) {
                    setNoResult(true)
                }
            } catch (err) {
                console.error('Failed to mark notification as read', err)
            }
        }

        // Navigate if needed
        if (notification.metadata?.taskId) {
            navigate(`/workspace/tasks`)
        }
    }

    const onNotificationOpen = async () => {
        if (notificationList.length === 0) {
            setLoading(true)
            try {
                const resp: any = await apiGetNotificationList({ isRead: false })
                setLoading(false)
                const data = Array.isArray(resp.data) ? resp.data : (Array.isArray(resp) ? resp : [])

                const mappedList = data
                    .filter((item: any) => !item.isRead)
                    .map((item: any) => ({
                        id: item.id,
                        target: item.title,
                        description: item.description,
                        date: new Date(item.createdAt).toLocaleString(),
                        readed: item.isRead,
                        type: item.type === 'SUCCESS' ? 1 : 0, // Simplified type mapping
                    }))

                setNotificationList(mappedList)
                if (mappedList.length === 0) {
                    setNoResult(true)
                } else {
                    setNoResult(false)
                }
            } catch (e) {
                setLoading(false)
                console.error('Failed to get notification list', e)
            }
        }
    }

    const onMarkAllAsRead = async () => {
        try {
            await apiMarkAllNotificationsAsRead()
            setNotificationList([])
            setUnreadCount(0)
            setNoResult(true)
        } catch (e) {
            console.error('Failed to mark all as read', e)
        }
    }


    const notificationDropdownRef = useRef<DropdownRef>(null)

    const handleViewAllActivity = () => {
        navigate('/workspace/account/activity-log')
        if (notificationDropdownRef.current) {
            notificationDropdownRef.current.handleDropdownClose()
        }
    }

    return (
        <Dropdown
            ref={notificationDropdownRef}
            renderTitle={
                <NotificationToggle
                    dot={false}
                    className={className}
                />
            }
            menuClass="min-w-[280px] md:min-w-[340px]"
            placement={larger.md ? 'bottom-end' : 'bottom'}
            onOpen={onNotificationOpen}
        >
            <Dropdown.Item variant="header">
                <div className="dark:border-gray-700 px-2 flex items-center justify-between mb-1">
                    <h6>Notifications</h6>
                    <Button
                        variant="plain"
                        shape="circle"
                        size="sm"
                        icon={<HiOutlineMailOpen className="text-xl" />}
                        title="Mark all as read"
                        onClick={onMarkAllAsRead}
                    />
                </div>
            </Dropdown.Item>
            <ScrollBar
                className={classNames('overflow-y-auto', notificationHeight)}
            >
                {notificationList.length > 0 &&
                    notificationList.map((item, index) => (
                        <div key={item.id}>
                            <div
                                className={`relative rounded-xl flex px-4 py-3 cursor-pointer hover:bg-gray-100 active:bg-gray-100 dark:hover:bg-gray-700`}
                                onClick={() => onNotificationClick(item)}
                            >
                                <div>
                                    <NotificationAvatar {...item} />
                                </div>
                                <div className="mx-3">
                                    <div>
                                        {item.target && (
                                            <span className="font-semibold heading-text">
                                                {item.target}{' '}
                                            </span>
                                        )}
                                        <span>{item.description}</span>
                                    </div>
                                    <span className="text-xs">{item.date}</span>
                                </div>
                                <Badge
                                    className="absolute top-4 ltr:right-4 rtl:left-4 mt-1.5"
                                    innerClass={`${item.readed
                                        ? 'bg-gray-300 dark:bg-gray-600'
                                        : 'bg-primary'
                                        } `}
                                />
                            </div>
                            {!isLastChild(notificationList, index) ? (
                                <div className="border-b border-gray-200 dark:border-gray-700 my-2" />
                            ) : (
                                ''
                            )}
                        </div>
                    ))}
                {loading && (
                    <div
                        className={classNames(
                            'flex items-center justify-center',
                            notificationHeight,
                        )}
                    >
                        <Spinner size={40} />
                    </div>
                )}
                {noResult && notificationList.length === 0 && (
                    <div
                        className={classNames(
                            'flex items-center justify-center',
                            notificationHeight,
                        )}
                    >
                        <div className="text-center">
                            <img
                                className="mx-auto mb-2 max-w-[150px]"
                                src="/img/others/no-notification.png"
                                alt="no-notification"
                            />
                            <h6 className="font-semibold">No notifications!</h6>
                            <p className="mt-1">Please Try again later</p>
                        </div>
                    </div>
                )}
            </ScrollBar>
            <Dropdown.Item variant="header">
                <div className="pt-4">
                    <Button
                        block
                        variant="solid"
                        onClick={handleViewAllActivity}
                    >
                        View All Activity
                    </Button>
                </div>
            </Dropdown.Item>
        </Dropdown>
    )
}

const Notification = withHeaderItem(_Notification)

export default Notification
