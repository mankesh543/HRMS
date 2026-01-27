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

    // When using cookies strategy, tokens are sent automatically via httpOnly cookies
    // No need to add Authorization header
    if (strategy === 'cookies') {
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
