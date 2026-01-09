import { themeConfig } from '@/configs/theme.config'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme, LayoutType, Direction } from '@/@types/theme'

/* =========================
   Day-based theme + layout
========================= */
const getDayBasedConfig = () => {
    const day = new Date().getDay()

    // ⚠️ themeSchema = COLOR KEY (NOT light/dark)
    // '' = default theme (safe, hook handles fallback)
    const themeMap: Record<number, string> = {
        1: 'blue',
        2: 'green',
        3: 'purple',
        4: 'orange',
        5: 'pink',
        6: 'black', // default
        0: '', // default
    }

    // LayoutType enum safe (cast intentional)
    const layoutMap: Record<number, LayoutType> = {
        1: 'classic' as LayoutType,
        2: 'stackedSide' as LayoutType,
        3: 'frameless' as LayoutType,
        4: 'topbar' as LayoutType,
        5: 'classic' as LayoutType,
        6: 'frameless' as LayoutType,
        0: 'classic' as LayoutType,
    }

    return {
        themeSchema: themeMap[day],
        layoutType: layoutMap[day],
        day,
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
    themeSchema: dayConfig.themeSchema, // '' allowed (default)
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
                    lastAppliedDay: new Date().getDay(),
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
                    lastAppliedDay: new Date().getDay(),
                })),

            setPreviousLayout: (payload) =>
                set((state) => ({
                    layout: { ...state.layout, previousType: payload },
                })),
        }),
        {
            name: 'theme',
        },
    ),
)
