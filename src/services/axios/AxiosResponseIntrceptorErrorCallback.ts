import type { AxiosError } from 'axios'
import appConfig from '@/configs/app.config'
import { useSessionUser } from '@/store/authStore'
import { TOKEN_NAME_IN_STORAGE, REFRESH_TOKEN_NAME_IN_STORAGE } from '@/constants/api.constant'
import { apiRefreshToken } from '@/services/AuthService'

const unauthorizedCode = [401, 419, 440]

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let failedQueue: Array<{ resolve: (value?: unknown) => void; reject: (reason?: unknown) => void }> = []

const processQueue = (error: Error | null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error)
        } else {
            prom.resolve()
        }
    })
    failedQueue = []
}

/**
 * 🔐 Global Axios auth error handler with automatic token refresh
 * (Interceptor-safe, React-free)
 */
const AxiosResponseIntrceptorErrorCallback = async (
    error: AxiosError<unknown>,
): Promise<void> => {
    const status = error.response?.status

    if (!status) return

    // Token expired / invalid / session timeout
    if (unauthorizedCode.includes(status)) {
        // 💡 In mock mode, don't force logout on 401 since we might be hitting real endpoints with fake tokens
        if (appConfig.enableMock) {
            console.warn(
                'Mock mode: Unauthorized error ignored to prevent login loop.',
            )
            return
        }

        // 💡 IMPORTANT: If we are on the login page, don't force logout on 401.
        // Doing so causes a page refresh, which prevents the user from seeing their error message (e.g., "Invalid password").
        const isLoginPage =
            window.location.pathname === appConfig.unAuthenticatedEntryPath
        if (isLoginPage) {
            return
        }

        // 🍪 When using cookies strategy, backend manages token refresh via httpOnly cookies
        // Frontend cannot and should not attempt to refresh tokens manually
        if (appConfig.accessTokenPersistStrategy === 'cookies') {
            console.warn('Session expired. Redirecting to login...')
            forceLogout()
            return
        }

        // 🔄 Attempt to refresh the access token before forcing logout (localStorage/sessionStorage only)
        const refreshToken = getRefreshToken()

        if (refreshToken && !isRefreshing) {
            isRefreshing = true

            try {
                const response = await apiRefreshToken({ refreshToken })
                const newAccessToken = response.accessToken

                // Update the access token in storage
                setAuthToken(newAccessToken)

                // Process any queued requests
                processQueue(null)
                isRefreshing = false

                // Retry the original request
                if (error.config) {
                    error.config.headers.Authorization = `Bearer ${newAccessToken}`
                    return Promise.resolve(error.config) as any
                }
            } catch (refreshError) {
                // Refresh failed - force logout
                processQueue(refreshError as Error)
                isRefreshing = false
                forceLogout()
                return
            }
        } else if (isRefreshing) {
            // If a refresh is already in progress, queue this request
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject })
            }) as any
        } else {
            // No refresh token available - force logout
            forceLogout()
            return
        }
    }

    // Permission issue
    if (status === 403) {
        // redirectToAccessDenied()
        console.error('Access Denied (403): User lacks permission for this action.')
        console.error('Error Details:', error.response?.data)
    }
}

/* ---------------- Helpers ---------------- */

const getRefreshToken = (): string | null => {
    const strategy = import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY || 'localStorage'
    if (strategy === 'localStorage') {
        return localStorage.getItem(REFRESH_TOKEN_NAME_IN_STORAGE)
    }
    return sessionStorage.getItem(REFRESH_TOKEN_NAME_IN_STORAGE)
}

const setAuthToken = (token: string): void => {
    const strategy = import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY || 'localStorage'
    if (strategy === 'localStorage') {
        localStorage.setItem(TOKEN_NAME_IN_STORAGE, token)
    } else {
        sessionStorage.setItem(TOKEN_NAME_IN_STORAGE, token)
    }
}

const forceLogout = () => {
    try {
        const sessionStore = useSessionUser.getState()
        sessionStore.setUser({})
        sessionStore.setSessionSignedIn(false)
    } catch {
        // ignore
    }

    // clear token from all storages
    localStorage.removeItem(TOKEN_NAME_IN_STORAGE)
    sessionStorage.removeItem(TOKEN_NAME_IN_STORAGE)
    localStorage.removeItem(REFRESH_TOKEN_NAME_IN_STORAGE)
    sessionStorage.removeItem(REFRESH_TOKEN_NAME_IN_STORAGE)

    // hard redirect (no router dependency)
    window.location.href =
        appConfig.unAuthenticatedEntryPath
}

const redirectToAccessDenied = () => {
    if (window.location.pathname !== '/access-denied') {
        window.location.href = '/access-denied'
    }
}

export default AxiosResponseIntrceptorErrorCallback
