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
        set({ unreadCount: count })
    },
    incrementUnreadCount: () => {
        set((state) => ({ unreadCount: state.unreadCount + 1 }))
    },
    decrementUnreadCount: () => {
        set((state) => ({ unreadCount: Math.max(0, state.unreadCount - 1) }))
    },
    setLatestNotification: (notification) => {
        set({ latestNotification: notification })
    },
}))
