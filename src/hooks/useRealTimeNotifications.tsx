import { useEffect, useState, useCallback, useRef } from 'react'
import { notificationSSE, NotificationEvent } from '@/services/NotificationSSEService'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { useToken } from '@/store/authStore'
import { registerPushNotification } from '@/services/PushNotificationService'

export const useRealTimeNotifications = () => {
    const [unreadCount, setUnreadCount] = useState(0)
    const [latestNotification, setLatestNotification] = useState<any>(null)
    const { authenticated } = useAuth()
    const { token } = useToken()
    const audioRef = useRef<any>(null)

    // Initialize audio element
    useEffect(() => {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

        const playNotificationSound = () => {
            if (audioContext.state === 'suspended') {
                audioContext.resume()
            }

            // Create a pleasant double-beep notification sound
            const playNote = (freq: number, startTime: number, duration: number) => {
                const osc = audioContext.createOscillator()
                const gain = audioContext.createGain()

                osc.type = 'sine'
                osc.frequency.setValueAtTime(freq, startTime)

                gain.gain.setValueAtTime(0, startTime)
                gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05)
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration)

                osc.connect(gain)
                gain.connect(audioContext.destination)

                osc.start(startTime)
                osc.stop(startTime + duration)
            }

            const now = audioContext.currentTime
            playNote(880, now, 0.2) // A5
            playNote(1108.73, now + 0.15, 0.3) // C#6
        }

        audioRef.current = {
            play: () => {
                try {
                    playNotificationSound()
                    return Promise.resolve()
                } catch (err) {
                    return Promise.reject(err)
                }
            }
        }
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
                        audioRef.current.play()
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

        // Register for background push notifications
        registerPushNotification()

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
