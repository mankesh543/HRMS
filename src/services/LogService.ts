import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import type { GetActivityLogResponse } from '@/views/workspace/accounts/ActivityLog/types'

export async function apiGetLogs<T, U extends Record<string, unknown>>(
    params: U,
) {
    const response = await ApiService.fetchDataWithAxios<GetActivityLogResponse>({
        url: `${endpointConfig.tasks}/logs`,
        method: 'get',
        params,
    })
    return response as unknown as T
}
