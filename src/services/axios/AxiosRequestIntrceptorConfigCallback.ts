import appConfig from '@/configs/app.config'
import {
    TOKEN_TYPE,
    REQUEST_HEADER_AUTH_KEY,
    TOKEN_NAME_IN_STORAGE,
} from '@/constants/api.constant'
import type { InternalAxiosRequestConfig } from 'axios'

const AxiosRequestIntrceptorConfigCallback = (
    config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
    const strategy = appConfig.accessTokenPersistStrategy

    let accessToken: string | null = null

    if (strategy === 'localStorage') {
        accessToken = localStorage.getItem(TOKEN_NAME_IN_STORAGE)
    }

    if (strategy === 'sessionStorage') {
        accessToken = sessionStorage.getItem(TOKEN_NAME_IN_STORAGE)
    }

    // ✅ DO NOT overwrite headers object
    if (!config.headers) {
        config.headers = {}
    }

    if (accessToken) {
        config.headers[REQUEST_HEADER_AUTH_KEY] =
            `${TOKEN_TYPE} ${accessToken}` // <-- space IMPORTANT
    }

    /**
     * Client meta headers (SAFE)
     * Backend should NOT blindly trust these
     */
    config.headers['X-Client-Host'] = window.location.hostname
    config.headers['X-User-Agent'] = navigator.userAgent

    return config
}

export default AxiosRequestIntrceptorConfigCallback
