import cookiesStorage from '@/utils/cookiesStorage'
import appConfig from '@/configs/app.config'
import { TOKEN_NAME_IN_STORAGE } from '@/constants/api.constant'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { User } from '@/@types/auth'

/* ---------- Types ---------- */

type Session = {
    signedIn: boolean
}

type AuthState = {
    session: Session
    user: User
    sessionId: string | null
}

type AuthAction = {
    setSessionSignedIn: (payload: boolean) => void
    setUser: (payload: User) => void
    setSessionId: (payload: string | null) => void
}

/* ---------- Storage Resolver ---------- */

export const getPersistStorage = () => {
    if (appConfig.accessTokenPersistStrategy === 'localStorage') {
        return localStorage
    }

    if (appConfig.accessTokenPersistStrategy === 'sessionStorage') {
        return sessionStorage
    }

    return cookiesStorage
}

/* ---------- Initial State ---------- */

const initialState: AuthState = {
    session: {
        signedIn: false,
    },
    user: {
        avatar: '',
        userName: '',
        email: '',
        authority: [],
    },
    sessionId: null,
}

/* ---------- Session + User Store ---------- */

export const useSessionUser = create<AuthState & AuthAction>()(
    persist(
        (set) => ({
            ...initialState,
            setSessionSignedIn: (payload) =>
                set((state) => ({
                    session: {
                        ...state.session,
                        signedIn: payload,
                    },
                })),
            setUser: (payload) =>
                set((state) => ({
                    user: {
                        ...state.user,
                        ...payload,
                    },
                })),
            setSessionId: (payload) =>
                set(() => ({
                    sessionId: payload,
                })),
        }),
        {
            name: 'sessionUser',
            storage: createJSONStorage(() => getPersistStorage()),
        },
    ),
)

/* ---------- Token Handling ---------- */

/**
 * React-friendly hook (KEEP AS IS)
 */
export const useToken = () => {
    const storage = getPersistStorage()

    const setToken = (token: string) => {
        storage.setItem(TOKEN_NAME_IN_STORAGE, token)
    }

    const clearToken = () => {
        storage.removeItem(TOKEN_NAME_IN_STORAGE)
    }

    return {
        setToken,
        clearToken,
        token: storage.getItem(TOKEN_NAME_IN_STORAGE),
    }
}

/**
 * 🔐 NON-REACT SAFE ACCESS (IMPORTANT)
 * Used by ApiService / Axios / Interceptors
 */
export const getAuthToken = (): string | null => {
    const storage = getPersistStorage()
    const token = storage.getItem(TOKEN_NAME_IN_STORAGE)
    // Handle both sync and async storage (though our implementations are all sync)
    return typeof token === 'string' ? token : null
}
