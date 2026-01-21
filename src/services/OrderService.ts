import { ordersData, orderDetailsData } from '@/mock/data/ordersData'

export async function apiGetOrderList<T, U extends Record<string, unknown>>(
    params: U,
) {
    return {
        data: ordersData,
        meta: {
            total: ordersData.length,
            page: 1,
            limit: ordersData.length,
            totalPages: 1,
        },
    } as unknown as T
}

export async function apiGetOrder<T, U extends Record<string, unknown>>({
    id,
}: U) {
    return orderDetailsData as T
}
