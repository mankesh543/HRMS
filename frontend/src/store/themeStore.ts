import { themeConfig } from '@/configs/theme.config'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme, LayoutType, Direction } from '@/@types/theme'

/* =========================
   Day-based theme + layout
========================= */
const getDayBasedConfig = () => {
    // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const dayOfWeek = new Date().getDay()

    // Configuration map for each day of the week
    const dailyConfigs = [
        // Sunday
        { themeSchema: 'orange', layoutType: 'contentOverlay' },
        // Monday
        { themeSchema: 'default', layoutType: 'collapsibleSide' },
        // Tuesday
        { themeSchema: 'purple', layoutType: 'stackedSide' },
        // Wednesday
        { themeSchema: 'blue', layoutType: 'topBarClassic' },
        // Thursday
        { themeSchema: 'pink', layoutType: 'framelessSide' },
        // Friday
        { themeSchema: 'dark', layoutType: 'contentOverlay' },
        // Saturday
        { themeSchema: 'default', layoutType: 'collapsibleSide' },
    ]

    const config = dailyConfigs[dayOfWeek]

    return {
        themeSchema: config.themeSchema,
        layoutType: config.layoutType as LayoutType,
        day: Math.floor(Date.now() / (1000 * 60 * 60 * 24)), // Keep tracking epoch day for update detection
    }
}

/* =========================
   Types
========================= */
type ThemeState = Theme & {
    lastAppliedDay?: number
}

type ThemeAction = {
    setSchema: (payload: string) => void
    setMode: (payload: ThemeState['mode']) => void
    setSideNavCollapse: (payload: boolean) => void
    setDirection: (payload: Direction) => void
    setPanelExpand: (payload: boolean) => void
    setLayout: (payload: LayoutType) => void
    setPreviousLayout: (payload: LayoutType | '') => void
}

/* =========================
   Initial State
========================= */
const dayConfig = getDayBasedConfig()

const inititialThemeState: ThemeState = {
    ...themeConfig,
    themeSchema: dayConfig.themeSchema,
    layout: {
        ...themeConfig.layout,
        type: dayConfig.layoutType,
    },
    lastAppliedDay: dayConfig.day,
}

/* =========================
   Store
========================= */
export const useThemeStore = create<ThemeState & ThemeAction>()(
    persist(
        (set) => ({
            ...inititialThemeState,

            // user theme override
            setSchema: (payload) =>
                set(() => ({
                    themeSchema: payload,
                    lastAppliedDay: Math.floor(Date.now() / (1000 * 60 * 60 * 24)),
                })),

            setMode: (payload) => set(() => ({ mode: payload })),

            setSideNavCollapse: (payload) =>
                set((state) => ({
                    layout: { ...state.layout, sideNavCollapse: payload },
                })),

            setDirection: (payload) => set(() => ({ direction: payload })),

            setPanelExpand: (payload) => set(() => ({ panelExpand: payload })),

            // user layout override
            setLayout: (payload) =>
                set((state) => ({
                    layout: { ...state.layout, type: payload },
                    lastAppliedDay: Math.floor(Date.now() / (1000 * 60 * 60 * 24)),
                })),

            setPreviousLayout: (payload) =>
                set((state) => ({
                    layout: { ...state.layout, previousType: payload },
                })),
        }),
        {
            name: 'theme',
            merge: (persistedState: any, currentState) => {
                const currentDay = Math.floor(Date.now() / (1000 * 60 * 60 * 24))
                const savedDay = persistedState?.lastAppliedDay

                // If it's a new day, enforce the new daily config 
                if (savedDay !== currentDay) {
                    const newConfig = getDayBasedConfig()
                    return {
                        ...currentState,
                        ...persistedState,
                        ...newConfig, // Overwrite themeSchema and day
                        layout: {
                            ...persistedState.layout,
                            type: newConfig.layoutType // Overwrite layout type
                        },
                        lastAppliedDay: currentDay
                    }
                }

                // Otherwise use stored state
                return { ...currentState, ...persistedState }
            }
        },
    ),
)
