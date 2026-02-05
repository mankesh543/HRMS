import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import appConfig from '@/configs/app.config'
import endpointConfig from '@/configs/endpoint.config'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { getAuthToken } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationSoundService } from '@/services/NotificationSoundService'
import { apiGetNotificationCount, apiGetNotificationList, apiMarkNotificationAsRead } from '@/services/CommonService'
import { showBrowserNotification } from '@/utils/pwa-utils'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'

export const useRealTimeNotifications = () => {
    const setUnreadCount = useNotificationStore((state) => state.setUnreadCount)
    const incrementUnreadCount = useNotificationStore((state) => state.incrementUnreadCount)
    const unreadCount = useNotificationStore((state) => state.unreadCount)
    const setLatestNotification = useNotificationStore((state) => state.setLatestNotification)
    const { authenticated } = useAuth()

    const processedIds = useRef<Set<string>>(new Set())

    const showNotificationPopup = useCallback((notif: any) => {
        if (!notif || !notif.id || processedIds.current.has(notif.id)) return

        processedIds.current.add(notif.id)

        const lowerType = (notif?.type || '').toLowerCase()
        const lowerTitle = (notif?.title || '').toLowerCase()
        const lowerDesc = (notif?.description || '').toLowerCase()
        const isTaskNotification =
            lowerType.includes('task') ||
            lowerTitle.includes('task') ||
            lowerDesc.includes('task')

        // Play sound
        NotificationSoundService.play()

        // Show browser notification
        showBrowserNotification(notif.title, {
            body: notif.description,
            tag: notif.id,
        })

        // Show toast notification
        toast.push(
            <Notification
                title={notif.title}
                type="success"
                duration={0}
                variant="centered"
                closable={true}
                onClose={async () => {
                    try {
                        await apiMarkNotificationAsRead(notif.id)
                        const refreshResp: any = await apiGetNotificationCount()
                        const actualCount = (typeof refreshResp.data?.count === 'number') ? refreshResp.data.count : (refreshResp.count || 0)
                        setUnreadCount(actualCount)
                    } catch (err) { }
                }}
            >
                {notif.description}
            </Notification>,
            { placement: 'middle-center' }
        )

        // TRIGGER GLOBAL REFRESH for task views
        if (isTaskNotification) {
            revalidateTable(endpointConfig.tasks)
            revalidateTable(endpointConfig.projectsTasks)
        }
        useReusableTableStore.getState().triggerRefresh()
    }, [setUnreadCount])

    const handleNotificationEvent = useCallback(async (event: NotificationEvent | any) => {
        let actualEvent = event
        if (event.data && typeof event.data === 'string') {
            try {
                actualEvent = JSON.parse(event.data)
            } catch (e) { }
        } else if (event.data && typeof event.data === 'object') {
            actualEvent = event.data
        }

        switch (actualEvent.type) {
            case 'unread-count':
                setUnreadCount(actualEvent.count || 0)
                break

            case 'new-notification':
                if (actualEvent.notification) {
                    incrementUnreadCount()
                    setLatestNotification(actualEvent.notification)
                    showNotificationPopup(actualEvent.notification)

                    // Background sync unread count to be safe
                    setTimeout(async () => {
                        try {
                            const resp: any = await apiGetNotificationCount()
                            const actualCount = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                            setUnreadCount(actualCount)
                        } catch (e) { }
                    }, 1000)
                }
                break

            case 'heartbeat':
                break

            default:
                break
        }
    }, [setUnreadCount, incrementUnreadCount, setLatestNotification, showNotificationPopup])

    // Initial unread count and popups on load
    useEffect(() => {
        const bootstrapNotifications = async () => {
            try {
                const countResp: any = await apiGetNotificationCount()
                const count = (typeof countResp.data?.count === 'number') ? countResp.data.count : (countResp.count || 0)
                setUnreadCount(count)

                if (count > 0) {
                    const listResp: any = await apiGetNotificationList()
                    const list = Array.isArray(listResp.data) ? listResp.data : (Array.isArray(listResp) ? listResp : [])

                    // Show latest 5 unread on refresh
                    const unreadItems = list.filter((n: any) => !n.isRead).slice(0, 5)
                    unreadItems.reverse().forEach((notif: any) => {
                        showNotificationPopup(notif)
                    })
                }
            } catch (error) { }
        }

        if (authenticated) {
            bootstrapNotifications()
        }
    }, [authenticated, setUnreadCount, showNotificationPopup])

    useEffect(() => {
        if (!authenticated) {
            if (notificationSSE.isConnected()) notificationSSE.disconnect()
            return
        }

        const authToken = getAuthToken()
        notificationSSE.connect(authToken || '')
        const unsubscribe = notificationSSE.subscribe(handleNotificationEvent)

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible' && !notificationSSE.isConnected()) {
                notificationSSE.forceReconnect()
                // Also trigger a manual check
                apiGetNotificationCount().then(c => {
                    const count = (typeof c.data?.count === 'number') ? c.data.count : (c.count || 0)
                    if (count > useNotificationStore.getState().unreadCount) {
                        apiGetNotificationList().then(l => {
                            const list = Array.isArray(l.data) ? l.data : (Array.isArray(l) ? l : [])
                            list.filter((n: any) => !n.isRead).forEach((n: any) => showNotificationPopup(n))
                            setUnreadCount(count)
                        })
                    }
                }).catch(() => { })
            }
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)

        return () => {
            unsubscribe()
            document.removeEventListener('visibilitychange', handleVisibilityChange)
        }
    }, [authenticated, handleNotificationEvent, setUnreadCount, showNotificationPopup])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [setUnreadCount])

    return {
        unreadCount,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
