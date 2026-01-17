import type { AxiosError } from 'axios'
import appConfig from '@/configs/app.config'
import { useSessionUser } from '@/store/authStore'
import { TOKEN_NAME_IN_STORAGE } from '@/constants/api.constant'

const unauthorizedCode = [401, 419, 440]

/**
 * 🔐 Global Axios auth error handler
 * (Interceptor-safe, React-free)
 */
const AxiosResponseIntrceptorErrorCallback = (
    error: AxiosError<unknown>,
): void => {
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

        forceLogout()
        return
    }

    // Permission issue
    if (status === 403) {
        // redirectToAccessDenied()
        console.error('Access Denied (403): User lacks permission for this action.')
        console.error('Error Details:', error.response?.data)
    }
}

/* ---------------- Helpers ---------------- */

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
