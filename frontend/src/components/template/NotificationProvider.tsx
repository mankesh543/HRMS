import { useRealTimeNotifications } from '@/hooks/useRealTimeNotifications'

/**
 * NotificationProvider - Mounts the real-time notification hook globally
 * This component doesn't render anything but keeps the SSE connection alive
 * and maintains the unread count in the Zustand store
 */
const NotificationProvider = () => {
    // Mount the hook - it manages everything internally
    useRealTimeNotifications()
    
    // Don't render anything
    return null
}

export default NotificationProvider
