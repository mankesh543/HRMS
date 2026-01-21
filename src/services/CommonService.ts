import { notificationListData, searchQueryPoolData } from '@/mock/data/commonData'

export async function apiGetNotificationCount() {
    return {
        count: notificationListData.filter((n) => !n.readed).length,
    }
}

export async function apiGetNotificationList() {
    return notificationListData
}

export async function apiGetSearchResult<T>(params: { query: string }) {
    const results = searchQueryPoolData.filter((item) =>
        item.title.toLowerCase().includes(params.query.toLowerCase()),
    )
    return results as unknown as T
}
