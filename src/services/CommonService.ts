import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import { searchQueryPoolData } from '@/mock/data/commonData'

export async function apiGetNotificationCount() {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.unreadCount,
        method: 'get'
    })
    return response.data || response
}

export async function apiGetNotificationList(params?: any) {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.notifications,
        method: 'get',
        params
    })
    return response.data || response
}

export async function apiMarkAllNotificationsAsRead() {
    await ApiService.fetchDataWithAxios({
        url: endpointConfig.markAllNotificationsRead,
        method: 'patch'
    })
}

export async function apiMarkNotificationAsRead(id: string) {
    await ApiService.fetchDataWithAxios({
        url: endpointConfig.markNotificationRead.replace(':id', id),
        method: 'patch'
    })
}

export async function apiGetSearchResult<T>(params: { query: string }) {
    const results = (searchQueryPoolData as any[]).filter((item) =>
        item.title.toLowerCase().includes(params.query.toLowerCase()),
    )
    return results as unknown as T
}
