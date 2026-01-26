import { create } from 'zustand'

interface NotificationState {
    unreadCount: number
    latestNotification: any | null
    setUnreadCount: (count: number) => void
    incrementUnreadCount: () => void
    decrementUnreadCount: () => void
    setLatestNotification: (notification: any) => void
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
    unreadCount: 0,
    latestNotification: null,
    setUnreadCount: (count) => {
        console.log('🔔 STORE UPDATE: Setting unreadCount to:', count)
        set({ unreadCount: count })
        // Force log to verify
        setTimeout(() => {
            const currentState = get()
            console.log('🔔 STORE VERIFY: Current state after set:', currentState.unreadCount)
            console.log('🔔 STORE VERIFY: State object:', currentState)
        }, 50)
    },
    incrementUnreadCount: () => {
        console.log('➕ STORE UPDATE: Incrementing unreadCount')
        const current = get().unreadCount
        const newCount = current + 1
        console.log('➕ Current:', current, 'New count:', newCount)
        set({ unreadCount: newCount })
    },
    decrementUnreadCount: () => {
        console.log('➖ STORE UPDATE: Decrementing unreadCount')
        const current = get().unreadCount
        const newCount = Math.max(0, current - 1)
        console.log('➖ Current:', current, 'New count:', newCount)
        set({ unreadCount: newCount })
    },
    setLatestNotification: (notification) => {
        console.log('🆕 STORE UPDATE: New notification:', notification?.title)
        set({ latestNotification: notification })
    },
}))
