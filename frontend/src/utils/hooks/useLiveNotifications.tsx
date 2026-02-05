import { useEffect, useRef } from 'react'
import { mutate } from 'swr'
import Cookies from 'js-cookie'
import useAuth from '@/auth/useAuth'
import endpointConfig, { apiPrefix } from '@/configs/endpoint.config'
import { NotificationSoundService } from '@/services/NotificationSoundService'
import { toast, Notification } from '@/components/ui'

const useLiveNotifications = () => {
    const { authenticated } = useAuth()
    const eventSourceRef = useRef<EventSource | null>(null)

    useEffect(() => {
        if (!authenticated) {
            if (eventSourceRef.current) {
                eventSourceRef.current.close()
                eventSourceRef.current = null
            }
            return
        }

        const token = Cookies.get('accessToken')
        if (!token) return

        // Close existing connection if any
        if (eventSourceRef.current) {
            eventSourceRef.current.close()
        }

        const streamUrl = `${apiPrefix}/notifications/stream?token=${token}`
        const eventSource = new EventSource(streamUrl)
        eventSourceRef.current = eventSource

        eventSource.onopen = () => {
            console.log('[SSE] Connected to notification stream')
        }

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data)

                if (data.type === 'heartbeat') {
                    // Keep-alive, do nothing
                    return
                }

                if (data.type === 'unread-count') {
                    // Update unread count cache
                    mutate(endpointConfig.unreadCount, { count: data.count }, false)
                    return
                }

                if (data.type === 'new-notification') {
                    const notif = data.notification

                    // 1. Play Sound
                    try {
                        NotificationSoundService.play()
                    } catch (e) {
                        console.error('Sound play error', e)
                    }

                    // 2. Show Toast
                    toast.push(
                        <Notification title={notif.title || 'New Notification'} type="info" duration={5000}>
                            {notif.description}
                        </Notification>,
                        { placement: 'top-center' }
                    )

                    // 3. Refresh Data
                    // Always refresh notifications
                    mutate(endpointConfig.notifications) // Refresh notification list
                    mutate(endpointConfig.unreadCount)   // Refresh count

                    // Smart Refresh based on content
                    // Check description or metadata for keywords to refresh specific lists
                    const lowerDesc = (notif.description || '').toLowerCase()
                    const lowerTitle = (notif.title || '').toLowerCase()

                    if (lowerTitle.includes('task') || lowerDesc.includes('task')) {
                        mutate(endpointConfig.tasks)
                        mutate(endpointConfig.projectsTasks)
                    }

                    if (lowerTitle.includes('project') || lowerDesc.includes('project')) {
                        mutate(endpointConfig.projects)
                        mutate(endpointConfig.projectsActive)
                    }

                    if (lowerTitle.includes('team') || lowerDesc.includes('team')) {
                        mutate(endpointConfig.teams)
                        mutate(endpointConfig.teamsActive)
                    }
                }
            } catch (error) {
                console.error('[SSE] Error parsing event', error)
            }
        }

        eventSource.onerror = (error) => {
            // console.error('[SSE] Connection error', error)
            // EventSource automatically attempts to reconnect
            if (eventSource.readyState === EventSource.CLOSED) {
                eventSource.close()
            }
        }

        return () => {
            eventSource.close()
            eventSourceRef.current = null
        }
    }, [authenticated])
}

export default useLiveNotifications
