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

    const handleNotificationEvent = useCallback((event: NotificationEvent) => {
        console.log('Notification event received:', event)

        switch (event.type) {
            case 'unread-count':
                setUnreadCount(event.count || 0)
                break

            case 'new-notification':
                if (event.notification) {
                    setLatestNotification(event.notification)
                    incrementUnreadCount()

                    // Play sound
                    NotificationSoundService.play()

                    // Show browser notification
                    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
                        new window.Notification(event.notification.title, {
                            body: event.notification.description,
                            icon: '/logo.png',
                            badge: '/logo.png',
                            tag: event.notification.id,
                        })
                    }

                    // Show toast notification
                    toast.push(
                        <Notification
                            title={event.notification.title}
                            type="info"
                            duration={5000}
                        >
                            {event.notification.description}
                        </Notification>
                    )
                }
                break

            case 'heartbeat':
                // Just keep connection alive
                console.log('Heartbeat received')
                break
        }
    }, [])

    useEffect(() => {
        if (!authenticated || !token || typeof token !== 'string') {
            notificationSSE.disconnect()
            return
        }

        // Request browser notification permission
        if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
            window.Notification.requestPermission()
        }

        // Connect to SSE
        notificationSSE.connect(token)

        // Register for background push notifications
        registerPushNotification()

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
