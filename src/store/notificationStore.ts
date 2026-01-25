import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface NotificationState {
    unreadCount: number
    latestNotification: any | null
    setUnreadCount: (count: number) => void
    incrementUnreadCount: () => void
    decrementUnreadCount: () => void
    setLatestNotification: (notification: any) => void
}

export const useNotificationStore = create<NotificationState>()(
    devtools(
        (set) => ({
            unreadCount: 0,
            latestNotification: null,
            setUnreadCount: (count) => {
                console.log('🔔 STORE UPDATE: Setting unreadCount to:', count)
                set({ unreadCount: count }, false, 'setUnreadCount')
            },
            incrementUnreadCount: () => {
                console.log('➕ STORE UPDATE: Incrementing unreadCount')
                set((state) => {
                    const newCount = state.unreadCount + 1
                    console.log('➕ New count:', newCount)
                    return { unreadCount: newCount }
                }, false, 'incrementUnreadCount')
            },
            decrementUnreadCount: () => {
                console.log('➖ STORE UPDATE: Decrementing unreadCount')
                set((state) => {
                    const newCount = Math.max(0, state.unreadCount - 1)
                    console.log('➖ New count:', newCount)
                    return { unreadCount: newCount }
                }, false, 'decrementUnreadCount')
            },
            setLatestNotification: (notification) => {
                console.log('🆕 STORE UPDATE: New notification:', notification?.title)
                set({ latestNotification: notification }, false, 'setLatestNotification')
            },
        }),
        { name: 'NotificationStore' }
    )
)
