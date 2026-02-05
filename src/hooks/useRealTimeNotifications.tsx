import { useEffect, useState, useCallback } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import appConfig from '@/configs/app.config'
import endpointConfig from '@/configs/endpoint.config'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { getAuthToken } from '@/store/authStore'
import { registerPushNotification } from '@/services/PushNotificationService'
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
    const [token, setToken] = useState<string | null>(null)

    // Get token reactively
    useEffect(() => {
        const authToken = getAuthToken()
        setToken(authToken)
    }, [authenticated])

    // Unlock audio on mount
    useEffect(() => {
        NotificationSoundService.unlock()
    }, [])

    const handleNotificationEvent = useCallback(async (event: NotificationEvent | any) => {
        // Handle nested data structure
        let actualEvent = event
        if (event.data && typeof event.data === 'string') {
            try {
                actualEvent = JSON.parse(event.data)
            } catch (e) {
                console.error('Failed to parse event.data:', e)
            }
        } else if (event.data && typeof event.data === 'object') {
            actualEvent = event.data
        }

        switch (actualEvent.type) {
            case 'unread-count':
                const countToSet = actualEvent.count || 0
                setUnreadCount(countToSet)
                break

            case 'new-notification':
                if (actualEvent.notification) {
                    const notif = actualEvent.notification
                    const lowerType = (notif?.type || '').toLowerCase()
                    const lowerTitle = (notif?.title || '').toLowerCase()
                    const lowerDesc = (notif?.description || '').toLowerCase()
                    const isTaskNotification =
                        lowerType.includes('task') ||
                        lowerTitle.includes('task') ||
                        lowerDesc.includes('task')

                    // OPTIMISTIC UPDATE: Increment count immediately for instant badge update
                    incrementUnreadCount()

                    // Sync with server in background to ensure accuracy
                    setTimeout(async () => {
                        try {
                            const resp: any = await apiGetNotificationCount()
                            const actualCount = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                            setUnreadCount(actualCount)
                        } catch (error) {
                            console.error('Background sync failed:', error)
                        }
                    }, 500)

                    // Update notification list
                    setLatestNotification(actualEvent.notification)

                    // Play sound
                    NotificationSoundService.play()

                    // Show browser notification
                    showBrowserNotification(actualEvent.notification.title, {
                        body: actualEvent.notification.description,
                        tag: actualEvent.notification.id,
                    })

                    // Mark this notification as "shown as popup" in localStorage to prevent duplicate on refresh
                    const shownPopupIds: string[] = JSON.parse(localStorage.getItem('shownNotificationPopups') || '[]')
                    if (!shownPopupIds.includes(actualEvent.notification.id)) {
                        shownPopupIds.push(actualEvent.notification.id)
                        localStorage.setItem('shownNotificationPopups', JSON.stringify(shownPopupIds.slice(-50)))
                    }

                    // Show toast notification
                    toast.push(
                        <Notification
                            title={actualEvent.notification.title}
                            type="success"
                            duration={0}
                            variant="centered"
                            closable={true}
                            onClose={async () => {
                                try {
                                    // Mark notification as read via API
                                    await apiMarkNotificationAsRead(actualEvent.notification.id)
                                    console.log('[Notification] Marked as read:', actualEvent.notification.id)
                                    
                                    // Sync unread count from server
                                    const resp: any = await apiGetNotificationCount()
                                    const actualCount = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                                    setUnreadCount(actualCount)
                                } catch (err) {
                                    console.error('Failed to mark read', err)
                                }
                            }}
                        >
                            {actualEvent.notification.description}
                        </Notification>,
                        { placement: 'middle-center' }
                    )

                    // TRIGGER GLOBAL REFRESH for task views
                    if (isTaskNotification) {
                        revalidateTable(endpointConfig.tasks)
                        revalidateTable(endpointConfig.projectsTasks)
                    }

                    // Keep previous behavior: refresh current tables on any new notification
                    useReusableTableStore.getState().triggerRefresh()
                }
                break

            case 'heartbeat':
                // Just acknowledge
                break

            default:
            // ignore
        }
    }, [setUnreadCount, incrementUnreadCount, setLatestNotification])

    // Initial unread count on load - NO POPUPS on page load/refresh
    // Popups should only appear for REAL-TIME new notifications via SSE
    useEffect(() => {
        const bootstrapNotifications = async () => {
            try {
                // 1. Fetch Count - just update the badge
                const resp: any = await apiGetNotificationCount()
                const count = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                setUnreadCount(count)
                
                // NOTE: We intentionally DO NOT show popups on page load/refresh
                // This prevents annoying repeated popups every time user refreshes
                // User can see unread count in bell icon and check notifications in panel
                // Real-time popups will still appear for NEW notifications via SSE
                
            } catch (error) {
                console.error('Failed to bootstrap notifications:', error)
            }
        }

        if (authenticated) {
            bootstrapNotifications()
        }
    }, [authenticated, setUnreadCount])

    useEffect(() => {
        if (!authenticated) {
            notificationSSE.disconnect()
            return
        }

        const authToken = getAuthToken()

        // Request browser notification permission
        const requestNotificationPermission = async () => {
            if (typeof window !== 'undefined' && 'Notification' in window) {
                if (window.Notification.permission === 'default') {
                    try {
                        await window.Notification.requestPermission()
                    } catch (err) {
                        console.error('Failed to request notification permission:', err)
                    }
                }

                if (window.Notification.permission === 'granted') {
                    registerPushNotification()
                }
            }
        }

        requestNotificationPermission()

        // Connect to SSE
        notificationSSE.connect(authToken || '')

        // Subscribe to events
        const unsubscribe = notificationSSE.subscribe(handleNotificationEvent)

        // Handle visibility change - reconnect when tab becomes visible
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                if (!notificationSSE.isConnected()) {
                    notificationSSE.forceReconnect()
                }
            }
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)

        // EMERGENCY FALLBACK: polling if SSE fails
        const pollingInterval = setInterval(async () => {
            if (!notificationSSE.isConnected()) {
                try {
                    const baseUrl = appConfig.apiBaseUrl || window.location.origin
                    const apiUrl = `${baseUrl}${appConfig.apiPrefix}/notifications/unread-count`
                    const response = await fetch(apiUrl, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    })
                    const data = await response.json()
                    const count = (typeof data?.count === 'number') ? data.count : (typeof data === 'number' ? data : 0)

                    if (count !== useNotificationStore.getState().unreadCount) {
                        setUnreadCount(count)

                        if (count > useNotificationStore.getState().unreadCount) {
                            NotificationSoundService.play()
                        }
                    }
                } catch (err) {
                    // silent fail for polling fallback
                }
            }
        }, 10000) // Poll every 10 seconds (reduced frequency from 3s)

        return () => {
            unsubscribe()
            document.removeEventListener('visibilitychange', handleVisibilityChange)
            clearInterval(pollingInterval)
        }
    }, [authenticated, handleNotificationEvent, token])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [setUnreadCount])

    return {
        unreadCount,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
