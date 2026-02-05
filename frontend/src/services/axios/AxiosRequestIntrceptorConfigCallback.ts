import appConfig from '@/configs/app.config'
import {
    TOKEN_TYPE,
    REQUEST_HEADER_AUTH_KEY,
    TOKEN_NAME_IN_STORAGE,
} from '@/constants/api.constant'
import { getSessionId } from '@/utils/sessionManager'
import type { InternalAxiosRequestConfig } from 'axios'

const AxiosRequestIntrceptorConfigCallback = (
    config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
    const strategy = appConfig.accessTokenPersistStrategy

    // 🔐 HYBRID AUTH: Always include X-Session-Id header for incognito/cross-origin support
    // This header is used as fallback when httpOnly cookies don't work
    const sessionId = getSessionId()
    if (sessionId) {
        config.headers['X-Session-Id'] = sessionId
    }

    // 🛡️ TOKEN SHIELD / COOKIE STRATEGY
    // When Service Worker is active or strategy is 'cookies', 
    // we don't manually add the Authorization header.
    // Service Worker handles injection from its private memory (XSS Protection).
    if (strategy === 'cookies' || (navigator.serviceWorker && navigator.serviceWorker.controller)) {
        return config
    }

    let accessToken: string | null = null

    if (strategy === 'localStorage') {
        accessToken = localStorage.getItem(TOKEN_NAME_IN_STORAGE)
    }

    if (strategy === 'sessionStorage') {
        accessToken = sessionStorage.getItem(TOKEN_NAME_IN_STORAGE)
    }

    if (accessToken) {
        config.headers[REQUEST_HEADER_AUTH_KEY] =
            `${TOKEN_TYPE} ${accessToken}` // <-- space IMPORTANT
    }

    /**
     * Client meta headers removed to prevent CORS preflight issues
     */
    return config
}

export default AxiosRequestIntrceptorConfigCallback
