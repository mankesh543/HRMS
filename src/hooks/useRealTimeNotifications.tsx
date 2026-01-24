import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { useToken } from '@/store/authStore'

export const useRealTimeNotifications = () => {
    const [unreadCount, setUnreadCount] = useState(0)
    const [latestNotification, setLatestNotification] = useState<any>(null)
    const { authenticated } = useAuth()
    const { token } = useToken()
    const audioRef = useRef<any>(null)

    // Initialize audio element
    useEffect(() => {
        // Create a better notification sound using Web Audio API
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

        const playNotificationSound = () => {
            const oscillator = audioContext.createOscillator()
            const gainNode = audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(audioContext.destination)

            oscillator.frequency.value = 800
            oscillator.type = 'sine'

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

            oscillator.start(audioContext.currentTime)
            oscillator.stop(audioContext.currentTime + 0.5)
        }

        audioRef.current = { play: playNotificationSound }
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
                    setUnreadCount(prev => prev + 1)

                    // Play sound
                    if (audioRef.current) {
                        audioRef.current.play().catch(() => {
                            console.log('Audio play failed - user interaction required')
                        })
                    }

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

        // Subscribe to events
        const unsubscribe = notificationSSE.subscribe(handleNotificationEvent)

        // Cleanup on unmount
        return () => {
            unsubscribe()
        }
    }, [authenticated, token, handleNotificationEvent])

    const resetUnreadCount = useCallback(() => {
        setUnreadCount(0)
    }, [])

    return {
        unreadCount,
        latestNotification,
        resetUnreadCount,
        isConnected: notificationSSE.isConnected()
    }
}
