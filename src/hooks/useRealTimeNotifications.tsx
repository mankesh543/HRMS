import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { getAuthToken } from '@/store/authStore'
import { registerPushNotification } from '@/services/PushNotificationService'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationSoundService } from '@/services/NotificationSoundService'
import { apiGetNotificationCount } from '@/services/CommonService'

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
        console.log('Notification event received:', event)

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

        console.log('Actual event after parsing:', actualEvent)

        switch (actualEvent.type) {
            case 'unread-count':
                console.log('📊 SSE: unread-count event:', actualEvent.count)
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
                if (actualEvent.notification) {
                    console.log('🚨 NEW NOTIFICATION EVENT:', actualEvent.notification.title)
                    console.log('🚨 RAW EVENT DATA:', JSON.stringify(actualEvent, null, 2))
                    console.log('🚨 Count in payload:', actualEvent.count, 'Type:', typeof actualEvent.count)
                    
                    // UPDATE COUNT FIRST - THIS IS CRITICAL FOR BADGE
                    let finalCount: number
                    
                    if (typeof actualEvent.count === 'number') {
                        console.log('🔴 BADGE UPDATE: Using count from SSE:', actualEvent.count)
                        finalCount = actualEvent.count
                    } else {
                        // Fallback: fetch from server immediately
                        console.log('⚠️ No count in SSE, FETCHING from server NOW')
                        try {
                            const resp: any = await apiGetNotificationCount()
                            finalCount = (typeof resp.data?.count === 'number') ? resp.data.count : (resp.count || 0)
                            console.log('🔴 BADGE UPDATE: Fetched count from API:', finalCount)
                        } catch (error) {
                            console.error('Failed to fetch count, incrementing locally')
                            const currentCount = useNotificationStore.getState().unreadCount
                            finalCount = currentCount + 1
                            console.log('🔴 BADGE UPDATE: Fallback increment to:', finalCount)
                        }
                    }
                    
                    console.log('🔴🔴🔴 SETTING FINAL COUNT:', finalCount)
                    setUnreadCount(finalCount)
                    
                    // Force verify
                    setTimeout(() => {
                        const storeCount = useNotificationStore.getState().unreadCount
                        console.log('🔴 BADGE VERIFY: Store count is now:', storeCount)
                        if (storeCount !== finalCount) {
                            console.error('❌ MISMATCH! Expected:', finalCount, 'Got:', storeCount, '- FORCING UPDATE')
                            setUnreadCount(finalCount)
                        }
                    }, 100)
                    
                    // Then update notification list
                    setLatestNotification(actualEvent.notification)

                    // Play sound
                    NotificationSoundService.play()

                    // Show browser notification
                    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
                        new window.Notification(actualEvent.notification.title, {
                            body: actualEvent.notification.description,
                            icon: '/logo.png',
                            badge: '/logo.png',
                            tag: actualEvent.notification.id,
                        })
                    }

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
                }
                break

            case 'heartbeat':
                // Just acknowledge
                console.log('Heartbeat received')
                break
        }
    }, [setUnreadCount, incrementUnreadCount, unreadCount])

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
        console.log('🔑 SSE EFFECT: Got token:', authToken ? `YES (${authToken.length} chars)` : 'NO')
        
        if (!authToken) {
            console.log('⚠️ SSE: No token available, skipping SSE connection')
            return
        }

        console.log('🌊🌊🌊 SSE: STARTING CONNECTION with token length:', authToken.length)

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
        notificationSSE.connect(authToken)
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
                    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/api/v1/notifications/unread-count`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    })
                    const count = await response.json()
                    if (typeof count === 'number' && count !== unreadCount) {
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
    }, [authenticated, handleNotificationEvent, unreadCount, setUnreadCount])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [setUnreadCount])

    return {
        unreadCount,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
