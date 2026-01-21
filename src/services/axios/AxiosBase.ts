import axios from 'axios'
import appConfig from '@/configs/app.config'
import { getAuthToken } from '@/store/authStore'
import AxiosResponseIntrceptorErrorCallback from './AxiosResponseIntrceptorErrorCallback'
import AxiosRequestIntrceptorConfigCallback from './AxiosRequestIntrceptorConfigCallback'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

const baseURL = appConfig.apiBaseUrl
    ? `${appConfig.apiBaseUrl}${appConfig.apiPrefix}`
    : appConfig.apiPrefix

const AxiosBase = axios.create({
    baseURL,
    timeout: 600000,
    withCredentials: true,
})

/* ---------- REQUEST INTERCEPTOR ---------- */
AxiosBase.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = getAuthToken()

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return AxiosRequestIntrceptorConfigCallback(config)
    },
    (error) => Promise.reject(error),
)

/* ---------- RESPONSE INTERCEPTOR ---------- */
AxiosBase.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        AxiosResponseIntrceptorErrorCallback(error)
        return Promise.reject(error)
    },
)

export default AxiosBase
