import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { useToken } from '@/store/authStore'
import { registerPushNotification } from '@/services/PushNotificationService'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationSoundService } from '@/services/NotificationSoundService'

export const useRealTimeNotifications = () => {
    const { setUnreadCount, incrementUnreadCount, unreadCount } = useNotificationStore()
    const [latestNotification, setLatestNotification] = useState<any>(null)
    const { authenticated } = useAuth()
    const { token } = useToken()

    // Unlock audio on mount
    useEffect(() => {
        NotificationSoundService.unlock()
    }, [])

    const handleNotificationEvent = useCallback((event: NotificationEvent | any) => {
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
                console.log('📊 Setting unread count to:', actualEvent.count)
                setUnreadCount(actualEvent.count || 0)
                console.log('✅ Unread count set! Store should update now.')
                break

            case 'new-notification':
                if (actualEvent.notification) {
                    setLatestNotification(actualEvent.notification)
                    console.log('➕ Incrementing unread count')
                    incrementUnreadCount()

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
    }, [setUnreadCount, incrementUnreadCount])

    useEffect(() => {
        if (!authenticated || !token || typeof token !== 'string') {
            notificationSSE.disconnect()
            return
        }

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
        notificationSSE.connect(token)

        // Subscribe to events
        const unsubscribe = notificationSSE.subscribe(handleNotificationEvent)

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
    }, [authenticated, token, handleNotificationEvent, unreadCount, setUnreadCount])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [setUnreadCount])

    return {
        unreadCount,
        latestNotification,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
