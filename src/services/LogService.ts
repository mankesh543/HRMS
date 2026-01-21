import { logData } from '@/mock/data/logData'

export async function apiGetLogs<T, U extends Record<string, unknown>>(
    params: U,
) {
    return {
        data: logData,
        loadable: false,
    } as unknown as T
}
