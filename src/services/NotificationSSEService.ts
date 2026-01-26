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
        console.log('🌊🌊🌊 SSE CONNECT CALLED with token length:', token?.length)
        console.log('🌊 Current EventSource state:', this.eventSource?.readyState)
        console.log('🌊 EventSource.CONNECTING:', EventSource.CONNECTING)
        console.log('🌊 EventSource.OPEN:', EventSource.OPEN)
        console.log('🌊 EventSource.CLOSED:', EventSource.CLOSED)

        if (this.eventSource?.readyState === EventSource.OPEN) {
            console.log('✅ SSE already connected')
            return
        }

        if (this.isConnecting) {
            console.log('⏳ SSE connection in progress...')
            return
        }

        this.isConnecting = true
        this.currentToken = token
        const url = `${appConfig.apiBaseUrl}${appConfig.apiPrefix}/notifications/stream`

        console.log('🌊 SSE URL:', url)
        console.log('🌊 SSE Token (first 20 chars):', token?.substring(0, 20) + '...')
        console.log('🌊 Full API Base URL:', appConfig.apiBaseUrl)
        console.log('🌊 API Prefix:', appConfig.apiPrefix)

        try {
            // Close existing connection if any
            if (this.eventSource) {
                console.log('🔌 Closing existing EventSource...')
                this.eventSource.close()
            }

            // EventSource doesn't support custom headers, so we pass token as query param
            const fullUrl = `${url}?token=${token}`
            console.log('🌊🌊🌊 SSE Creating EventSource with URL:', fullUrl.substring(0, 100) + '...')

            this.eventSource = new EventSource(fullUrl, { withCredentials: true })
            console.log('🌊 EventSource object created, state:', this.eventSource.readyState)

            this.eventSource.onopen = () => {
                console.log('✅✅✅ SSE Connection established successfully! ✅✅✅')
                console.log('✅ EventSource state:', this.eventSource?.readyState)
                this.reconnectAttempts = 0
                this.isConnecting = false
                this.lastHeartbeat = Date.now()
                this.startHeartbeatMonitor()
            }

            this.eventSource.onmessage = (event) => {
                console.log('📨📨📨 SSE RAW MESSAGE RECEIVED 📨📨📨')
                console.log('📨 Event data type:', typeof event.data)
                console.log('📨 Event data:', event.data)

                try {
                    const data: NotificationEvent = JSON.parse(event.data)
                    console.log('📨 PARSED SSE Message type:', data.type)
                    console.log('📨 PARSED SSE Full data:', JSON.stringify(data, null, 2))

                    // Update heartbeat timestamp
                    if (data.type === 'heartbeat') {
                        this.lastHeartbeat = Date.now()
                        console.log('💓 Heartbeat updated')
                    }

                    // Notify all subscribers
                    console.log('📨 Number of callbacks:', this.callbacks.length)
                    this.callbacks.forEach((callback, index) => {
                        try {
                            console.log(`📨 Calling callback #${index}...`)
                            callback(data)
                            console.log(`✅ Callback #${index} completed`)
                        } catch (err) {
                            console.error(`❌ Error in SSE callback #${index}:`, err)
                        }
                    })
                } catch (error) {
                    console.error('❌ Error parsing SSE message:', error)
                    console.error('❌ Raw data was:', event.data)
                }
            }

            this.eventSource.onerror = (error) => {
                console.error('❌❌❌ SSE Connection ERROR ❌❌❌')
                console.error('Error object:', error)
                console.error('EventSource readyState:', this.eventSource?.readyState)
                console.error('EventSource url:', this.eventSource?.url)
                console.error('Error type:', error.type)
                console.error('Error target:', error.target)
                this.isConnecting = false
                this.stopHeartbeatMonitor()

                // Only disconnect and reconnect if not already closed
                if (this.eventSource?.readyState !== EventSource.CLOSED) {
                    console.log('🔄 SSE: Disconnecting after error...')
                    this.disconnect()
                }

                console.log('🔄 SSE: Scheduling reconnect...')
                this.scheduleReconnect()
            }
        } catch (error) {
            console.error('❌ Failed to create EventSource:', error)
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
            console.error('❌ Max reconnection attempts reached. Please refresh the page.')
            return
        }

        this.reconnectAttempts++
        const delay = Math.min(this.reconnectDelay * this.reconnectAttempts, 30000) // Max 30s

        console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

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
                console.warn('⚠️ No heartbeat received, reconnecting...')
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
            console.log('🔌 SSE Connection closed')
        }

        this.isConnecting = false
        this.currentToken = null
    }

    isConnected(): boolean {
        return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN
    }

    forceReconnect() {
        console.log('🔄 Force reconnecting SSE...')
        this.reconnectAttempts = 0
        this.disconnect()
        if (this.currentToken) {
            this.connect(this.currentToken)
        }
    }
}

// Singleton instance
export const notificationSSE = new NotificationSSEService()
