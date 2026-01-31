import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import appConfig from '@/configs/app.config'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { getAuthToken } from '@/store/authStore'
import { registerPushNotification } from '@/services/PushNotificationService'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationSoundService } from '@/services/NotificationSoundService'
import { apiGetNotificationCount } from '@/services/CommonService'
import { showBrowserNotification } from '@/utils/pwa-utils'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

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
        console.log('🔑 Token check:', { authToken: authToken ? 'EXISTS' : 'NULL', length: authToken?.length })
        setToken(authToken)
    }, [authenticated])

    console.log('🎯 useRealTimeNotifications RENDER:', { authenticated, hasToken: !!token, tokenLength: token?.length, unreadCount })

    // Unlock audio on mount
    useEffect(() => {
        NotificationSoundService.unlock()
    }, [])

    const handleNotificationEvent = useCallback(async (event: NotificationEvent | any) => {
        console.log('🎬🎬🎬 handleNotificationEvent CALLED 🎬🎬🎬')
        console.log('🎬 Event received:', event)
        console.log('🎬 Event type:', event.type)

        // Handle nested data structure
        let actualEvent = event
        if (event.data && typeof event.data === 'string') {
            try {
                actualEvent = JSON.parse(event.data)
                console.log('🎬 Parsed nested data:', actualEvent)
            } catch (e) {
                console.error('Failed to parse event.data:', e)
            }
        } else if (event.data && typeof event.data === 'object') {
            actualEvent = event.data
            console.log('🎬 Using nested object data:', actualEvent)
        }

        console.log('🎬 Actual event after parsing:', actualEvent)
        console.log('🎬 Actual event type:', actualEvent.type)

        switch (actualEvent.type) {
            case 'unread-count':
                console.log('📊📊📊 SSE: unread-count event:', actualEvent.count)
                const countToSet = actualEvent.count || 0
                console.log('📊 SSE: Calling setUnreadCount with:', countToSet)
                setUnreadCount(countToSet)
                console.log('📊 SSE: setUnreadCount called, checking store...')
                setTimeout(() => {
                    const currentCount = useNotificationStore.getState().unreadCount
                    console.log('📊 SSE: Store verification after 100ms:', currentCount)
                }, 100)
                break

            case 'new-notification':
                console.log('🚨🚨🚨 NEW NOTIFICATION EVENT HANDLER TRIGGERED 🚨🚨🚨')
                if (actualEvent.notification) {
                    console.log('🚨 NEW NOTIFICATION EVENT:', actualEvent.notification.title)

                    // OPTIMISTIC UPDATE: Increment count immediately for instant badge update
                    console.log('⚡ INSTANT UPDATE: Incrementing count immediately')
                    incrementUnreadCount()

                    // Sync with server in background to ensure accuracy
                    setTimeout(async () => {
                        try {
                            console.log('🔄 Background sync: Fetching actual count from server')
                            const resp: any = await apiGetNotificationCount()
                            const actualCount = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                            console.log('🔄 Background sync: Got actual count:', actualCount)
                            setUnreadCount(actualCount)
                        } catch (error) {
                            console.error('❌ Background sync failed:', error)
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

                    // Show toast notification
                    toast.push(
                        <Notification
                            title={actualEvent.notification.title}
                            type="success"
                            duration={4000}
                        >
                            {actualEvent.notification.description}
                        </Notification>,
                        { placement: 'top-center' }
                    )

                    // TRIGGER GLOBAL REFRESH for all ReusableTables
                    console.log('🔄 SSE: Triggering global table refresh due to new notification')
                    useReusableTableStore.getState().triggerRefresh()
                } else {
                    console.error('🚨 NEW NOTIFICATION EVENT BUT NO NOTIFICATION DATA!')
                }
                break

            case 'heartbeat':
                // Just acknowledge
                console.log('💓 Heartbeat received')
                break

            default:
                console.warn('⚠️ Unknown event type:', actualEvent.type)
        }
    }, [setUnreadCount, incrementUnreadCount])

    // Initial unread count load to paint the bell badge immediately
    useEffect(() => {
        const bootstrapUnreadCount = async () => {
            console.log('🚀 BOOTSTRAP: Fetching initial unread count...')
            try {
                const resp: any = await apiGetNotificationCount()
                console.log('🚀 BOOTSTRAP: ===== RAW API RESPONSE =====')
                console.log('🚀 BOOTSTRAP: Full response:', resp)
                console.log('🚀 BOOTSTRAP: resp.data:', resp.data)
                console.log('🚀 BOOTSTRAP: resp.data?.count:', resp.data?.count)
                console.log('🚀 BOOTSTRAP: resp.count:', resp.count)
                console.log('🚀 BOOTSTRAP: ===========================')

                const count = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                console.log('🚀 BOOTSTRAP: Extracted count:', count, 'Type:', typeof count)

                if (count === 0) {
                    console.warn('⚠️⚠️⚠️ BOOTSTRAP: COUNT IS ZERO! Check if notifications are marked as read or API is wrong!')
                }

                setUnreadCount(count)
                console.log('🚀 BOOTSTRAP: Called setUnreadCount with:', count)

                // Verify store update
                setTimeout(() => {
                    const storeCount = useNotificationStore.getState().unreadCount
                    console.log('🚀 BOOTSTRAP: Store verification:', storeCount)
                    if (storeCount !== count) {
                        console.error('❌ BOOTSTRAP: STORE MISMATCH! Expected:', count, 'Got:', storeCount)
                    } else {
                        console.log('✅ BOOTSTRAP: Store updated successfully!')
                    }
                }, 200)
            } catch (error) {
                console.error('❌ BOOTSTRAP: Failed to fetch initial unread count:', error)
            }
        }

        // If authenticated, just fetch - API interceptors handle token
        if (authenticated) {
            console.log('🚀 BOOTSTRAP: Starting... (authenticated:', authenticated, ')')
            bootstrapUnreadCount()
        } else {
            console.log('⚠️ BOOTSTRAP: Skipped - not authenticated')
        }
    }, [authenticated, setUnreadCount])

    useEffect(() => {
        console.log('🔄 SSE EFFECT: Running... authenticated:', authenticated)

        if (!authenticated) {
            console.log('❌ SSE EFFECT: Not authenticated, disconnecting')
            notificationSSE.disconnect()
            return
        }

        // Get fresh token
        const authToken = getAuthToken()
        console.log('🌊🌊🌊 SSE: STARTING CONNECTION with token presence:', !!authToken)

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

                // If granted (or already granted), register for background push
                if (window.Notification.permission === 'granted') {
                    registerPushNotification()
                }
            }
        }

        requestNotificationPermission()

        // Connect to SSE
        console.log('🚀 SSE: Calling notificationSSE.connect()...')
        notificationSSE.connect(authToken || '')
        console.log('🚀 SSE: connect() called, now subscribing...')

        // Subscribe to events
        const unsubscribe = notificationSSE.subscribe(handleNotificationEvent)
        console.log('🚀 SSE: Subscribed to events')

        // Verify connection after short delay
        setTimeout(() => {
            const connected = notificationSSE.isConnected()
            console.log('🔍 SSE: Connection status after 1s:', connected ? 'CONNECTED ✅' : 'DISCONNECTED ❌')
        }, 1000)

        // Handle visibility change - reconnect when tab becomes visible
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                console.log('👁️ Tab visible, checking SSE connection...')
                if (!notificationSSE.isConnected()) {
                    console.log('🔄 Reconnecting SSE...')
                    notificationSSE.forceReconnect()
                }
            }
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)

        // EMERGENCY FALLBACK: Aggressive polling if SSE fails
        const pollingInterval = setInterval(async () => {
            if (!notificationSSE.isConnected()) {
                console.log('⚠️ SSE not connected, using polling fallback')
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

                    if (count !== unreadCount) {
                        console.log('📊 Polling detected change:', count)
                        setUnreadCount(count)

                        // Play sound if count increased
                        if (count > unreadCount) {
                            NotificationSoundService.play()
                        }
                    }
                } catch (err) {
                    console.error('Polling failed:', err)
                }
            }
        }, 3000) // Poll every 3 seconds

        // Cleanup on unmount
        return () => {
            unsubscribe()
            document.removeEventListener('visibilitychange', handleVisibilityChange)
            clearInterval(pollingInterval)
        }
    }, [authenticated, handleNotificationEvent])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [setUnreadCount])

    return {
        unreadCount,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
