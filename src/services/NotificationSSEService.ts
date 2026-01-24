import appConfig from '@/configs/app.config'

export interface NotificationEvent {
    type: 'new-notification' | 'unread-count' | 'heartbeat'
    notification?: any
    count?: number
    timestamp?: string
}

export type NotificationCallback = (event: NotificationEvent) => void

class NotificationSSEService {
    private eventSource: EventSource | null = null
    private callbacks: NotificationCallback[] = []
    private reconnectAttempts = 0
    private maxReconnectAttempts = 5
    private reconnectDelay = 3000
    private isConnecting = false

    connect(token: string) {
        if (this.eventSource || this.isConnecting) {
            console.log('SSE already connected or connecting')
            return
        }

        this.isConnecting = true
        const url = `${appConfig.apiBaseUrl}${appConfig.apiPrefix}/notifications/stream`

        try {
            // EventSource doesn't support custom headers, so we pass token as query param
            this.eventSource = new EventSource(`${url}?token=${token}`)

            this.eventSource.onopen = () => {
                console.log('✅ SSE Connection established')
                this.reconnectAttempts = 0
                this.isConnecting = false
            }

            this.eventSource.onmessage = (event) => {
                try {
                    const data: NotificationEvent = JSON.parse(event.data)
                    console.log('📨 SSE Message received:', data)

                    // Notify all subscribers
                    this.callbacks.forEach(callback => callback(data))
                } catch (error) {
                    console.error('Error parsing SSE message:', error)
                }
            }

            this.eventSource.onerror = (error) => {
                console.error('❌ SSE Connection error:', error)
                this.isConnecting = false
                this.disconnect()
                this.attemptReconnect(token)
            }
        } catch (error) {
            console.error('Failed to create EventSource:', error)
            this.isConnecting = false
        }
    }

    private attemptReconnect(token: string) {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached')
            return
        }

        this.reconnectAttempts++
        const delay = this.reconnectDelay * this.reconnectAttempts

        console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

        setTimeout(() => {
            this.connect(token)
        }, delay)
    }

    subscribe(callback: NotificationCallback) {
        this.callbacks.push(callback)

        // Return unsubscribe function
        return () => {
            this.callbacks = this.callbacks.filter(cb => cb !== callback)
        }
    }

    disconnect() {
        if (this.eventSource) {
            this.eventSource.close()
            this.eventSource = null
            console.log('SSE Connection closed')
        }
        this.isConnecting = false
    }

    isConnected(): boolean {
        return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN
    }
}

// Singleton instance
export const notificationSSE = new NotificationSSEService()
