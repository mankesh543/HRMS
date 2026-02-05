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
    private maxReconnectAttempts = 10
    private reconnectDelay = 2000
    private isConnecting = false
    private currentToken: string | null = null
    private reconnectTimer: NodeJS.Timeout | null = null
    private heartbeatTimer: NodeJS.Timeout | null = null
    private lastHeartbeat: number = Date.now()

    connect(token: string) {
        if (this.eventSource?.readyState === EventSource.OPEN) {
            return
        }

        if (this.isConnecting) {
            return
        }

        this.isConnecting = true
        this.currentToken = token
        const url = `${appConfig.apiBaseUrl}${appConfig.apiPrefix}/notifications/stream`

        try {
            // Close existing connection if any
            if (this.eventSource) {
                this.eventSource.close()
            }

            // EventSource doesn't support custom headers, so we pass token as query param
            const fullUrl = `${url}?token=${token}`

            this.eventSource = new EventSource(fullUrl, { withCredentials: true })

            this.eventSource.onopen = () => {
                this.reconnectAttempts = 0
                this.isConnecting = false
                this.lastHeartbeat = Date.now()
                this.startHeartbeatMonitor()
            }

            this.eventSource.onmessage = (event) => {
                try {
                    const data: NotificationEvent = JSON.parse(event.data)

                    // Update heartbeat timestamp
                    if (data.type === 'heartbeat') {
                        this.lastHeartbeat = Date.now()
                    }

                    // Notify all subscribers
                    this.callbacks.forEach((callback) => {
                        try {
                            callback(data)
                        } catch (err) {
                            console.error(`Error in SSE callback:`, err)
                        }
                    })
                } catch (error) {
                    console.error('Error parsing SSE message:', error)
                }
            }

            this.eventSource.onerror = () => {
                this.isConnecting = false
                this.stopHeartbeatMonitor()

                // Only disconnect and reconnect if not already closed
                if (this.eventSource?.readyState !== EventSource.CLOSED) {
                    this.disconnect()
                }

                this.scheduleReconnect()
            }
        } catch (error) {
            console.error('Failed to create EventSource:', error)
            this.isConnecting = false
            this.scheduleReconnect()
        }
    }

    private scheduleReconnect() {
        // Clear any existing reconnect timer
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer)
        }

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached.')
            return
        }

        this.reconnectAttempts++
        const delay = Math.min(this.reconnectDelay * this.reconnectAttempts, 30000) // Max 30s

        this.reconnectTimer = setTimeout(() => {
            if (this.currentToken) {
                this.connect(this.currentToken)
            }
        }, delay)
    }

    private startHeartbeatMonitor() {
        this.stopHeartbeatMonitor()

        // Check heartbeat every 45 seconds (server sends every 30s)
        this.heartbeatTimer = setInterval(() => {
            const timeSinceLastHeartbeat = Date.now() - this.lastHeartbeat

            if (timeSinceLastHeartbeat > 60000) { // 60 seconds without heartbeat
                this.disconnect()
                if (this.currentToken) {
                    this.connect(this.currentToken)
                }
            }
        }, 45000)
    }

    private stopHeartbeatMonitor() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer)
            this.heartbeatTimer = null
        }
    }

    subscribe(callback: NotificationCallback) {
        this.callbacks.push(callback)

        // Return unsubscribe function
        return () => {
            this.callbacks = this.callbacks.filter(cb => cb !== callback)
        }
    }

    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer)
            this.reconnectTimer = null
        }

        this.stopHeartbeatMonitor()

        if (this.eventSource) {
            this.eventSource.close()
            this.eventSource = null
        }

        this.isConnecting = false
        this.currentToken = null
    }

    isConnected(): boolean {
        return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN
    }

    forceReconnect() {
        this.reconnectAttempts = 0
        this.disconnect()
        if (this.currentToken) {
            this.connect(this.currentToken)
        }
    }
}

// Singleton instance
export const notificationSSE = new NotificationSSEService()
