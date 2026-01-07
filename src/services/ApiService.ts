import AxiosBase from './axios/AxiosBase'
import type { AxiosRequestConfig } from 'axios'
import { getAuthToken } from '@/store/authStore'

const ApiService = {
    fetchDataWithAxios<Response = unknown, Request = Record<string, unknown>>(
        config: AxiosRequestConfig<Request>,
    ): Promise<Response> {
        return new Promise<Response>((resolve, reject) => {
            const token = getAuthToken()

            AxiosBase({
                ...config,
                headers: {
                    ...config.headers,
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            })
                .then((response) => {
                    resolve(response.data as Response)
                })
                .catch((error) => {
                    // central place for auth-related failures
                    if (error?.response?.status === 401) {
                        console.warn('Unauthorized request (401)')
                        // future: auto logout / refresh token
                    }
                    reject(error)
                })
        })
    },
}

export default ApiService
