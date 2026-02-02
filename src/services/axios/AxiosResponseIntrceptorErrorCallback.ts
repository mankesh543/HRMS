import type { AxiosError } from 'axios'
import appConfig from '@/configs/app.config'
import { useSessionUser } from '@/store/authStore'
import { TOKEN_NAME_IN_STORAGE, REFRESH_TOKEN_NAME_IN_STORAGE } from '@/constants/api.constant'

const unauthorizedCode = [401, 419, 440]

/**
 * 🔐 WhatsApp-Style Error Handler
 * 
 * KEY PRINCIPLES:
 * 1. Do NOT auto-logout on every 401 - let AuthProvider handle session checks
 * 2. Only clear local UI state, backend session managed via httpOnly cookie
 * 3. Let the /auth/me endpoint be the source of truth for auth status
 */
const AxiosResponseIntrceptorErrorCallback = async (
    error: AxiosError<unknown>,
): Promise<void> => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''

    if (!status) return

    // Token expired / invalid / session timeout
    if (unauthorizedCode.includes(status)) {
        // 💡 In mock mode, don't force logout on 401
        if (appConfig.enableMock) {
            console.warn('Mock mode: Unauthorized error ignored.')
            return
        }

        // 💡 If we are on the login page, don't force logout
        const isLoginPage = window.location.pathname === appConfig.unAuthenticatedEntryPath
        if (isLoginPage) {
            return
        }

        // 💡 If this is NOT the /auth/me endpoint, just log the error
        // Let the AuthProvider handle session validation
        const isAuthMeEndpoint = requestUrl.includes('/auth/me')
        
        if (!isAuthMeEndpoint) {
            console.warn('Unauthorized request:', requestUrl)
            // Don't auto-logout - the request might just need authentication
            // User will be redirected properly by ProtectedRoute if not authenticated
            return
        }

        // 🔐 Only /auth/me failure should trigger UI state clear
        // The cookie is still managed by backend
        console.warn('Session invalid. Clearing UI state...')
        clearUIAuthState()
    }

    // Permission issue
    if (status === 403) {
        console.error('Access Denied (403): User lacks permission for this action.')
        console.error('Error Details:', error.response?.data)
    }
}

/* ---------------- Helpers ---------------- */

/**
 * Clear UI auth state only - does NOT touch cookies (backend manages that)
 */
const clearUIAuthState = () => {
    try {
        const sessionStore = useSessionUser.getState()
        sessionStore.setUser({} as any)
        sessionStore.setSessionSignedIn(false)
    } catch {
        // ignore
    }

    // Clear any legacy tokens from storage (for migration)
    localStorage.removeItem(TOKEN_NAME_IN_STORAGE)
    sessionStorage.removeItem(TOKEN_NAME_IN_STORAGE)
    localStorage.removeItem(REFRESH_TOKEN_NAME_IN_STORAGE)
    sessionStorage.removeItem(REFRESH_TOKEN_NAME_IN_STORAGE)
}

export default AxiosResponseIntrceptorErrorCallback
